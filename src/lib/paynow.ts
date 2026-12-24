import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

/**
 * Paynow (mBank), API v3, bez SDK. Dokumentacja: https://docs.paynow.pl/docs/v3/integration
 *
 * Zmienne środowiskowe (Vercel → Settings → Environment Variables):
 *   PAYNOW_API_KEY, PAYNOW_SIGNATURE_KEY — panel Paynow: Ustawienia → Sklepy i punkty płatności → Uwierzytelnianie
 *   PAYNOW_ENV — "production" albo "sandbox" (domyślnie sandbox, żeby test nie pobrał prawdziwych pieniędzy)
 * Adres powiadomień ustawiany w panelu Paynow (nie w żądaniu):
 *   https://wuyo.pl/api/payments/paynow/notify
 */

export type PaynowStatus = "NEW" | "PENDING" | "CONFIRMED" | "REJECTED" | "ERROR" | "EXPIRED" | "ABANDONED";

const BASE = {
    production: "https://api.paynow.pl",
    sandbox: "https://api.sandbox.paynow.pl",
} as const;

export function paynowConfigured(): boolean {
    return Boolean(process.env.PAYNOW_API_KEY && process.env.PAYNOW_SIGNATURE_KEY);
}

export function paynowEnv(): keyof typeof BASE {
    return process.env.PAYNOW_ENV === "production" ? "production" : "sandbox";
}

function keys() {
    const apiKey = process.env.PAYNOW_API_KEY;
    const signatureKey = process.env.PAYNOW_SIGNATURE_KEY;
    if (!apiKey || !signatureKey) throw new Error("Paynow nie jest skonfigurowany (PAYNOW_API_KEY, PAYNOW_SIGNATURE_KEY).");
    return { apiKey, signatureKey };
}

/**
 * Podpis żądania v3: HMAC-SHA256 (klucz podpisu) z JSON-a
 * {"headers":{"Api-Key","Idempotency-Key"},"parameters":{posortowane},"body":"<surowe ciało>"}, base64.
 * Ciało podpisane musi być bajt w bajt tym, które wysyłamy.
 */
export function requestSignature(
    signatureKey: string,
    apiKey: string,
    idempotencyKey: string,
    body: string,
    parameters: Record<string, string> = {}
): string {
    const sorted = Object.fromEntries(Object.entries(parameters).sort(([a], [b]) => a.localeCompare(b)));
    const payload = JSON.stringify({
        headers: { "Api-Key": apiKey, "Idempotency-Key": idempotencyKey },
        parameters: sorted,
        body,
    });
    return createHmac("sha256", signatureKey).update(payload, "utf8").digest("base64");
}

/** Podpis powiadomienia: HMAC-SHA256 z surowego ciała żądania, base64. */
export function verifyNotificationSignature(rawBody: string, signature: string | null, signatureKey = process.env.PAYNOW_SIGNATURE_KEY): boolean {
    if (!signature || !signatureKey) return false;
    const expected = Buffer.from(createHmac("sha256", signatureKey).update(rawBody, "utf8").digest("base64"));
    const got = Buffer.from(signature);
    return expected.length === got.length && timingSafeEqual(expected, got);
}

export type CreatePaymentInput = {
    amountGrosze: number;
    externalId: string;
    description: string;
    buyerEmail: string;
    buyerFirstName?: string;
    buyerLastName?: string;
    continueUrl?: string;
    /** Ważność linku w sekundach (60–864000). Domyślnie 7 dni. */
    validitySeconds?: number;
    /** Metoda wybrana już w sklepie (z findPaymentMethodId). Bez niej klient wybiera na stronie Paynow. */
    paymentMethodId?: number;
};

export type CreatePaymentResult = { paymentId: string; redirectUrl: string; status: PaynowStatus };

export async function createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    const { apiKey, signatureKey } = keys();
    if (!Number.isInteger(input.amountGrosze) || input.amountGrosze < 100 || input.amountGrosze > 100_000_000) {
        throw new Error("Kwota musi być między 1 zł a 1 000 000 zł.");
    }
    const body = JSON.stringify({
        amount: input.amountGrosze,
        currency: "PLN",
        externalId: input.externalId.slice(0, 100),
        description: input.description.slice(0, 255),
        buyer: {
            email: input.buyerEmail.slice(0, 50),
            ...(input.buyerFirstName ? { firstName: input.buyerFirstName.slice(0, 50) } : {}),
            ...(input.buyerLastName ? { lastName: input.buyerLastName.slice(0, 50) } : {}),
            locale: "pl-PL",
        },
        ...(input.continueUrl ? { continueUrl: input.continueUrl } : {}),
        ...(input.paymentMethodId ? { paymentMethodId: input.paymentMethodId } : {}),
        validityTime: Math.min(864000, Math.max(60, input.validitySeconds ?? 7 * 24 * 3600)),
    });
    const idem = randomUUID();
    const res = await fetch(`${BASE[paynowEnv()]}/v3/payments`, {
        method: "POST",
        headers: {
            "Api-Key": apiKey,
            "Idempotency-Key": idem,
            Signature: requestSignature(signatureKey, apiKey, idem, body),
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body,
    });
    const data = (await res.json().catch(() => null)) as
        | { paymentId?: string; redirectUrl?: string; status?: PaynowStatus; errors?: { errorType: string; message: string }[] }
        | null;
    if (res.status !== 201 || !data?.paymentId || !data.redirectUrl) {
        const msg = data?.errors?.map((e) => `${e.errorType}: ${e.message}`).join("; ") ?? `HTTP ${res.status}`;
        throw new Error(`Paynow odrzucił płatność (${msg}).`);
    }
    return { paymentId: data.paymentId, redirectUrl: data.redirectUrl, status: data.status ?? "NEW" };
}

const PAYMENT_ID_RE = /^[a-zA-Z0-9]{4}(-[a-zA-Z0-9]{3}){3}$/;

export function isPaymentId(id: unknown): id is string {
    return typeof id === "string" && PAYMENT_ID_RE.test(id);
}

export async function getPaymentStatus(paymentId: string): Promise<PaynowStatus> {
    const { apiKey, signatureKey } = keys();
    if (!isPaymentId(paymentId)) throw new Error("Zły identyfikator płatności.");
    const idem = randomUUID();
    const res = await fetch(`${BASE[paynowEnv()]}/v3/payments/${paymentId}/status`, {
        headers: {
            "Api-Key": apiKey,
            "Idempotency-Key": idem,
            Signature: requestSignature(signatureKey, apiKey, idem, ""),
            Accept: "application/json",
        },
    });
    const data = (await res.json().catch(() => null)) as { status?: PaynowStatus } | null;
    if (!res.ok || !data?.status) throw new Error(`Paynow: nie udało się pobrać statusu (HTTP ${res.status}).`);
    return data.status;
}

/** Metody, które klient może wskazać już w sklepie. „przelew” nie ma jednego id (każdy bank ma swoje), więc wybór banku jest u Paynow. */
export type PreferredMethod = "blik" | "przelew" | "karta" | "portfel";

const METHOD_TYPES: Record<PreferredMethod, string[]> = {
    blik: ["BLIK"],
    przelew: [],
    karta: ["CARD"],
    portfel: [],
};

type MethodGroup = { type?: string; paymentMethods?: { id?: number; status?: string; authorizationType?: string }[] };

/**
 * Id metody do wstępnego wyboru albo undefined (wtedy klient wybiera na stronie Paynow).
 * Bierzemy tylko metody z autoryzacją przez przekierowanie: BLIK z kodem w sklepie wymaga osobnej umowy (White Label).
 * Błąd listy metod nigdy nie blokuje płatności.
 */
export async function findPaymentMethodId(method: PreferredMethod): Promise<number | undefined> {
    const types = METHOD_TYPES[method];
    if (types.length === 0) return undefined;
    try {
        const { apiKey, signatureKey } = keys();
        const idem = randomUUID();
        const res = await fetch(`${BASE[paynowEnv()]}/v3/payments/paymentmethods`, {
            headers: {
                "Api-Key": apiKey,
                "Idempotency-Key": idem,
                Signature: requestSignature(signatureKey, apiKey, idem, ""),
                Accept: "application/json",
            },
            signal: AbortSignal.timeout(4000),
        });
        if (!res.ok) return undefined;
        const groups = (await res.json()) as MethodGroup[];
        if (!Array.isArray(groups)) return undefined;
        return groups
            .filter((g) => g.type && types.includes(g.type))
            .flatMap((g) => g.paymentMethods ?? [])
            .find((m) => m.status === "ENABLED" && m.authorizationType === "REDIRECT")?.id;
    } catch {
        return undefined;
    }
}

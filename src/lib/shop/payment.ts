import { randomUUID, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import type { createAdminClient } from "@/lib/supabase/admin";
import { createPayment, findPaymentMethodId, type PaynowStatus, type PreferredMethod } from "@/lib/paynow";
import { CONFIRMATION_PATH } from "@/lib/shop/config";

type SupabaseAdmin = ReturnType<typeof createAdminClient>;

/** Wpis płatności w ai_generations (kind: platnosc), ten sam, który pokazuje /lab/platnosci. */
export type ShopPaymentRow = {
    kind: "platnosc";
    source: "sklep";
    orderNo: string;
    /** Sekret zamówienia, dzięki któremu tylko ten klient może zapłacić ponownie. */
    token: string;
    paymentId: string;
    title: string;
    clientName: string;
    clientEmail: string;
    amountGrosze: number;
    status: PaynowStatus;
};

const METHODS: PreferredMethod[] = ["blik", "przelew", "karta", "portfel"];

export function preferredMethod(raw: unknown): PreferredMethod {
    return METHODS.find((m) => m === raw) ?? "przelew";
}

/** Na produkcji zawsze wuyo.pl, lokalnie adres, z którego przyszło żądanie. */
export function siteOrigin(req: NextRequest): string {
    return process.env.VERCEL_ENV === "production" ? "https://wuyo.pl" : new URL(req.url).origin;
}

export function sameToken(a: string, b: string): boolean {
    const x = Buffer.from(a);
    const y = Buffer.from(b);
    return x.length === y.length && timingSafeEqual(x, y);
}

/** Zakłada płatność w Paynow i zapisuje ją w bazie. Rzuca, gdy bramka odmówi. */
export async function startShopPayment(
    supabase: SupabaseAdmin | null,
    p: { orderNo: string; token: string; name: string; email: string; amountGrosze: number; method: PreferredMethod; origin: string }
): Promise<string> {
    const [firstName, ...rest] = p.name.split(" ");
    const input = {
        amountGrosze: p.amountGrosze,
        externalId: `${p.orderNo}-${randomUUID().slice(0, 8)}`,
        description: `WUYO: zamówienie ${p.orderNo}`,
        buyerEmail: p.email,
        buyerFirstName: firstName || undefined,
        buyerLastName: rest.join(" ") || undefined,
        continueUrl: `${p.origin}${CONFIRMATION_PATH}?nr=${encodeURIComponent(p.orderNo)}`,
    };
    const paymentMethodId = await findPaymentMethodId(p.method);
    let payment;
    try {
        payment = await createPayment({ ...input, paymentMethodId });
    } catch (error) {
        if (!paymentMethodId) throw error;
        // Bramka nie przyjęła wskazanej metody: klient wybierze ją na stronie Paynow.
        payment = await createPayment(input);
    }

    const row: ShopPaymentRow = {
        kind: "platnosc",
        source: "sklep",
        orderNo: p.orderNo,
        token: p.token,
        paymentId: payment.paymentId,
        title: `Zamówienie ${p.orderNo}`,
        clientName: p.name,
        clientEmail: p.email,
        amountGrosze: p.amountGrosze,
        status: payment.status,
    };
    if (supabase) {
        const { error } = await supabase.from("ai_generations").insert({ type: "quote", input_data: row, output: payment.redirectUrl });
        if (error) console.error("Sklep: płatność założona, ale nie zapisała się w bazie:", p.orderNo, error);
    }
    return payment.redirectUrl;
}

// Zamówienie ze sklepu po złożeniu: etapy, podglądy i to, co widzi klient oraz panel /lab.
// Bez dostępu do bazy, więc używa tego i serwer, i przeglądarka.

import { garmentColor, getProduct } from "@/data/shop/products";
import type { ServiceStart } from "@/data/shop/legal-lines";
import type { UploadedFile } from "@/components/print/OrderFileUpload";
import type { LineInput } from "@/lib/shop/pricing";
import { PRIVATE_PREFIX } from "@/lib/private-path";

export const STAGES = ["nowe", "podglad", "poprawki", "akceptacja", "druk", "wyslane", "odbior", "zakonczone", "anulowane"] as const;
export type Stage = (typeof STAGES)[number];

/** Nazwa w panelu oraz tytuł i zdanie dla klienta. */
export const STAGE_INFO: Record<Stage, { lab: string; title: string; text: string }> = {
    nowe: { lab: "Nowe", title: "Sprawdzam Twój plik", text: "Gdy podgląd będzie gotowy, dostaniesz maila i zobaczysz go na tej stronie." },
    podglad: { lab: "Czeka na klienta", title: "Podgląd czeka na Twoją decyzję", text: "Sprawdź napisy, kolory i położenie. Drukuję dopiero po Twojej akceptacji." },
    poprawki: { lab: "Do poprawy", title: "Nanoszę Twoje uwagi", text: "Nowy podgląd pojawi się tutaj, dostaniesz też maila." },
    akceptacja: { lab: "Zaakceptowane", title: "Podgląd zaakceptowany", text: "Zamówienie czeka na druk." },
    druk: { lab: "W druku", title: "Drukuję", text: "Dam znać mailem, gdy zamówienie będzie gotowe." },
    wyslane: { lab: "Wysłane", title: "Paczka w drodze", text: "Przewoźnik da znać, kiedy ją odbierzesz." },
    odbior: { lab: "Do odbioru", title: "Gotowe do odbioru", text: "Umówmy się na odbiór w Rzeszowie. Zadzwoń albo napisz." },
    zakonczone: { lab: "Zakończone", title: "Zamówienie zakończone", text: "Dziękuję. Jeśli coś jest nie tak, napisz." },
    anulowane: { lab: "Anulowane", title: "Zamówienie anulowane", text: "Jeśli to pomyłka, napisz do mnie." },
};

export function isStage(v: unknown): v is Stage {
    return typeof v === "string" && (STAGES as readonly string[]).includes(v);
}

export type Proof = {
    id: string;
    path: string;
    name: string;
    message: string;
    sentAt: string;
    decision: "akceptacja" | "poprawki" | null;
    decidedAt: string | null;
    /** Uwagi klienta do poprawy. */
    note: string;
};

export type OrderLine = { input: LineInput; name: string; details: string[]; quantity: number; total: number; needsFile: boolean; service: boolean; files: UploadedFile[] };

export type OrderRecord = {
    kind: "zamowienie";
    source: "sklep";
    /** Rośnie przy każdym zapisie: dwa zapisy naraz nie nadpiszą się po cichu. */
    rev: number;
    orderNo: string;
    /** Sekret w linku klienta. */
    token: string;
    createdAt: string;
    name: string;
    email: string;
    phone: string;
    lines: OrderLine[];
    fulfillment: string;
    deliveryText: string;
    invoiceText: string;
    note: string;
    serviceStart: ServiceStart | null;
    total: number;
    stage: Stage;
    history: { at: string; stage: Stage }[];
    /** Pliki dosłane przez klienta ze strony zamówienia. */
    lateFiles: UploadedFile[];
    proofs: Proof[];
    /** Termin wpisany ręcznie w panelu, np. „do piątku 15 stycznia”. */
    term: string;
    tracking: string;
    /** Wpłata poza bramką (przelew, gotówka), zaznaczona w panelu. */
    paidAt: string | null;
    /** Notatka tylko dla właściciela. */
    ownerNote: string;
    filesDeletedAt: string | null;
};

export const LATE_FILES_MAX = 10;
export const ORDER_NO_RE = /^SK-\d{4}-[A-Z2-9]{4}$/;
export const TOKEN_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function orderPath(token: string): string {
    return `${PRIVATE_PREFIX}zamowienie/${token}`;
}

export function crewPath(token: string): string {
    return `${PRIVATE_PREFIX}ekipa/${token}`;
}

export function latestProof(o: Pick<OrderRecord, "proofs">): Proof | null {
    return o.proofs.at(-1) ?? null;
}

/** Podgląd, na który klient może teraz odpowiedzieć. */
export function openProof(o: Pick<OrderRecord, "proofs" | "stage">): Proof | null {
    const p = latestProof(o);
    return o.stage === "podglad" && p && p.decision === null ? p : null;
}

export function withStage(o: OrderRecord, stage: Stage, at: string): OrderRecord {
    return o.stage === stage ? o : { ...o, stage, history: [...o.history, { at, stage }] };
}

/** Kto ma teraz ruch. Panel układa po tym listę. */
export function waitsFor(stage: Stage): "ja" | "klient" | "nikt" {
    if (stage === "podglad" || stage === "odbior") return "klient";
    return stage === "wyslane" || stage === "zakonczone" || stage === "anulowane" ? "nikt" : "ja";
}

/** Numer przesyłki InPost albo kuriera: same litery i cyfry. */
export function cleanTracking(raw: unknown): string | null {
    const v = typeof raw === "string" ? raw.replace(/[\s-]/g, "") : "";
    return v === "" || /^[A-Za-z0-9]{8,40}$/.test(v) ? v : null;
}

/** InPost obsługuje w sklepie paczkomat. Przy kurierze przewoźnik bywa inny, więc pokazujemy sam numer. */
export function trackingUrl(o: Pick<OrderRecord, "tracking" | "fulfillment">): string | null {
    return o.tracking && o.fulfillment === "paczkomat" ? `https://inpost.pl/sledzenie-przesylek?number=${encodeURIComponent(o.tracking)}` : null;
}

export type GarmentNeed = { product: string; color: string; size: string; pieces: number; orders: string[] };

/** Ubrania do zamówienia w hurtowni: zsumowane z zaakceptowanych zamówień. Zestawy mają rozpiskę „2 × L, 3 × XL”. */
export function garmentNeeds(orders: Pick<OrderRecord, "orderNo" | "stage" | "lines">[]): GarmentNeed[] {
    const out = new Map<string, GarmentNeed>();
    const add = (product: string, colorId: string | undefined, size: string, pieces: number, orderNo: string) => {
        const color = garmentColor(colorId)?.label ?? colorId ?? "";
        const key = `${product}|${color}|${size}`;
        const row = out.get(key) ?? { product, color, size, pieces: 0, orders: [] };
        row.pieces += pieces;
        if (!row.orders.includes(orderNo)) row.orders.push(orderNo);
        out.set(key, row);
    };
    for (const o of orders) {
        if (o.stage !== "akceptacja") continue;
        for (const l of o.lines) {
            const p = getProduct(l.input.productId);
            const opt = l.input.options;
            if (p?.kind === "apparel") add(p.shortName, opt.color, opt.size ?? "?", l.input.quantity, o.orderNo);
            if (p?.kind === "bundle") {
                for (const [, n, size] of (opt.sizesNote ?? "").matchAll(/(\d+)\s*×\s*([A-Z0-9]+)/g)) add("Koszulka z zestawu", opt.color, size, Number(n) * l.input.quantity, o.orderNo);
            }
        }
    }
    return [...out.values()].sort((a, b) => a.product.localeCompare(b.product, "pl") || a.color.localeCompare(b.color, "pl") || a.size.localeCompare(b.size));
}

export type RepeatLine = { input: LineInput; files: UploadedFile[] };

/** Pozycje do „Zamów ponownie”. Za projekt klient już zapłacił, więc drugi raz go nie liczymy. */
export function repeatLines(o: Pick<OrderRecord, "lines" | "filesDeletedAt">): RepeatLine[] {
    return o.lines.map((l) => ({
        input: l.input.options.design ? { ...l.input, options: { ...l.input.options, design: false } } : l.input,
        files: o.filesDeletedAt ? [] : l.files,
    }));
}

/** Tyle czasu trzymam pliki klienta (polityka prywatności: 2 lata od dostawy). */
export function filesDue(o: OrderRecord, now: Date): boolean {
    if (o.filesDeletedAt || (o.stage !== "zakonczone" && o.stage !== "anulowane")) return false;
    const last = new Date(o.history.at(-1)?.at ?? o.createdAt);
    last.setFullYear(last.getFullYear() + 2);
    return last <= now;
}

import "server-only";
import { deliveryLabel, invoiceLabel } from "@/lib/order-server";
import { ORDER_FILE_BUCKET } from "@/lib/print-order";
import { shopDemo } from "@/lib/shop/config";
import type { ShopOrder } from "@/lib/shop/email";
import { ORDER_NO_RE, TOKEN_RE, type OrderRecord } from "@/lib/shop/order-model";
import type { ShopPaymentRow } from "@/lib/shop/payment";
import { findRecords, insertRecord, replaceRecord, type Stored } from "@/lib/shop/record-store";
import { createAdminClient } from "@/lib/supabase/admin";

/** Katalog z podglądami do akceptacji, w tym samym prywatnym buckecie co pliki klientów. */
export const PROOF_PREFIX = "podglady";
export const PROOF_PATH_RE = /^podglady\/SK-\d{4}-[A-Z2-9]{4}\/[0-9a-f-]{36}\.(png|jpg|jpeg|pdf)$/;

export function recordFrom(o: ShopOrder, token: string, now = new Date().toISOString()): OrderRecord {
    return {
        kind: "zamowienie",
        source: "sklep",
        rev: 0,
        orderNo: o.orderNo,
        token,
        createdAt: now,
        name: o.name,
        email: o.email,
        phone: o.phone,
        lines: o.cart.lines.map((l, i) => ({
            input: l.input,
            name: l.name,
            details: l.details,
            quantity: l.unit === null ? 1 : l.input.quantity,
            total: l.total,
            needsFile: l.needsFile,
            service: l.service,
            // Bez podpisanych linków: wygasają po 7 dniach, panel tworzy nowe.
            files: (o.files[i] ?? []).map(({ path, name, size }) => ({ path, name, size })),
        })),
        fulfillment: o.fulfillment,
        deliveryText: deliveryLabel(o.fulfillment, o.delivery, o.deliveryGrosze),
        invoiceText: invoiceLabel(o.invoice),
        note: o.note,
        serviceStart: o.serviceStart,
        total: o.total,
        stage: "nowe",
        history: [{ at: now, stage: "nowe" }],
        lateFiles: [],
        proofs: [],
        term: "",
        tracking: "",
        paidAt: null,
        ownerNote: "",
        filesDeletedAt: null,
    };
}

export function saveOrder(record: OrderRecord): Promise<string> {
    return insertRecord(record);
}

export async function orderByToken(token: unknown): Promise<Stored<OrderRecord> | null> {
    if (typeof token !== "string" || !TOKEN_RE.test(token)) return null;
    return (await findRecords<OrderRecord>("zamowienie", { token }))[0] ?? null;
}

export async function orderByNo(orderNo: unknown): Promise<Stored<OrderRecord> | null> {
    if (typeof orderNo !== "string" || !ORDER_NO_RE.test(orderNo)) return null;
    return (await findRecords<OrderRecord>("zamowienie", { orderNo }))[0] ?? null;
}

export function updateOrder(row: Stored<OrderRecord>, next: OrderRecord): Promise<boolean> {
    return replaceRecord(row.id, row.data.rev, next);
}

export type PaymentState = "oplacone" | "w-toku" | "brak";

/** Stan wpłaty z wpisów płatności: wystarczy jedna potwierdzona próba. */
export function paymentState(o: Pick<OrderRecord, "paidAt">, rows: Pick<ShopPaymentRow, "status">[]): PaymentState {
    if (o.paidAt || rows.some((r) => r.status === "CONFIRMED")) return "oplacone";
    return rows[0]?.status === "PENDING" ? "w-toku" : "brak";
}

export async function paymentsFor(orderNo: string): Promise<ShopPaymentRow[]> {
    return (await findRecords<ShopPaymentRow>("platnosc", { orderNo }, 10)).map((r) => r.data);
}

/** Link do prywatnego pliku na godzinę. W podglądzie na komputerze zamiast niego zdjęcie przykładowe. */
export async function fileUrl(path: string, download?: string): Promise<string | null> {
    if (shopDemo()) return "/sklep/prezent.webp";
    const { data } = await createAdminClient().storage.from(ORDER_FILE_BUCKET).createSignedUrl(path, 3600, download ? { download } : undefined);
    return data?.signedUrl ?? null;
}

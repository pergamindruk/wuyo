import { randomBytes } from "crypto";
import type { createAdminClient } from "@/lib/supabase/admin";
import {
    ORDER_FILE_BUCKET,
    ORDER_FILE_MAX_COUNT,
    deliveryPriceGrosze,
    formatGrosze,
    fulfillmentLabel,
    isOrderFilePath,
    isValidNip,
    isValidPhone,
    normalizeNip,
    normalizePaczkomat,
    normalizePhone,
    validateDelivery,
    type FulfillmentId,
    type ShippingAddress,
} from "@/lib/print-order";

// Wspólne dla /api/order (druk z /druk) i /api/shop/order (sklep): dane klienta, dostawa, pliki, numer zamówienia.

const COMPANY_MAX = 200;
/** Ważność linku do pliku klienta w mailu do właściciela. */
const FILE_LINK_TTL_S = 7 * 24 * 60 * 60;

export type DeliveryData = { paczkomat: string } | ShippingAddress | null;

export type InvoiceData = { kind: "osoba" } | { kind: "firma"; company: string; nip: string };

export interface OrderFile {
    path: string;
    name: string;
    size: number;
    /** Link do pobrania dla właściciela, ważny FILE_LINK_TTL_S. */
    url: string;
}

/** Krótki numer do rozmowy z klientem, np. WD-1220-K7QF. Bez O/0/I/1, żeby nie mylić przez telefon. */
export function newOrderNo(prefix: string): string {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = randomBytes(4);
    const code = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
    const d = new Date();
    const mmdd = `${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    return `${prefix}-${mmdd}-${code}`;
}

export function deliveryLabel(fulfillment: string, delivery: DeliveryData, deliveryGrosze: number): string {
    const base = `${fulfillmentLabel(fulfillment) ?? fulfillment} (${formatGrosze(deliveryGrosze)})`;
    if (!delivery) return base;
    if ("paczkomat" in delivery) return `${base}, paczkomat ${delivery.paczkomat}`;
    return `${base}, ${delivery.street}, ${delivery.postCode} ${delivery.city}`;
}

export function invoiceLabel(inv: InvoiceData): string {
    return inv.kind === "firma" ? `firma: ${inv.company}, NIP ${inv.nip}` : "osoba prywatna";
}

/** Walidacja pól kontaktu, realizacji i faktury. null = w porządku. */
export function validateContact(body: Record<string, unknown>):
    | { error: string }
    | { phone: string; fulfillment: FulfillmentId; delivery: DeliveryData; deliveryGrosze: number; invoice: InvoiceData } {
    if (!isValidPhone(body.phone)) {
        return { error: "Podaj numer telefonu, np. 600 100 200. Zadzwonię, jeśli w pliku coś będzie nie tak." };
    }
    const fulfillment = typeof body.fulfillment === "string" ? body.fulfillment : "";
    const deliveryGrosze = deliveryPriceGrosze(fulfillment);
    if (deliveryGrosze === null) {
        return { error: "Wybierz, jak chcesz odebrać zamówienie." };
    }
    const raw = (body.delivery && typeof body.delivery === "object" ? body.delivery : {}) as Record<string, unknown>;
    const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
    const input = { paczkomat: str(raw.paczkomat, 20), street: str(raw.street, 120), postCode: str(raw.postCode, 6), city: str(raw.city, 80) };
    const deliveryErrors = validateDelivery(fulfillment, input);
    const firstDeliveryError = Object.values(deliveryErrors)[0];
    if (firstDeliveryError) return { error: firstDeliveryError };
    const delivery: DeliveryData =
        fulfillment === "paczkomat"
            ? { paczkomat: normalizePaczkomat(input.paczkomat) }
            : fulfillment === "kurier"
              ? { street: input.street, postCode: input.postCode, city: input.city }
              : null;
    const inv = (body.invoice && typeof body.invoice === "object" ? body.invoice : {}) as Record<string, unknown>;
    let invoice: InvoiceData = { kind: "osoba" };
    if (inv.kind === "firma") {
        const company = typeof inv.company === "string" ? inv.company.trim().slice(0, COMPANY_MAX) : "";
        if (!company) return { error: "Podaj nazwę firmy do faktury." };
        if (!isValidNip(inv.nip)) return { error: "Sprawdź NIP. Powinien mieć 10 cyfr, a ten się nie zgadza." };
        invoice = { kind: "firma", company, nip: normalizeNip(inv.nip as string) };
    }
    return {
        phone: normalizePhone(body.phone as string),
        fulfillment: fulfillment as FulfillmentId,
        delivery,
        deliveryGrosze,
        invoice,
    };
}

type SupabaseAdmin = ReturnType<typeof createAdminClient>;

/** Sprawdza, że każdy plik leży w naszym katalogu i naprawdę dotarł (podpisany link powstaje tylko dla istniejącego obiektu). */
export async function resolveFiles(
    supabase: SupabaseAdmin | null,
    raw: unknown
): Promise<{ error: string } | { files: OrderFile[] }> {
    if (raw === undefined || raw === null) return { files: [] };
    if (!Array.isArray(raw) || raw.length > ORDER_FILE_MAX_COUNT) {
        return { error: `Możesz dołączyć najwyżej ${ORDER_FILE_MAX_COUNT} plików.` };
    }
    const files: OrderFile[] = [];
    for (const f of raw) {
        const r = (f && typeof f === "object" ? f : {}) as Record<string, unknown>;
        if (!isOrderFilePath(r.path)) return { error: "Któryś plik się nie wgrał. Usuń go i dodaj jeszcze raz." };
        const name = typeof r.name === "string" && r.name.trim() ? r.name.trim().slice(0, 150) : r.path.split("/").pop()!;
        const size = Number(r.size) > 0 ? Number(r.size) : 0;
        if (!supabase) return { error: "Wysyłka plików chwilowo nie działa. Wyślij plik mailem na kontakt@wuyo.pl." };
        const { data, error } = await supabase.storage.from(ORDER_FILE_BUCKET).createSignedUrl(r.path, FILE_LINK_TTL_S);
        if (error || !data?.signedUrl) {
            return { error: `Plik „${name}” nie dotarł. Usuń go i wgraj jeszcze raz.` };
        }
        files.push({ path: r.path, name, size, url: data.signedUrl });
    }
    return { files };
}


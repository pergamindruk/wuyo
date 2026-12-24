"use client";

// "use client": koszyk i dane zamówienia żyją w przeglądarce (localStorage i sessionStorage),
// żeby przetrwały przejście między krokami. Kwoty liczone stąd to podgląd, wiążącą liczy /api/shop/order.

import { useSyncExternalStore } from "react";
import type { UploadedFile } from "@/components/print/OrderFileUpload";
import { getProduct } from "@/data/shop/products";
import { isOrderFilePath, ORDER_FILE_MAX_COUNT } from "@/lib/print-order";
import { MAX_LINES, maxQuantityFor, parseLine, type LineInput } from "@/lib/shop/pricing";

export type ShopCartLine = {
    id: string;
    input: LineInput;
    files: UploadedFile[];
    /** Mała miniatura wgranego wzoru (data URL), tylko do podglądu w koszyku. */
    thumb?: string;
};

type Store<T> = { read: () => T; write: (v: T) => void; subscribe: (cb: () => void) => () => void };

/** Mały magazyn na localStorage/sessionStorage. Uszkodzone dane = wartość pusta, nigdy wyjątek. */
function createStore<T>(key: string, area: "localStorage" | "sessionStorage", empty: T, parse: (raw: unknown) => T): Store<T> {
    let cache: { raw: string | null; value: T } = { raw: null, value: empty };
    const event = `${key}-change`;
    return {
        read() {
            let raw: string | null = null;
            try {
                raw = window[area].getItem(key);
            } catch {
                return cache.value; // zablokowany storage: zostaje pamięć karty
            }
            if (raw !== cache.raw) {
                let value = empty;
                try {
                    value = raw ? parse(JSON.parse(raw)) : empty;
                } catch {
                    value = empty;
                }
                cache = { raw, value };
            }
            return cache.value;
        },
        write(value) {
            const raw = JSON.stringify(value);
            cache = { raw, value };
            try {
                window[area].setItem(key, raw);
            } catch {
                // Brak miejsca albo zablokowany storage: zostaje stan w pamięci.
            }
            window.dispatchEvent(new Event(event));
        },
        subscribe(cb) {
            const onStorage = (e: StorageEvent) => {
                if (e.key === key || e.key === null) cb();
            };
            window.addEventListener("storage", onStorage);
            window.addEventListener(event, cb);
            return () => {
                window.removeEventListener("storage", onStorage);
                window.removeEventListener(event, cb);
            };
        },
    };
}

function parseFiles(raw: unknown): UploadedFile[] {
    if (!Array.isArray(raw)) return [];
    return raw
        .filter((f): f is UploadedFile => Boolean(f) && isOrderFilePath(f.path) && typeof f.name === "string" && typeof f.size === "number")
        .slice(0, ORDER_FILE_MAX_COUNT);
}

const NO_LINES: ShopCartLine[] = [];

const cartStore = createStore<ShopCartLine[]>("wuyo-sklep-v1", "localStorage", NO_LINES, (raw) => {
    if (!Array.isArray(raw)) return NO_LINES;
    return raw
        .flatMap((r): ShopCartLine[] => {
            const x = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
            const input = parseLine(x.input);
            if (!input || typeof x.id !== "string") return [];
            const thumb = typeof x.thumb === "string" && x.thumb.startsWith("data:image/") ? x.thumb : undefined;
            return [{ id: x.id, input, files: parseFiles(x.files), ...(thumb ? { thumb } : {}) }];
        })
        .slice(0, MAX_LINES);
});

function newId(): string {
    return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Na serwerze i przy pierwszym renderze pusty, bez rozjazdu hydracji. */
export function useShopCart(): ShopCartLine[] {
    return useSyncExternalStore(cartStore.subscribe, cartStore.read, () => NO_LINES);
}

const noop = () => () => {};
/** false na serwerze i w pierwszym renderze: dopóki nie wczytamy koszyka, nie mówimy, że jest pusty. */
export function useHydrated(): boolean {
    return useSyncExternalStore(noop, () => true, () => false);
}

/** Dodaje pozycje; taka sama pozycja z tymi samymi plikami zwiększa liczbę sztuk zamiast się dublować. */
export function addLines(items: Omit<ShopCartLine, "id">[]) {
    const lines = [...cartStore.read()];
    for (const item of items) {
        const product = getProduct(item.input.productId);
        if (!product) continue;
        const same = lines.findIndex(
            (l) =>
                l.input.productId === item.input.productId &&
                JSON.stringify(l.input.options) === JSON.stringify(item.input.options) &&
                l.files.map((f) => f.path).join() === item.files.map((f) => f.path).join()
        );
        const max = maxQuantityFor(product);
        if (same >= 0 && max > 1) {
            const l = lines[same];
            lines[same] = { ...l, input: { ...l.input, quantity: Math.min(max, l.input.quantity + item.input.quantity) } };
        } else {
            lines.push({ ...item, id: newId() });
        }
    }
    cartStore.write(lines.slice(0, MAX_LINES));
}

export function updateLine(id: string, change: (input: LineInput) => LineInput) {
    cartStore.write(
        cartStore.read().map((l) => {
            if (l.id !== id) return l;
            const input = parseLine(change(l.input));
            return input ? { ...l, input } : l;
        })
    );
}

export function setLineFiles(id: string, files: UploadedFile[]) {
    cartStore.write(cartStore.read().map((l) => (l.id === id ? { ...l, files } : l)));
}

export function removeLine(id: string) {
    cartStore.write(cartStore.read().filter((l) => l.id !== id));
}

export function clearShopCart() {
    cartStore.write([]);
}

const LEGACY_KEY = "wuyo-cart-v1";

/** Po starcie sklepu przenosi to, co klient zostawił w starym koszyku z /druk. */
export function importLegacyCart() {
    try {
        const raw = window.localStorage.getItem(LEGACY_KEY);
        if (!raw) return;
        const data = JSON.parse(raw) as { items?: unknown };
        window.localStorage.removeItem(LEGACY_KEY);
        if (Array.isArray(data.items)) addLines(data.items.flatMap((i) => legacyToLine(i)));
    } catch {
        // Uszkodzony stary koszyk: nie ma czego ratować.
    }
}

/** Pozycja z konfiguratora /druk w nowym formacie. Pusta tablica, gdy to pozycja na wycenę. */
export function legacyToLine(raw: unknown): Omit<ShopCartLine, "id">[] {
    const i = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const options = { variant: i.qty, format: i.qty, finish: i.finish, design: i.withDesign === true };
    const input = parseLine({ productId: i.productId, quantity: 1, options });
    return input ? [{ input, files: [] }] : [];
}

// ─── Dane zamówienia między krokami (sessionStorage: znikają po zamknięciu karty) ───

export type CheckoutForm = {
    name: string;
    email: string;
    phone: string;
    invoiceKind: "osoba" | "firma";
    company: string;
    nip: string;
    fulfillment: string;
    paczkomat: string;
    street: string;
    postCode: string;
    city: string;
    note: string;
    promo: string;
    promoPercent: number;
};

export const EMPTY_CHECKOUT: CheckoutForm = {
    name: "", email: "", phone: "", invoiceKind: "osoba", company: "", nip: "",
    fulfillment: "paczkomat", paczkomat: "", street: "", postCode: "", city: "", note: "", promo: "", promoPercent: 0,
};

const checkoutStore = createStore<CheckoutForm>("wuyo-sklep-dane-v1", "sessionStorage", EMPTY_CHECKOUT, (raw) => {
    if (!raw || typeof raw !== "object") return EMPTY_CHECKOUT;
    const r = raw as Record<string, unknown>;
    const out = { ...EMPTY_CHECKOUT };
    for (const k of Object.keys(EMPTY_CHECKOUT) as (keyof CheckoutForm)[]) {
        if (typeof r[k] === typeof EMPTY_CHECKOUT[k]) Object.assign(out, { [k]: r[k] });
    }
    if (out.invoiceKind !== "firma") out.invoiceKind = "osoba";
    return out;
});

export function useCheckoutForm(): CheckoutForm {
    return useSyncExternalStore(checkoutStore.subscribe, checkoutStore.read, () => EMPTY_CHECKOUT);
}

export function patchCheckout(p: Partial<CheckoutForm>) {
    checkoutStore.write({ ...checkoutStore.read(), ...p });
}

// ─── Ostatnie zamówienie (ekran potwierdzenia, także po powrocie z bramki) ───

export type LastOrder = {
    orderNo: string;
    /** Sekret zamówienia: pozwala zapłacić jeszcze raz bez zakładania konta. */
    token: string | null;
    createdAt: string;
    email: string;
    lines: { name: string; details: string[]; quantity: number; total: number }[];
    discount: number;
    deliveryLabel: string;
    deliveryPrice: number;
    total: number;
    payment: "online" | "link";
    needsFile: boolean;
};

const lastOrderStore = createStore<LastOrder | null>("wuyo-sklep-ostatnie-v1", "localStorage", null, (raw) => {
    const r = (raw && typeof raw === "object" ? raw : {}) as Partial<LastOrder>;
    return typeof r.orderNo === "string" && Array.isArray(r.lines) && typeof r.total === "number" ? (r as LastOrder) : null;
});

export function useLastOrder(): LastOrder | null {
    return useSyncExternalStore(lastOrderStore.subscribe, lastOrderStore.read, () => null);
}

export function saveLastOrder(o: LastOrder) {
    lastOrderStore.write(o);
}

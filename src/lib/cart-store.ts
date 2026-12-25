"use client";

// "use client": koszyk żyje w localStorage przeglądarki, żeby przetrwał przejście
// między podstronami i odświeżenie. Ceny tutaj to tylko podgląd: kwotę liczy /api/order.

import { useSyncExternalStore } from "react";

export type CartItem = {
    /** Losowy klucz pozycji (do listy i usuwania), nie wysyłamy go na serwer jako ceny. */
    id: string;
    productId: string;
    productName: string;
    qty: string;
    price: string;
    priceNum: number;
    withDesign: boolean;
    /** Laminat, tylko tam, gdzie jest wybór. */
    finish?: string;
    /** Id dodatków (rogi, złocenie), gdy są w ofercie. */
    extras?: string[];
    designFee: number;
};

const STORAGE_KEY = "wuyo-cart-v1";
const SCHEMA_VERSION = 1;
const CHANGE_EVENT = "wuyo-cart-change";
/** Zdarzenie „otwórz szufladę koszyka” (ikona w menu na /druk). */
export const CART_OPEN_EVENT = "wuyo-cart-open";
const MAX_ITEMS = 20;

const EMPTY: CartItem[] = [];
let cache: { raw: string | null; items: CartItem[] } = { raw: null, items: EMPTY };

function isCartItem(v: unknown): v is CartItem {
    if (!v || typeof v !== "object") return false;
    const r = v as Record<string, unknown>;
    return (
        typeof r.id === "string" &&
        typeof r.productId === "string" &&
        typeof r.productName === "string" &&
        typeof r.qty === "string" &&
        typeof r.price === "string" &&
        typeof r.priceNum === "number" &&
        typeof r.withDesign === "boolean" &&
        typeof r.designFee === "number" &&
        (r.finish === undefined || typeof r.finish === "string") &&
        (r.extras === undefined || (Array.isArray(r.extras) && r.extras.every((e) => typeof e === "string")))
    );
}

/** Uszkodzone albo stare dane = pusty koszyk, nigdy wyjątek. */
function parse(raw: string | null): CartItem[] {
    if (!raw) return EMPTY;
    try {
        const data: unknown = JSON.parse(raw);
        if (!data || typeof data !== "object") return EMPTY;
        const d = data as { v?: unknown; items?: unknown };
        if (d.v !== SCHEMA_VERSION || !Array.isArray(d.items)) return EMPTY;
        return d.items.filter(isCartItem).slice(0, MAX_ITEMS);
    } catch {
        return EMPTY;
    }
}

function read(): CartItem[] {
    let raw: string | null = null;
    try {
        raw = window.localStorage.getItem(STORAGE_KEY);
    } catch {
        // Tryb prywatny / zablokowany storage: koszyk działa tylko w pamięci.
        return cache.items;
    }
    if (raw !== cache.raw) cache = { raw, items: parse(raw) };
    return cache.items;
}

function write(items: CartItem[]) {
    const raw = JSON.stringify({ v: SCHEMA_VERSION, items: items.slice(0, MAX_ITEMS) });
    cache = { raw, items: items.slice(0, MAX_ITEMS) };
    try {
        window.localStorage.setItem(STORAGE_KEY, raw);
    } catch {
        // Brak miejsca albo zablokowany storage: zostaje stan w pamięci.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(cb: () => void): () => void {
    const onStorage = (e: StorageEvent) => {
        if (e.key === STORAGE_KEY || e.key === null) cb();
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(CHANGE_EVENT, cb);
    return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(CHANGE_EVENT, cb);
    };
}

/** Koszyk w każdym komponencie; na serwerze i przy pierwszym renderze pusty (bez rozjazdu hydracji). */
export function useCart(): CartItem[] {
    return useSyncExternalStore(subscribe, read, () => EMPTY);
}

function newId(): string {
    return typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function addToCart(item: Omit<CartItem, "id">) {
    write([...read(), { ...item, id: newId() }]);
}

export function removeFromCart(id: string) {
    write(read().filter((i) => i.id !== id));
}

export function clearCart() {
    write([]);
}

// Jedno miejsce, które liczy sklep. Tej samej funkcji używa przeglądarka (podgląd) i serwer (kwota wiążąca).
// Serwer nigdy nie bierze ceny z żądania: dostaje tylko produkt, opcje i liczbę sztuk.

import {
    PLACEMENTS,
    garmentColor,
    getProduct,
    variantAt,
    type PrintVariantOption,
    type ShopProduct,
} from "@/data/shop/products";
import { NAME_PRINT_GROSZE, NEXT_PRINT_DISCOUNT_FROM_GROSZE, NEXT_PRINT_DISCOUNT_PERCENT, SECOND_PRINT_GROSZE } from "@/lib/shop/config";

export type LineOptions = {
    color?: string;
    size?: string;
    placement?: string;
    /** Nadruk także w drugim miejscu (secondPlacement), z dopłatą za sztukę. */
    second?: boolean;
    /** Imiona, ksywki albo numery. Niepusty tekst = dopłata za każdą sztukę. */
    names?: string;
    area?: string;
    variant?: string;
    finish?: string;
    extras?: string[];
    /** true = projekt od zera, false albo brak = plik klienta. */
    design?: boolean;
    format?: string;
    /** Rozpiska rozmiarów w zestawie, np. „2×L, 3×XL”. */
    sizesNote?: string;
};

export type LineInput = { productId: string; quantity: number; options: LineOptions };

export const MAX_QUANTITY = 300;
export const MAX_LINES = 30;
const NAMES_MAX = 600;
const SIZES_NOTE_MAX = 160;

export function maxQuantityFor(product: ShopProduct): number {
    if (product.kind === "unit") return product.maxQuantity;
    if (product.kind === "bundle") return 10;
    if (product.kind === "print") return 1;
    return MAX_QUANTITY;
}

function text(v: unknown, max: number): string {
    return typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "";
}

/**
 * Pozycja z przeglądarki albo z localStorage → sprawdzona pozycja z samymi znanymi opcjami.
 * null, gdy produktu nie da się kupić w sklepie albo brakuje wymaganej opcji.
 */
export function parseLine(raw: unknown): LineInput | null {
    if (!raw || typeof raw !== "object") return null;
    const r = raw as Record<string, unknown>;
    const product = typeof r.productId === "string" ? getProduct(r.productId) : undefined;
    if (!product || product.kind === "quote") return null;
    const quantity = Number(r.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantityFor(product)) return null;
    const o = (r.options && typeof r.options === "object" ? r.options : {}) as Record<string, unknown>;
    const line = (options: LineOptions): LineInput => ({ productId: product.id, quantity, options });

    switch (product.kind) {
        case "apparel": {
            const color = product.colors.find((c) => c === o.color);
            const size = product.sizes.find((s) => s === o.size);
            const placement = PLACEMENTS.find((p) => p.id === o.placement)?.id;
            if (!color || !size || !placement) return null;
            const names = text(o.names, NAMES_MAX);
            return line({ color, size, placement, ...(o.second === true ? { second: true } : {}), ...(names ? { names } : {}) });
        }
        case "own-garment": {
            const area = product.areas.find((a) => a.id === o.area)?.id;
            if (!area) return null;
            const names = text(o.names, NAMES_MAX);
            return line({ area, ...(names ? { names } : {}) });
        }
        case "print": {
            const variant = product.variants.find((v) => v.id === o.variant)?.id;
            if (!variant) return null;
            const finish = product.finishes?.find((f) => f === o.finish) ?? product.finishes?.[0];
            const wanted = Array.isArray(o.extras) ? o.extras : [];
            const extras = (product.extras ?? []).filter((e) => wanted.includes(e.id)).map((e) => e.id);
            return line({
                variant,
                design: o.design === true,
                ...(finish ? { finish } : {}),
                ...(extras.length ? { extras } : {}),
            });
        }
        case "unit": {
            const format = product.formats.find((f) => f.id === o.format)?.id;
            if (!format) return null;
            return line({ format, design: product.designFee !== null && o.design === true });
        }
        case "bundle": {
            const color = product.colors.find((c) => c === o.color);
            const sizesNote = text(o.sizesNote, SIZES_NOTE_MAX);
            if (!color || !sizesNote) return null;
            return line({ color, sizesNote });
        }
    }
}

/** Drugie miejsce nadruku: do przodu i piersi plecy, do pleców lewa pierś. */
export function secondPlacement(placement: string | undefined): (typeof PLACEMENTS)[number] {
    return PLACEMENTS.find((p) => p.id === (placement === "plecy" ? "piers" : "plecy")) ?? PLACEMENTS[0];
}

/** Dopłata procentowa w górę do pełnej złotówki (zasada z CENNIK.md, część 3B). */
export function percentUp(grosze: number, percent: number): number {
    return Math.ceil((grosze * percent) / 100 / 100) * 100;
}

/** Cena za sztukę dla łącznej liczby sztuk tego produktu w koszyku. */
export function tierFor(tiers: { from: number; unit: number }[], pieces: number) {
    const current = [...tiers].reverse().find((t) => pieces >= t.from) ?? tiers[0];
    const next = tiers.find((t) => t.from > pieces) ?? null;
    return { current, next };
}

function printGoods(product: Extract<ShopProduct, { kind: "print" }>, variant: PrintVariantOption, extras: string[] = [], finish?: string): number {
    const { price } = variantAt(variant, finish);
    const surcharge = (product.extras ?? [])
        .filter((e) => extras.includes(e.id))
        .reduce((sum, e) => sum + percentUp(price, e.percent), 0);
    return price + surcharge;
}

export type PricedLine = {
    input: LineInput;
    name: string;
    /** Opis wybranych opcji, po kawałku. */
    details: string[];
    /** Towar z nadrukiem, bez projektu i przed rabatem. */
    goods: number;
    design: number;
    discount: number;
    total: number;
    /** Cena za sztukę, tam gdzie sprzedaż jest na sztuki. */
    unit: number | null;
    /** Projekt albo nadruk na ubraniu klienta to usługa: prawo odstąpienia działa inaczej niż przy towarze na zamówienie. */
    service: boolean;
    /** Czy klient ma dostarczyć plik (nie zamówił projektu). */
    needsFile: boolean;
};

export type PricedCart = {
    lines: PricedLine[];
    /** Suma towaru przed rabatami, bez projektów. */
    goods: number;
    design: number;
    multiDiscount: number;
    promoDiscount: number;
    /** Do zapłaty za pozycje, bez dostawy. */
    total: number;
};

export function lineDetails(input: LineInput, product: ShopProduct): string[] {
    const o = input.options;
    const out: string[] = [];
    if (o.variant) out.push(o.variant);
    if (o.format) out.push(product.kind === "unit" ? (product.formats.find((f) => f.id === o.format)?.label ?? o.format) : o.format);
    if (o.color) out.push(`kolor: ${garmentColor(o.color)?.label.toLowerCase() ?? o.color}`);
    if (o.size) out.push(`rozmiar: ${o.size}`);
    if (o.sizesNote) out.push(`rozmiary: ${o.sizesNote}`);
    if (o.placement) out.push(`nadruk: ${PLACEMENTS.find((p) => p.id === o.placement)?.label.toLowerCase() ?? o.placement}`);
    if (o.second) out.push(`drugi nadruk: ${secondPlacement(o.placement).label.toLowerCase()}`);
    if (o.area && product.kind === "own-garment") out.push(product.areas.find((a) => a.id === o.area)?.label.toLowerCase() ?? o.area);
    if (o.finish) out.push(`laminat: ${o.finish}`);
    if (o.extras && product.kind === "print") {
        for (const e of product.extras ?? []) if (o.extras.includes(e.id)) out.push(e.label.toLowerCase());
    }
    if (o.names) out.push(`imię lub numer: ${o.names}`);
    if (o.design) out.push("z projektem od zera");
    return out;
}

function baseLine(input: LineInput, product: ShopProduct, piecesOf: (productId: string) => number): Omit<PricedLine, "discount" | "total"> {
    const o = input.options;
    const service = product.kind === "own-garment" || product.kind === "bundle" || o.design === true;
    const common = { input, name: product.shortName, details: lineDetails(input, product), service };
    const names = o.names ? NAME_PRINT_GROSZE : 0;
    switch (product.kind) {
        case "apparel": {
            const unit = tierFor(product.tiers, piecesOf(product.id)).current.unit + names + (o.second ? SECOND_PRINT_GROSZE : 0);
            return { ...common, unit, goods: unit * input.quantity, design: 0, needsFile: true };
        }
        case "own-garment": {
            const unit = (product.areas.find((a) => a.id === o.area)?.unit ?? 0) + names;
            return { ...common, unit, goods: unit * input.quantity, design: 0, needsFile: true };
        }
        case "print": {
            const v = product.variants.find((x) => x.id === o.variant);
            if (!v) throw new Error(`Nieznany nakład: ${o.variant}`);
            return { ...common, unit: null, goods: printGoods(product, v, o.extras, o.finish), design: o.design ? variantAt(v, o.finish).designFee : 0, needsFile: !o.design };
        }
        case "unit": {
            const unit = product.formats.find((f) => f.id === o.format)?.unit ?? 0;
            return { ...common, unit, goods: unit * input.quantity, design: o.design ? (product.designFee ?? 0) : 0, needsFile: !o.design };
        }
        case "bundle":
            return { ...common, unit: product.price, goods: product.price * input.quantity, design: 0, needsFile: true };
        case "quote":
            throw new Error("Produkt na wycenę nie trafia do koszyka.");
    }
}

const isPrintKind = (p: ShopProduct) => p.kind === "print" || p.kind === "unit";

/** Pakiet wizytówek z projektem: nie łączy się z rabatem na kolejny druk. */
function isPackage(p: ShopProduct, o: LineOptions): boolean {
    if (p.kind !== "print" || !o.design) return false;
    const v = p.variants.find((x) => x.id === o.variant);
    return v?.isPackage === true && !(o.finish && v.byFinish?.[o.finish]);
}

/**
 * Cały koszyk. Progi odzieży liczą się z sumy sztuk danego produktu (różne rozmiary i kolory razem).
 * Rabat na druk od 199 zł zamówienia: najdroższy produkt w pełnej cenie, każdy kolejny taniej, nigdy od projektu ani pakietu.
 */
export function priceCart(inputs: LineInput[], promoPercent = 0): PricedCart {
    const pieces = new Map<string, number>();
    for (const i of inputs) pieces.set(i.productId, (pieces.get(i.productId) ?? 0) + i.quantity);

    const base = inputs.map((input) => {
        const product = getProduct(input.productId);
        if (!product) throw new Error(`Nieznany produkt: ${input.productId}`);
        return { product, line: baseLine(input, product, (id) => pieces.get(id) ?? 0) };
    });

    const orderValue = base.reduce((s, b) => s + b.line.goods + b.line.design, 0);
    const print = base.filter((b) => isPrintKind(b.product) && !isPackage(b.product, b.line.input.options)).sort((a, b) => b.line.goods - a.line.goods);
    const discounted = new Set(orderValue >= NEXT_PRINT_DISCOUNT_FROM_GROSZE ? print.slice(1).map((b) => b.line) : []);

    const lines: PricedLine[] = base.map(({ line }) => {
        const discount = discounted.has(line) ? Math.round((line.goods * NEXT_PRINT_DISCOUNT_PERCENT) / 100) : 0;
        return { ...line, discount, total: line.goods + line.design - discount };
    });

    const goods = lines.reduce((s, l) => s + l.goods, 0);
    const design = lines.reduce((s, l) => s + l.design, 0);
    const multiDiscount = lines.reduce((s, l) => s + l.discount, 0);
    const percent = Math.min(100, Math.max(0, Math.trunc(promoPercent)));
    const promoDiscount = Math.round(((goods - multiDiscount) * percent) / 100);
    return { lines, goods, design, multiDiscount, promoDiscount, total: goods + design - multiDiscount - promoDiscount };
}

/** Najniższa cena, od której zaczyna się produkt (na kafel i do danych dla Google). null = wycena. */
export function startingPrice(product: ShopProduct): { amount: number; isFrom: boolean; unitLabel: string } | null {
    switch (product.kind) {
        case "apparel":
            return { amount: product.tiers[0].unit, isFrom: false, unitLabel: "za sztukę z nadrukiem" };
        case "own-garment":
            return { amount: Math.min(...product.areas.map((a) => a.unit)), isFrom: true, unitLabel: "za sztukę" };
        case "print":
            return { amount: product.variants[0].price, isFrom: true, unitLabel: `za ${product.variants[0].id.replace("szt.", "sztuk")}` };
        case "unit":
            return { amount: Math.min(...product.formats.map((f) => f.unit)), isFrom: product.formats.length > 1, unitLabel: product.id === "arkusz-naklejek" ? "za arkusz" : "za sztukę" };
        case "bundle":
            return { amount: product.price, isFrom: false, unitLabel: "za cały zestaw" };
        case "quote":
            return null;
    }
}

/** Najniższa i najwyższa cena w sklepie, do danych strukturalnych. */
export function priceRange(product: ShopProduct): { low: number; high: number } | null {
    switch (product.kind) {
        case "apparel": {
            const units = product.tiers.map((t) => t.unit);
            return { low: Math.min(...units), high: Math.max(...units) };
        }
        case "own-garment": {
            const units = product.areas.map((a) => a.unit);
            return { low: Math.min(...units), high: Math.max(...units) };
        }
        case "print": {
            const prices = product.variants.flatMap((v) => [v.price, ...(product.finishes ?? []).map((f) => variantAt(v, f).price)]);
            return { low: Math.min(...prices), high: Math.max(...prices) };
        }
        case "unit": {
            const units = product.formats.map((f) => f.unit);
            return { low: Math.min(...units), high: Math.max(...units) };
        }
        case "bundle":
            return { low: product.price, high: product.price };
        case "quote":
            return null;
    }
}

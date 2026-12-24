import type { ShopProduct } from "@/data/shop/products";
import { parseLine, type LineInput, type LineOptions } from "@/lib/shop/pricing";

/** Stan formularza na stronie produktu. Pola, których dany produkt nie używa, są ignorowane. */
export type ProductConfig = {
    color: string;
    size: string;
    /** true = kilka rozmiarów naraz, liczby w `sizes`. */
    multi: boolean;
    sizes: Record<string, number>;
    quantity: number;
    placement: string;
    second: boolean;
    namesOn: boolean;
    names: string;
    area: string;
    variant: string;
    finish: string;
    extras: string[];
    design: boolean;
    format: string;
};

export function initialConfig(p: ShopProduct): ProductConfig {
    return {
        color: p.kind === "apparel" || p.kind === "bundle" ? p.colors[0] : "",
        size: "",
        multi: false,
        sizes: {},
        quantity: 1,
        placement: "przod",
        second: false,
        namesOn: false,
        names: "",
        area: p.kind === "own-garment" ? p.areas[0].id : "",
        variant: p.kind === "print" ? p.variants[0].id : "",
        finish: p.kind === "print" ? (p.finishes?.[0] ?? "") : "",
        extras: [],
        design: false,
        format: p.kind === "unit" ? p.formats[0].id : "",
    };
}

export type ConfigError = { field: "size" | "names" | "sizes"; message: string };

export function pickedSizes(c: ProductConfig): [string, number][] {
    return Object.entries(c.sizes).filter(([, n]) => n > 0);
}

export function piecesPicked(c: ProductConfig): number {
    return pickedSizes(c).reduce((s, [, n]) => s + n, 0);
}

/** „Kasia 7↵Tomek 9” → „Kasia 7, Tomek 9”, żeby lista przetrwała zapis w jednej linii. */
function namesList(raw: string): string {
    return raw.split(/\n+/).map((x) => x.trim()).filter(Boolean).join(", ");
}

/** Pozycje do koszyka albo komunikat, czego brakuje. Kilka rozmiarów = kilka pozycji. */
export function buildLines(p: ShopProduct, c: ProductConfig): { lines: LineInput[] } | { error: ConfigError } {
    const names = c.namesOn ? namesList(c.names) : "";
    if ((p.kind === "apparel" || p.kind === "own-garment") && c.namesOn && !names) {
        return { error: { field: "names", message: "Wpisz imiona albo numery, albo wyłącz tę opcję." } };
    }
    const make = (quantity: number, options: LineOptions) => parseLine({ productId: p.id, quantity, options });
    let lines: (LineInput | null)[] = [];

    if (p.kind === "apparel") {
        const picked = c.multi ? pickedSizes(c) : c.size ? ([[c.size, c.quantity]] as [string, number][]) : [];
        if (picked.length === 0) {
            return { error: { field: c.multi ? "sizes" : "size", message: c.multi ? "Wpisz liczbę sztuk przy rozmiarach." : "Wybierz rozmiar." } };
        }
        lines = picked.map(([size, n]) => make(n, { color: c.color, size, placement: c.placement, second: c.second, names }));
    } else if (p.kind === "bundle") {
        const n = piecesPicked(c);
        if (n !== p.pieces) {
            return { error: { field: "sizes", message: `Rozdziel ${p.pieces} koszulek na rozmiary. Teraz jest ${n}.` } };
        }
        lines = [make(1, { color: c.color, sizesNote: pickedSizes(c).map(([s, x]) => `${x} × ${s}`).join(", ") })];
    } else if (p.kind === "own-garment") {
        lines = [make(c.quantity, { area: c.area, names })];
    } else if (p.kind === "print") {
        lines = [make(1, { variant: c.variant, finish: c.finish, extras: c.extras, design: c.design })];
    } else if (p.kind === "unit") {
        lines = [make(c.quantity, { format: c.format, design: c.design })];
    }

    const ok = lines.filter((l): l is LineInput => l !== null);
    if (ok.length === 0 || ok.length !== lines.length) {
        return { error: { field: "size", message: "Coś się nie zgadza w opcjach. Odśwież stronę i wybierz jeszcze raz." } };
    }
    return { lines: ok };
}

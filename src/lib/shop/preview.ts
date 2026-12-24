import { garmentColor, getProduct, type PlacementId } from "@/data/shop/products";
import type { LineInput } from "@/lib/shop/pricing";

/** Pole nadruku na zdjęciu ubrania, w procentach kwadratowego kadru. Wzór układa się od góry pola. */
export type PrintBox = { left: number; top: number; width: number; height: number };

const BOXES: Record<"bluza" | "koszulka", Record<Exclude<PlacementId, "plecy">, PrintBox>> = {
    bluza: { przod: { left: 33, top: 29, width: 34, height: 28 }, piers: { left: 56, top: 29, width: 10, height: 10 } },
    koszulka: { przod: { left: 31, top: 24, width: 38, height: 44 }, piers: { left: 56, top: 25, width: 10, height: 10 } },
};

/** null = tej strony nie ma na zdjęciu (plecy). */
export function printBox(garment: "bluza" | "koszulka", placement: string): PrintBox | null {
    return placement === "przod" || placement === "piers" ? BOXES[garment][placement] : null;
}

export function garmentImage(garment: "bluza" | "koszulka", color: string): string {
    return `/sklep/${garment}-${color}.webp`;
}

export function sampleImage(garment: "bluza" | "koszulka", color: string): string {
    return `/sklep/${garment}-napis${garmentColor(color)?.light ? "-ciemny" : ""}.webp`;
}

/** Zdjęcie pozycji w koszyku, gdy klient nie wgrał wzoru. */
export function lineImage(input: LineInput): string {
    const p = getProduct(input.productId);
    if (!p) return "/sklep/prezent.webp";
    if (p.kind === "apparel" && input.options.color) return garmentImage(p.garment, input.options.color);
    return p.image;
}

/** Szerokość nadruku w cm, do oceny, czy plik ma dość pikseli. */
const PRINT_WIDTH_CM: Record<string, number> = { przod: 28, piers: 9, plecy: 28 };

/** Podpowiedź o jakości pliku albo null, gdy jest w porządku. 150 dpi to dolna granica ładnego nadruku. */
export function qualityHint(pxWidth: number, placement: string): string | null {
    const needed = Math.round(((PRINT_WIDTH_CM[placement] ?? 28) / 2.54) * 150);
    if (pxWidth >= needed) return null;
    return `Plik ma ${pxWidth} px szerokości, a na taki nadruk dobrze mieć około ${needed} px. Sprawdzę go przed drukiem i powiem, czy wystarczy.`;
}

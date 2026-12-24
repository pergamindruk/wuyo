// Lista dla ekipy: szef zakłada, każdy wpisuje swój rozmiar, a wynik trafia do koszyka.
// Każdy wpis to osobny rekord, więc dwie osoby naraz nie skasują sobie danych.

import { PLACEMENTS, getProduct } from "@/data/shop/products";
import { parseLine, type LineInput } from "@/lib/shop/pricing";

export const CREW_MAX = 120;
/** Po tylu dniach lista i imiona są kasowane. */
export const CREW_DAYS = 60;

export type Crew = {
    kind: "ekipa";
    rev: number;
    /** Sekret szefa: podgląd listy, usuwanie, zamykanie. */
    adminToken: string;
    /** Sekret do rozesłania: tylko dopisanie się. */
    joinToken: string;
    title: string;
    productId: string;
    color: string;
    placement: string;
    /** Czy na ubraniu ma być imię, ksywka albo numer. */
    withNames: boolean;
    closed: boolean;
    createdAt: string;
};

export type CrewEntry = { kind: "ekipa-wpis"; entryId: string; crew: string; person: string; size: string; print: string; at: string };

export const CREW_PRODUCTS = ["koszulka", "bluza"] as const;

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\s,]+/g, " ").trim().slice(0, max) : "");

export function crewProduct(id: unknown) {
    const p = typeof id === "string" && (CREW_PRODUCTS as readonly string[]).includes(id) ? getProduct(id) : undefined;
    return p?.kind === "apparel" ? p : null;
}

export function parseCrew(raw: Record<string, unknown>): Pick<Crew, "title" | "productId" | "color" | "placement" | "withNames"> | { error: string } {
    const product = crewProduct(raw.productId);
    if (!product) return { error: "Wybierz koszulkę albo bluzę." };
    const color = product.colors.find((c) => c === raw.color);
    if (!color) return { error: "Wybierz kolor." };
    const title = clean(raw.title, 60);
    if (!title) return { error: "Wpisz nazwę ekipy." };
    return { title, productId: product.id, color, placement: PLACEMENTS.find((p) => p.id === raw.placement)?.id ?? "przod", withNames: raw.withNames === true };
}

export function parseEntry(crew: Crew, raw: Record<string, unknown>): Pick<CrewEntry, "person" | "size" | "print"> | { error: string } {
    const person = clean(raw.person, 40);
    if (!person) return { error: "Wpisz swoje imię." };
    const size = crewProduct(crew.productId)?.sizes.find((s) => s === raw.size);
    if (!size) return { error: "Wybierz rozmiar." };
    return { person, size, print: crew.withNames ? clean(raw.print, 20) : "" };
}

/** Osobna pozycja na rozmiar oraz na sztuki z napisem i bez, bo napis kosztuje dodatkowo. */
export function crewLines(crew: Crew, entries: Pick<CrewEntry, "size" | "print">[]): LineInput[] {
    const sizes = crewProduct(crew.productId)?.sizes ?? [];
    return sizes.flatMap((size) => {
        const mine = entries.filter((e) => e.size === size);
        const printed = mine.filter((e) => e.print);
        const make = (quantity: number, names: string) =>
            quantity ? parseLine({ productId: crew.productId, quantity, options: { color: crew.color, size, placement: crew.placement, ...(names ? { names } : {}) } }) : null;
        // Po 25 napisów na pozycję: dłuższa lista nie zmieściłaby się w opisie i część imion by przepadła.
        const chunks = Array.from({ length: Math.ceil(printed.length / 25) }, (_, i) => printed.slice(i * 25, i * 25 + 25));
        return [make(mine.length - printed.length, ""), ...chunks.map((c) => make(c.length, c.map((e) => e.print).join(", ")))].filter((l): l is LineInput => l !== null);
    });
}

export function crewExpired(crew: Pick<Crew, "createdAt">, now: Date): boolean {
    return now.getTime() - new Date(crew.createdAt).getTime() > CREW_DAYS * 86_400_000;
}

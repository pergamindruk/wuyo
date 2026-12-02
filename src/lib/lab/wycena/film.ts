/**
 * Rozkład nadruków DTF na rolce i koszt folii. Czyste funkcje, wymiary w cm, kwoty w groszach.
 *
 * Układanie: półki (FFDH). Nadruki sortujemy po wysokości, kładziemy rzędami w poprzek rolki.
 * Próbujemy trzech ustawień (jak jest / poziomo / pionowo, z obrotem o 90°) i bierzemy najkrótszy wynik.
 * Cena za metr zależy od długości zamówienia: progi w quote_costs (folia_m_1, folia_m_6, folia_m_50), netto.
 */
import type { CostMap } from './calc'
import { VAT_ZAKUP } from './settings'

export type PrintSpec = { uid: string; nazwa: string; w: number; h: number; ilosc: number }

export type FilmSettings = {
    /** Szerokość rolki, cm. */
    szerokosc: number
    /** Margines od krawędzi rolki, cm. */
    margines: number
    /** Odstęp między nadrukami, cm. */
    odstep: number
    /** Jak dostawca liczy długość: pełne metry albo co 10 cm. */
    rozliczenie: 'metr' | '10cm'
}

export const DEFAULT_FILM: FilmSettings = { szerokosc: 58, margines: 1, odstep: 1, rozliczenie: 'metr' }

/** Progi cen folii: od ilu metrów → klucz w quote_costs. Od największego. */
export const FILM_TIERS: { od: number; key: string }[] = [
    { od: 50, key: 'folia_m_50' },
    { od: 6, key: 'folia_m_6' },
    { od: 0, key: 'folia_m_1' },
]

export type Placed = { uid: string; nazwa: string; x: number; y: number; w: number; h: number; obrot: boolean }

export type FilmLayout = {
    placed: Placed[]
    /** Długość zużytej folii, cm (z marginesami). 0, gdy brak nadruków. */
    dlugoscCm: number
    /** Nazwy nadruków, które nie mieszczą się na szerokość rolki nawet po obrocie. */
    zaSzerokie: string[]
    sztuk: number
}

/** Limit sztuk na wzór: chroni przed zawieszeniem przy literówce (np. 100000). */
const MAX_SZT = 2000
const szt = (n: number) => Math.min(Math.floor(n), MAX_SZT)

type Item = { uid: string; nazwa: string; w: number; h: number; obrot: boolean }
type Strategy = 'jak-jest' | 'poziomo' | 'pionowo'

function orient(p: PrintSpec, usable: number, s: Strategy): Item | null {
    const a = { w: p.w, h: p.h, obrot: false }
    const b = { w: p.h, h: p.w, obrot: true }
    const fits = (o: { w: number }) => o.w <= usable + 1e-9
    let pick = a
    if (s === 'poziomo') pick = p.w >= p.h ? a : b
    if (s === 'pionowo') pick = p.w <= p.h ? a : b
    if (!fits(pick)) pick = pick === a ? b : a
    if (!fits(pick)) return null
    return { uid: p.uid, nazwa: p.nazwa, ...pick }
}

function shelfPack(items: Item[], usable: number, g: number, m: number): { placed: Placed[]; length: number } {
    const sorted = [...items].sort((x, y) => y.h - x.h || y.w - x.w)
    const shelves: { y: number; h: number; used: number }[] = []
    const placed: Placed[] = []
    for (const it of sorted) {
        let shelf = shelves.find((sh) => it.h <= sh.h + 1e-9 && sh.used + g + it.w <= usable + 1e-9)
        if (!shelf) {
            const last = shelves[shelves.length - 1]
            shelf = { y: last ? last.y + last.h + g : 0, h: it.h, used: -g }
            shelves.push(shelf)
        }
        const x = shelf.used + g
        placed.push({ uid: it.uid, nazwa: it.nazwa, x: m + x, y: m + shelf.y, w: it.w, h: it.h, obrot: it.obrot })
        shelf.used = x + it.w
    }
    const last = shelves[shelves.length - 1]
    return { placed, length: last ? last.y + last.h + 2 * m : 0 }
}

export function layoutFilm(prints: PrintSpec[], s: FilmSettings = DEFAULT_FILM): FilmLayout {
    const usable = s.szerokosc - 2 * s.margines
    const valid = prints.filter((p) => p.w > 0 && p.h > 0 && p.ilosc > 0)
    const zaSzerokie = valid.filter((p) => Math.min(p.w, p.h) > usable + 1e-9).map((p) => p.nazwa || `${p.w}×${p.h}`)
    const ok = valid.filter((p) => Math.min(p.w, p.h) <= usable + 1e-9)
    const sztuk = ok.reduce((n, p) => n + szt(p.ilosc), 0)
    if (sztuk === 0) return { placed: [], dlugoscCm: 0, zaSzerokie, sztuk: 0 }

    let best: { placed: Placed[]; length: number } | null = null
    for (const strat of ['jak-jest', 'poziomo', 'pionowo'] as Strategy[]) {
        const items: Item[] = []
        for (const p of ok) {
            const o = orient(p, usable, strat)
            if (o) for (let i = 0; i < szt(p.ilosc); i++) items.push(o)
        }
        const r = shelfPack(items, usable, s.odstep, s.margines)
        if (!best || r.length < best.length - 1e-9) best = r
    }
    return { placed: best!.placed, dlugoscCm: Math.round(best!.length * 10) / 10, zaSzerokie, sztuk }
}

export type FilmCost = {
    /** Metry do zapłaty (po zaokrągleniu wg rozliczenia). */
    metry: number
    progKey: string
    /** Cena metra netto, grosze. */
    cenaMNetto: number
    nettoGrosze: number
    /** Koszt dla Ciebie: netto × 1,23 (zwolnienie z VAT, bez odliczenia). */
    kosztGrosze: number
}

export function filmCost(dlugoscCm: number, s: FilmSettings, costs: CostMap): FilmCost {
    if (dlugoscCm <= 0) return { metry: 0, progKey: 'folia_m_1', cenaMNetto: costs.folia_m_1 ?? 0, nettoGrosze: 0, kosztGrosze: 0 }
    const metry = s.rozliczenie === 'metr' ? Math.ceil(dlugoscCm / 100 - 1e-9) : Math.ceil(dlugoscCm / 10 - 1e-9) / 10
    const tier = FILM_TIERS.find((t) => metry >= t.od)!
    const cenaMNetto = costs[tier.key] ?? 0
    const nettoGrosze = Math.round(metry * cenaMNetto)
    return { metry, progKey: tier.key, cenaMNetto, nettoGrosze, kosztGrosze: Math.round(nettoGrosze * VAT_ZAKUP) }
}

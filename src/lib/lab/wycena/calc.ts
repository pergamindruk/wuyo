/**
 * Kalkulator wyceny. Czyste funkcje, kwoty w groszach.
 * Kwotę dla klienta liczy wyłącznie ten plik (cennik + godziny). AI tylko dobiera pozycje.
 */
import { KAT_RABAT, type Kat, type KosztRef } from './catalog'
import {
    EKSPRES, MIN_DRUK_GROSZE, MIN_ZLECENIE_GROSZE, PIT, PROG_NA_REKE_H, RABAT_MAX, VAT_ZAKUP, ZDROWOTNA,
} from './settings'

export type QuoteLine = {
    uid: string
    /** Pozycja z katalogu albo null = pozycja własna. */
    catalogId: string | null
    kat: Kat
    nazwa: string
    jednostka: string
    ilosc: number
    /** Cena końcowa za 1 szt., grosze. */
    cenaGrosze: number
    /** Godziny Twojej pracy na 1 szt. */
    godziny: number
    koszt?: KosztRef[]
    /** Dodatkowy koszt zakupu na 1 szt. (np. drukarnia zewnętrzna), grosze BRUTTO z faktury. */
    kosztWlasnyGrosze: number
}

export type QuoteOptions = {
    ekspres: boolean
    /** 0–0,2. Tylko na druk i odzież. */
    rabatDruk: number
    zdrowotna: boolean
}

/** key → koszt zakupu NETTO za jednostkę, grosze (tabela quote_costs). */
export type CostMap = Record<string, number>

export type QuoteResult = {
    sumaGrosze: number
    sumaDrukGrosze: number
    rabatGrosze: number
    ekspresGrosze: number
    klientGrosze: number
    materialyGrosze: number
    /** Folia DTF z rozkładu na rolce, z VAT. Wliczona w materialyGrosze. */
    filmGrosze: number
    /** Czy w wycenie jest odzież / nadruk DTF. */
    maDtf: boolean
    dochodGrosze: number
    pitGrosze: number
    zdrowotnaGrosze: number
    naRekeGrosze: number
    godziny: number
    /** null, gdy wycena nie ma godzin. */
    naRekeHGrosze: number | null
    /** Klucze kosztów użyte w wycenie, które mają 0 (nieuzupełnione). */
    brakujaceKoszty: string[]
}

export const DEFAULT_OPTIONS: QuoteOptions = { ekspres: false, rabatDruk: 0, zdrowotna: true }

/** Dopłaty i rabaty procentowe w górę do pełnej złotówki (CENNIK.md, część 3B). */
const doZlotowki = (g: number) => Math.ceil(g / 100 - 1e-9) * 100

export function lineTotal(l: QuoteLine): number {
    return Math.round(l.cenaGrosze * l.ilosc)
}

export function lineCost(l: QuoteLine, costs: CostMap): number {
    const zKatalogu = (l.koszt ?? []).reduce((s, k) => s + (costs[k.key] ?? 0) * k.ile * VAT_ZAKUP, 0)
    return Math.round((zKatalogu + l.kosztWlasnyGrosze) * l.ilosc)
}

export function calcQuote(lines: QuoteLine[], costs: CostMap, opts: QuoteOptions, filmGrosze = 0): QuoteResult {
    const sumaGrosze = lines.reduce((s, l) => s + lineTotal(l), 0)
    const sumaDrukGrosze = lines.filter((l) => KAT_RABAT.includes(l.kat)).reduce((s, l) => s + lineTotal(l), 0)
    const rabatPct = Math.min(Math.max(opts.rabatDruk, 0), RABAT_MAX)
    const rabatGrosze = rabatPct > 0 ? Math.floor((sumaDrukGrosze * rabatPct) / 100) * 100 : 0
    const poRabacie = sumaGrosze - rabatGrosze
    const ekspresGrosze = opts.ekspres ? doZlotowki(poRabacie * EKSPRES) : 0
    const klientGrosze = poRabacie + ekspresGrosze

    const materialyGrosze = lines.reduce((s, l) => s + lineCost(l, costs), 0) + filmGrosze
    const dochodGrosze = Math.max(0, klientGrosze - materialyGrosze)
    const pitGrosze = Math.round(dochodGrosze * PIT)
    const zdrowotnaGrosze = opts.zdrowotna ? Math.round(dochodGrosze * ZDROWOTNA) : 0
    const naRekeGrosze = klientGrosze - materialyGrosze - pitGrosze - zdrowotnaGrosze

    const godziny = Math.round(lines.reduce((s, l) => s + l.godziny * l.ilosc, 0) * 100) / 100
    const naRekeHGrosze = godziny > 0 ? Math.round(naRekeGrosze / godziny) : null

    const uzyte = new Set(lines.flatMap((l) => (l.koszt ?? []).map((k) => k.key)))
    const brakujaceKoszty = [...uzyte].filter((k) => !costs[k])

    return {
        sumaGrosze, sumaDrukGrosze, rabatGrosze, ekspresGrosze, klientGrosze, materialyGrosze, filmGrosze,
        maDtf: lines.some((l) => l.kat === 'dtf'),
        dochodGrosze, pitGrosze, zdrowotnaGrosze, naRekeGrosze, godziny, naRekeHGrosze, brakujaceKoszty,
    }
}

export type Warning = { level: 'warn' | 'info'; text: string }

export function quoteWarnings(lines: QuoteLine[], r: QuoteResult): Warning[] {
    const w: Warning[] = []
    if (lines.length === 0) return w
    if (r.naRekeHGrosze !== null && r.naRekeHGrosze < PROG_NA_REKE_H * 100) {
        w.push({ level: 'warn', text: `Na rękę ${Math.round(r.naRekeHGrosze / 100)} zł/h, poniżej progu ${PROG_NA_REKE_H} zł/h. Podnieś cenę albo zmniejsz zakres.` })
    }
    if (r.klientGrosze < MIN_ZLECENIE_GROSZE) {
        w.push({ level: 'warn', text: `Zlecenie poniżej minimum ${MIN_ZLECENIE_GROSZE / 100} zł. Dołóż coś albo połącz z innym zamówieniem.` })
    }
    if (r.sumaDrukGrosze > 0 && r.sumaDrukGrosze < MIN_DRUK_GROSZE) {
        w.push({ level: 'warn', text: `Druk poniżej minimum ${MIN_DRUK_GROSZE / 100} zł.` })
    }
    if (r.naRekeGrosze <= 0) {
        w.push({ level: 'warn', text: 'Koszty zjadają całą kwotę. Na tym zleceniu tracisz.' })
    }
    if (r.godziny === 0) {
        w.push({ level: 'info', text: 'Brak godzin w wycenie. Nie da się policzyć stawki za godzinę.' })
    }
    for (const l of lines) {
        if (!l.catalogId && l.godziny <= 0) w.push({ level: 'info', text: `„${l.nazwa || 'Pozycja własna'}”: wpisz godziny, bez tego zł/h będzie zawyżone.` })
        if (l.ilosc <= 0) w.push({ level: 'warn', text: `„${l.nazwa}”: ilość 0.` })
    }
    if (r.maDtf && r.filmGrosze === 0) {
        w.push({ level: 'info', text: 'Odzież bez folii: dodaj nadruki w „Folia DTF”, inaczej koszt folii liczy się jako 0.' })
    }
    if (r.brakujaceKoszty.length > 0) {
        w.push({ level: 'info', text: `Brak kosztu zakupu: ${r.brakujaceKoszty.join(', ')}. Uzupełnij w „Koszty zakupu”, inaczej zysk jest zawyżony.` })
    }
    return w
}

import { describe, expect, it } from 'vitest'
import { CATALOG, CATALOG_BY_ID } from './catalog'
import { calcQuote, DEFAULT_OPTIONS, quoteWarnings, type QuoteLine } from './calc'
import { koncowa } from './settings'

function line(catalogId: string, ilosc = 1, over: Partial<QuoteLine> = {}): QuoteLine {
    const c = CATALOG_BY_ID.get(catalogId)!
    return {
        uid: catalogId, catalogId, kat: c.kat, nazwa: c.nazwa, jednostka: c.jednostka, ilosc,
        cenaGrosze: c.cenaGrosze, godziny: c.godziny, koszt: c.koszt, kosztWlasnyGrosze: 0, ...over,
    }
}

describe('koncowa', () => {
    it('zaokrągla netto × 1,23 w górę do końcówki 9 (zgodnie z częścią 3B)', () => {
        expect(koncowa(99)).toBe(12_900)
        expect(koncowa(159)).toBe(19_900)
        expect(koncowa(149)).toBe(18_900)
        expect(koncowa(890)).toBe(109_900)
        expect(koncowa(130)).toBe(16_900)
    })
})

describe('catalog', () => {
    it('ma unikalne id i dodatnie ceny', () => {
        expect(new Set(CATALOG.map((c) => c.id)).size).toBe(CATALOG.length)
        for (const c of CATALOG) expect(c.cenaGrosze).toBeGreaterThan(0)
    })
})

describe('calcQuote', () => {
    it('logo z 10 h: ostrzeżenie poniżej 100 zł/h', () => {
        const lines = [line('logo')]
        const r = calcQuote(lines, {}, DEFAULT_OPTIONS)
        expect(r.klientGrosze).toBe(109_900)
        // 1099 − 12% − 9% = 868,21 zł, / 10 h
        expect(r.naRekeGrosze).toBe(86_821)
        expect(r.naRekeHGrosze).toBe(8_682)
        expect(quoteWarnings(lines, r).some((w) => w.text.includes('poniżej progu'))).toBe(true)
    })

    it('20 koszulek: koszt koszulki netto × 1,23', () => {
        const r = calcQuote([line('dtf-koszulka-20', 20)], { koszulka: 1930 }, DEFAULT_OPTIONS)
        expect(r.klientGrosze).toBe(120_000)
        expect(r.materialyGrosze).toBe(47_478)
        expect(r.brakujaceKoszty).toEqual(['folia_dtf'])
    })

    it('ekspres +30% w górę do złotówki', () => {
        const r = calcQuote([line('logo')], {}, { ...DEFAULT_OPTIONS, ekspres: true })
        expect(r.ekspresGrosze).toBe(33_000) // 329,70 → 330
        expect(r.klientGrosze).toBe(142_900)
    })

    it('rabat tylko na druk i odzież, maks. 20%', () => {
        const r = calcQuote([line('logo'), line('d-wiz-100')], {}, { ...DEFAULT_OPTIONS, rabatDruk: 0.5 })
        expect(r.sumaDrukGrosze).toBe(19_900)
        expect(r.rabatGrosze).toBe(3_900) // 20% z 199 = 39,80 → 39
        expect(r.klientGrosze).toBe(109_900 + 19_900 - 3_900)
    })

    it('bez zdrowotnej, gdy wyłączona', () => {
        const r = calcQuote([line('logo')], {}, { ...DEFAULT_OPTIONS, zdrowotna: false })
        expect(r.zdrowotnaGrosze).toBe(0)
        expect(r.naRekeGrosze).toBe(109_900 - 13_188)
    })

    it('minimum zlecenia', () => {
        const lines = [line('papier-firmowy')]
        const r = calcQuote(lines, {}, DEFAULT_OPTIONS)
        expect(quoteWarnings(lines, r).some((w) => w.text.includes('minimum'))).toBe(true)
    })
})

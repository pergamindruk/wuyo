import { describe, expect, it } from 'vitest'
import { DEFAULT_FILM, filmCost, layoutFilm, type PrintSpec } from './film'

const costs = { folia_m_1: 2800, folia_m_6: 2600, folia_m_50: 2100 }
const p = (w: number, h: number, ilosc: number, nazwa = 'x'): PrintSpec => ({ uid: nazwa, nazwa, w, h, ilosc })

describe('layoutFilm', () => {
    it('logo 10×10: 5 w rzędzie na 58 cm (56 cm użytkowe, odstęp 1 cm)', () => {
        const r = layoutFilm([p(10, 10, 20)])
        // 5 × 10 + 4 × 1 = 54 ≤ 56 → 4 rzędy; 4 × 10 + 3 × 1 + 2 × 1 margines = 45 cm
        expect(r.dlugoscCm).toBe(45)
        expect(r.placed).toHaveLength(20)
    })

    it('obraca, gdy tak wychodzi krócej', () => {
        // 30×20: poziomo 1 w rzędzie (30+1+30 = 61 > 56), pionowo 20+1+20 = 41 → 2 w rzędzie
        const r = layoutFilm([p(30, 20, 4)])
        expect(r.dlugoscCm).toBe(30 + 1 + 30 + 2)
        expect(r.placed.every((x) => x.x + x.w <= 57 + 1e-9)).toBe(true)
    })

    it('nie mieści się na szerokość nawet po obrocie', () => {
        const r = layoutFilm([p(60, 70, 1, 'baner')])
        expect(r.zaSzerokie).toEqual(['baner'])
        expect(r.dlugoscCm).toBe(0)
    })

    it('nic nie wychodzi poza rolkę i nadruki na siebie nie nachodzą', () => {
        const r = layoutFilm([p(28, 40, 3, 'plecy'), p(10, 10, 7, 'piers'), p(21, 30, 2, 'przod')])
        for (const a of r.placed) {
            expect(a.x).toBeGreaterThanOrEqual(1)
            expect(a.x + a.w).toBeLessThanOrEqual(57 + 1e-9)
            for (const b of r.placed) {
                if (a === b) continue
                const overlap = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
                expect(overlap).toBe(false)
            }
        }
    })
})

describe('filmCost', () => {
    it('pełne metry i próg 1–5 m', () => {
        const c = filmCost(45, DEFAULT_FILM, costs)
        expect(c.metry).toBe(1)
        expect(c.nettoGrosze).toBe(2800)
        expect(c.kosztGrosze).toBe(3444)
    })
    it('próg od 6 m i od 50 m', () => {
        expect(filmCost(550, DEFAULT_FILM, costs).cenaMNetto).toBe(2600)
        expect(filmCost(5000, DEFAULT_FILM, costs).cenaMNetto).toBe(2100)
        expect(filmCost(499, DEFAULT_FILM, costs).cenaMNetto).toBe(2800)
    })
    it('rozliczenie co 10 cm', () => {
        const c = filmCost(45, { ...DEFAULT_FILM, rozliczenie: '10cm' }, costs)
        expect(c.metry).toBe(0.5)
        expect(c.nettoGrosze).toBe(1400)
    })
})

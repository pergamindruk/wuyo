import { describe, expect, it } from 'vitest'
import {
    buildCalendarRows, buildNotes, isIsoDate, parseLista, pickDays, sortPomysly, toPomysl, withStatus,
} from '@/lib/lab/pomysly'

const IMG = 'https://x.supabase.co/storage/v1/object/public/social/pomysly/2026-12-02/p1-okladka.jpg'
const IMG2 = 'https://x.supabase.co/storage/v1/object/public/social/pomysly/2026-12-02/p1-2.jpg'

const RAW = {
    dzien: '2026-12-02',
    research: [{ co: 'Karuzele z listą błędów niosą się najlepiej', zrodlo: 'Social Media Today, https://example.com', data: '2026-11-30' }, { brak: 1 }],
    pomysly: [
        {
            id: 'p1', miejsce: 2, ocena: 70, temat: 'Pięć błędów na wizytówce',
            oceny: { zatrzymanie: 9, udostepnienie: 'dużo' }, format: 'Karuzela', cel: 'Edukacja', cel_cta: 'zapis',
            hook: 'Ta wizytówka traci klientów', emocja: 'ciekawość', czemu_viral: 'Każdy ma wizytówkę',
            inspiracja: 'konto X', twist: 'Przykłady z Rzeszowa', facebook: 'Tekst FB', instagram: 'Tekst IG',
            grafiki: [IMG, IMG2, 'javascript:alert(1)'], status: 'nowy', data_publikacji: null, dodatkowe: 'zostaje',
        },
        { id: 'p2', ocena: 91, temat: 'Logo w 3 minuty', status: 'odrzucony' },
        { id: 'p3', temat: 'Stary plik bez oceny' },
        { id: 'p4', ocena: 91, miejsce: 1, temat: 'Remis, ale wyżej', status: 'dziwny' },
        { temat: 'bez id' },
        'śmieć',
    ],
}

describe('isIsoDate', () => {
    it('przepuszcza poprawną datę', () => expect(isIsoDate('2026-12-02')).toBe(true))
    it('odrzuca złe daty i próby ścieżki', () => {
        expect(isIsoDate('2026-02-31')).toBe(false)
        expect(isIsoDate('../2026-12-02')).toBe(false)
        expect(isIsoDate('2026-12-02/x')).toBe(false)
        expect(isIsoDate(null)).toBe(false)
    })
})

describe('parseLista', () => {
    const lista = parseLista(RAW, '2026-12-01')
    it('zostawia tylko pomysły z id i tematem', () => {
        expect(lista?.pomysly.map((p) => p.id)).toEqual(['p1', 'p2', 'p3', 'p4'])
    })
    it('nieznany status to „nowy”, złe oceny i adresy wypadają', () => {
        const p1 = lista?.pomysly[0]
        expect(p1?.oceny).toEqual({ zatrzymanie: 9 })
        expect(p1?.grafiki).toEqual([IMG, IMG2])
        expect(p1?.data_publikacji).toBeUndefined()
        expect(lista?.pomysly[3].status).toBe('nowy')
    })
    it('research bez pola „co” wypada', () => expect(lista?.research).toHaveLength(1))
    it('nie jest obiektem = null', () => {
        expect(parseLista([], '2026-12-01')).toBeNull()
        expect(parseLista({}, '2026-12-01')).toEqual({ dzien: '2026-12-01', research: [], pomysly: [] })
    })
})

describe('sortPomysly', () => {
    it('najwyższa ocena pierwsza, remis rozstrzyga miejsce, bez oceny na końcu', () => {
        const lista = parseLista(RAW, '2026-12-02')
        expect(sortPomysly(lista?.pomysly ?? []).map((p) => p.id)).toEqual(['p4', 'p2', 'p1', 'p3'])
    })
})

describe('pickDays', () => {
    it('tylko daty, najnowsze pierwsze, limit', () => {
        expect(pickDays(['2026-11-30', 'smieci', '2026-12-02', '2026-12-01'], 2)).toEqual(['2026-12-02', '2026-12-01'])
    })
})

describe('buildNotes', () => {
    it('zaczyna się od „---” i ma format jak do_panelu.py', () => {
        const p = parseLista(RAW, '2026-12-02')?.pomysly[0]
        if (!p) throw new Error('brak pomysłu')
        const notes = buildNotes({ ...p, scenariusz: 'Ujęcie 1' })
        expect(notes.startsWith('---\n\n')).toBe(true)
        expect(notes).toContain(`**Slajdy karuzeli (po kolei):**\n1. ${IMG}\n2. ${IMG2}`)
        expect(notes).toContain('**Hook:** Ta wizytówka traci klientów · emocja: ciekawość · cel: zapis')
        expect(notes).toContain('**Czemu ktoś to udostępni:** Każdy ma wizytówkę')
        expect(notes).toContain('**Scenariusz:**\nUjęcie 1')
        expect(notes).toContain('**Inspiracja:** konto X')
        expect(notes).toContain('**Dlaczego ten post:** Przykłady z Rzeszowa')
    })
    it('jedna grafika = „Grafika:”, brak pól = sama kreska', () => {
        const p = toPomysl({ id: 'x', temat: 'T', grafiki: [IMG] })
        expect(buildNotes(p)).toBe(`---\n\n**Grafika:** ${IMG}`)
        expect(buildNotes(toPomysl({ id: 'y', temat: 'T' }))).toBe('---')
    })
})

describe('buildCalendarRows', () => {
    const p = parseLista(RAW, '2026-12-02')?.pomysly[0]
    if (!p) throw new Error('brak pomysłu')

    it('dwa szkice z tekstem przed „---”', () => {
        const rows = buildCalendarRows(p, '2026-12-05')
        expect(rows.map((r) => r.platform)).toEqual(['Facebook', 'Instagram'])
        expect(rows[0]).toMatchObject({ topic: p.temat, format: 'Karuzela', goal: 'Edukacja', date: '2026-12-05', status: 'Szkic', image_url: IMG })
        expect(rows[0].content.split(/\n---\n/)[0].trim()).toBe('Tekst FB')
        expect(rows[1].content.startsWith('Tekst IG\n\n---\n')).toBe(true)
    })
    it('pomija platformę, która już jest w planie', () => {
        expect(buildCalendarRows(p, '2026-12-05', new Set(['Facebook'])).map((r) => r.platform)).toEqual(['Instagram'])
    })
    it('domyślne pola, temat ucięty do 120 znaków, brak tekstu jednej platformy bierze drugą', () => {
        const q = toPomysl({ id: 'z', temat: 'a'.repeat(200), instagram: 'Tylko IG' })
        const rows = buildCalendarRows(q, '2026-12-05')
        expect(rows).toHaveLength(2)
        expect(rows[0]).toMatchObject({ format: 'Post z grafiką', goal: 'Edukacja', image_url: null })
        expect(rows[0].topic).toHaveLength(120)
        expect(rows[0].content.startsWith('Tylko IG')).toBe(true)
        expect(buildCalendarRows(toPomysl({ id: 'n', temat: 'T' }), '2026-12-05')).toEqual([])
    })
})

describe('withStatus', () => {
    it('zmienia tylko wskazany pomysł i zostawia nieznane pola', () => {
        const next = withStatus(RAW, 'p1', 'wybrany', '2026-12-05')
        const list = next?.pomysly as Record<string, unknown>[]
        expect(list[0]).toMatchObject({ status: 'wybrany', data_publikacji: '2026-12-05', dodatkowe: 'zostaje' })
        expect(list[1]).toBe(RAW.pomysly[1])
        expect(RAW.pomysly[0]).toMatchObject({ status: 'nowy' })
    })
    it('odrzucenie czyści datę, brak pomysłu = null', () => {
        const next = withStatus(RAW, 'p1', 'odrzucony')
        expect((next?.pomysly as Record<string, unknown>[])[0]).toMatchObject({ status: 'odrzucony', data_publikacji: null })
        expect(withStatus(RAW, 'nie-ma', 'odrzucony')).toBeNull()
        expect(withStatus('x', 'p1', 'odrzucony')).toBeNull()
    })
})

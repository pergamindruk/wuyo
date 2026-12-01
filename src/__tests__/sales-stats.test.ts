import { describe, expect, it } from 'vitest'
import {
    computeSalesStats, contactSteps, incomeByMonth, jobSource, leadSourceLabel, lostReasonOf, monthKey,
    parsePeriod, periodRange, salesSummaryText, type SalesInput, type SalesJob,
} from '@/lib/lab/sales/stats'

const NOW = new Date('2026-11-12T12:00:00Z')

function job(p: Partial<SalesJob> & { id: string }): SalesJob {
    return {
        client_id: null, lead_id: null, stage: 1, outcome: 'w_toku', price_grosze: 0, deposit_grosze: 0,
        created_at: '2026-11-01T10:00:00Z', offer_sent_at: null, offer_accepted_at: null, closed_at: null,
        lost_reason: null, notes: null, ...p,
    }
}

const input: SalesInput = {
    jobs: [
        // z zapytania l1 (Google, czat): oferta wysłana, czeka
        job({ id: 'a', lead_id: 'l1', stage: 2, price_grosze: 299_000, client_id: 'c1', offer_sent_at: '2026-11-03T10:00:00Z' }),
        // z zapytania l2 (Google, formularz): zakończone = wygrane
        job({ id: 'b', lead_id: 'l2', stage: 7, outcome: 'zakonczone', price_grosze: 100_000, client_id: 'c2', closed_at: '2026-11-11T00:00:00Z' }),
        // telefon z kolejki: przegrane po ofercie
        job({ id: 'c', stage: 2, outcome: 'przegrane', client_id: 'c3', closed_at: '2026-11-05T00:00:00Z', notes: 'x\nPrzegrane: Za drogo' }),
        // wpisane ręcznie: umowa (zgoda bez linku)
        job({ id: 'd', stage: 3, price_grosze: 150_000, deposit_grosze: 50_000 }),
        // stare zapytanie lOld, zlecenie założone w okresie: należy do starej kohorty
        job({ id: 'e', lead_id: 'lOld', stage: 1 }),
        // stare zlecenie zamknięte w okresie: nie jest nowym kontaktem
        job({ id: 'old', stage: 7, outcome: 'zakonczone', price_grosze: 50_000, created_at: '2026-08-01T00:00:00Z', closed_at: '2026-11-02T00:00:00Z' }),
    ],
    payments: [
        { job_id: 'b', amount_grosze: 100_000, paid_at: '2026-11-10', finance_id: 'f1' },
        { job_id: 'old', amount_grosze: 50_000, paid_at: '2026-10-15', finance_id: null },
    ],
    finances: [
        { id: 'f1', amount: 1000, paid_at: '2026-11-10' }, // ta sama wpłata co payment b: bez dubla
        { id: 'f2', amount: '200.50', paid_at: '2026-09-03' },
    ],
    clients: [{ id: 'c1', source: 'CRM: Chatbot' }, { id: 'c2', source: 'CRM: Branding' }, { id: 'c3', source: 'kolejka' }],
    leads: [
        { id: 'l1', type: 'Chatbot', source: 'Google (wyszukiwarka)', job_id: 'a', created_at: '2026-11-02T00:00:00Z' },
        { id: 'l2', type: 'Branding', source: 'Google (wyszukiwarka)', job_id: 'b', created_at: '2026-11-01T00:00:00Z' },
        { id: 'l3', type: 'Chatbot', source: 'Facebook', job_id: null, created_at: '2026-11-04T00:00:00Z' },
        { id: 'l4', type: 'Audit', source: null, job_id: null, created_at: '2026-11-05T00:00:00Z' },
        { id: 'brief', type: 'Brief klienta', source: null, job_id: 'a', created_at: '2026-11-06T00:00:00Z' },
        { id: 'lOld', type: 'Strona WWW', source: 'bezpośrednio', job_id: 'e', created_at: '2026-07-01T00:00:00Z' },
    ],
    activities: [
        { kind: 'telefon', outcome: 'nie_odebral', created_at: '2026-11-04T09:00:00Z' },
        { kind: 'telefon', outcome: 'chce_oferte', created_at: '2026-11-04T10:00:00Z' },
        { kind: 'telefon', outcome: 'nie_chce', created_at: '2026-10-04T11:00:00Z' },
    ],
}

describe('okres w miesiącach', () => {
    it('parsePeriod: miesiące, stare linki w dniach, domyślnie 3', () => {
        expect(parsePeriod('1')).toBe(1)
        expect(parsePeriod('12')).toBe(12)
        expect(parsePeriod('30')).toBe(1)
        expect(parsePeriod('90')).toBe(3)
        expect(parsePeriod('365')).toBe(12)
        expect(parsePeriod(undefined)).toBe(3)
    })
    it('periodRange liczy pełne miesiące z bieżącym, przez przełom roku', () => {
        const r = periodRange(3, new Date('2027-01-10T12:00:00Z'))
        expect(r.keys).toEqual(['2026-11', '2026-12', '2027-01'])
        expect(r.startDate).toBe('2026-11-01')
    })
    it('monthKey: czas warszawski (31.10 23:30 UTC to już listopad)', () => {
        expect(monthKey('2026-10-31T23:30:00Z')).toBe('2026-11')
        expect(monthKey('2026-10-31')).toBe('2026-10')
    })
})

describe('computeSalesStats: jedna populacja', () => {
    const s = computeSalesStats(input, 1, NOW)

    it('kontakty = zapytania z okresu (bez briefów) + zlecenia bez zapytania', () => {
        // l1, l2, l3, l4 + c (kolejka) + d (ręcznie). Bez: brief, e (stara kohorta), old.
        expect(s.contacts).toBe(6)
    })

    it('źródła sumują się do liczby kontaktów', () => {
        expect(s.sources.reduce((n, r) => n + r.contacts, 0)).toBe(s.contacts)
        const google = s.sources.find((r) => r.source === 'Google (wyszukiwarka)')!
        expect(google).toMatchObject({ kind: 'strona', contacts: 2, offers: 2, won: 1 })
        expect(google.channels).toEqual(expect.arrayContaining([{ channel: 'czat', count: 1 }, { channel: 'formularz', count: 1 }]))
        expect(s.sources.find((r) => r.source === 'Telefon z kolejki')).toMatchObject({ kind: 'poza', contacts: 1, offers: 1, won: 0 })
        expect(s.sources.find((r) => r.source === 'Wpisane ręcznie')).toMatchObject({ kind: 'poza', won: 1 })
        expect(s.sources[0].kind).toBe('strona') // najpierw ci, co przyszli sami
    })

    it('lejek nie rośnie w dół i startuje od tej samej liczby', () => {
        const c = s.funnel.map((f) => f.count)
        expect(c).toEqual([6, 4, 4, 2])
        for (let i = 1; i < c.length; i++) expect(c[i]).toBeLessThanOrEqual(c[i - 1])
    })

    it('stan kontaktów sumuje się do całości, skuteczność z tej samej kohorty', () => {
        expect(s.outcome).toEqual({ wygrane: 2, przegrane: 1, w_toku: 1, bez_zlecenia: 2 })
        const o = s.outcome
        expect(o.wygrane + o.przegrane + o.w_toku + o.bez_zlecenia).toBe(s.contacts)
        expect(s.winRate).toBeCloseTo(2 / 3)
        expect(s.wonValueGrosze).toBe(250_000)
        expect(s.malaProba).toBe(true)
    })

    it('przegrane z kohorty, powód także ze starych notatek', () => {
        expect(s.lostReasons).toEqual([{ reason: 'Za drogo', count: 1 }])
        expect(s.lostReasons.reduce((n, r) => n + r.count, 0)).toBe(s.outcome.przegrane)
    })

    it('telefony tylko z okresu', () => {
        expect(s.calls).toEqual({ telefony: 2, odebrane: 1 })
    })

    it('wpływy: payments + finances bez dubli, po miesiącu wpłaty', () => {
        expect(s.income.months).toEqual([{ key: '2026-11', label: 'lis 26', grosze: 100_000, current: true }])
        const three = computeSalesStats(input, 3, NOW)
        expect(three.income.months.map((m) => m.grosze)).toEqual([20_050, 50_000, 100_000])
        expect(three.income.totalGrosze).toBe(170_050)
    })

    it('otwarte teraz: etapy 1–6, kwota tylko 2–6 (jak „W lejku” na Dziś)', () => {
        expect(s.open).toHaveLength(6)
        expect(s.open.find((x) => x.stage === 1)).toMatchObject({ count: 1, valueGrosze: 0 })
        expect(s.openValueGrosze).toBe(299_000 + 100_000)
    })

    it('tekst dla AI ma okres, źródła i ostrzeżenie', () => {
        const t = salesSummaryText(s, { goalGrosze: 700_000, earnedGrosze: 100_000, daysLeft: 19 })
        expect(t).toContain('lis 26')
        expect(t).toContain('Google (wyszukiwarka) (przez stronę) 2')
        expect(t).toContain('UWAGA')
        expect(t).toContain('7000 zł')
    })
})

describe('pomocnicze', () => {
    it('lostReasonOf bierze ostatnią linię z notatek', () => {
        expect(lostReasonOf({ lost_reason: null, notes: 'Przegrane: a\nPrzegrane: b' })).toBe('b')
        expect(lostReasonOf({ lost_reason: null, notes: null })).toBe('bez podanego powodu')
    })
    it('etykiety źródeł', () => {
        expect(leadSourceLabel(null)).toContain('brak danych')
        expect(leadSourceLabel('nieznane')).toContain('nieznane')
        expect(leadSourceLabel('kampania: grudzien / facebook')).toBe('kampania: grudzien / facebook')
        expect(jobSource('kolejka').source).toBe('Telefon z kolejki')
        expect(jobSource(null).source).toBe('Wpisane ręcznie')
    })
    it('kroki kontaktu: przegrane po zgodzie nie jest wygraną', () => {
        expect(contactSteps({ job: job({ id: 'x', stage: 4, outcome: 'przegrane' }) })).toMatchObject({ offer: true, won: false, lost: true })
        expect(contactSteps({ job: null }).status).toBe('bez_zlecenia')
    })
    it('incomeByMonth ignoruje miesiące spoza okresu', () => {
        expect([...incomeByMonth(input, ['2026-12']).values()]).toEqual([0])
    })
})

// Liczby sprzedaży dla /lab/sprzedaz. Czyste funkcje: dane z bazy wchodzą, wynik wychodzi.
// Zasada: liczy serwer z rekordów, AI dostaje tylko gotowe liczby. Kwoty w groszach.
//
// Jedna populacja na całą stronę: „nowe kontakty w okresie” (kohorta).
// Kontakt = zapytanie ze strony (leads, bez „Brief klienta”, bo to brief do już istniejącego
// zlecenia) albo zlecenie założone bez zapytania (telefon z kolejki, wpisane ręcznie).
// Każdy kontakt idzie dalej swoją drogą: zlecenie → oferta → zgoda. Dzięki temu źródła,
// lejek i przyczyny przegranych sumują się do tej samej liczby.
// Okres = pełne miesiące kalendarzowe (Warszawa), żeby pasował do celu miesięcznego.

import { JOB_STAGES } from '@/lib/lab/today/constants'
import { warsawParts } from '@/lib/lab/today/format'
import { registerCovers, type SalesRegister } from './register'

export interface SalesJob {
    id: string
    client_id: string | null
    lead_id: string | null
    stage: number
    outcome: 'w_toku' | 'zakonczone' | 'przegrane' | null
    price_grosze: number | null
    deposit_grosze: number | null
    created_at: string
    offer_sent_at: string | null
    offer_accepted_at: string | null
    closed_at: string | null
    lost_reason?: string | null
    notes: string | null
}
export interface SalesPayment { job_id: string | null; amount_grosze: number; paid_at: string; finance_id?: string | null }
/** Wpis z ewidencji przychodów. amount w złotych (NUMERIC), jak w getMonthGoal. */
export interface SalesFinance { id: string; amount: number | string | null; paid_at: string | null }
export interface SalesClient { id: string; source: string | null }
export interface SalesLead { id: string; type: string | null; source: string | null; job_id: string | null; created_at: string }
export interface SalesActivity { kind: string; outcome: string | null; created_at: string }

export interface SalesInput {
    jobs: SalesJob[]
    payments: SalesPayment[]
    finances: SalesFinance[]
    clients: SalesClient[]
    leads: SalesLead[]
    activities: SalesActivity[]
    /** Arkusz ewidencji: od pierwszego wpisu zastępuje wpłaty z bazy. */
    register?: SalesRegister | null
}

/** Okres w pełnych miesiącach kalendarzowych, licząc bieżący. */
export const PERIODS = [1, 3, 12] as const
export type PeriodMonths = (typeof PERIODS)[number]

export function parsePeriod(v: string | undefined): PeriodMonths {
    const n = Number(v)
    if ((PERIODS as readonly number[]).includes(n)) return n as PeriodMonths
    // stare linki: ?okres=30|90|365 (dni)
    if (n === 30) return 1
    if (n === 365) return 12
    return 3
}

export const SMALL_SAMPLE = 10
export const CLIENT_BRIEF_TYPE = 'Brief klienta'

const MONTHS_SHORT = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru']

/** Klucz miesiąca YYYY-MM w Warszawie. Sama data (YYYY-MM-DD) bez przeliczania strefy. */
export function monthKey(iso: string | null | undefined): string | null {
    if (!iso) return null
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso.slice(0, 7)
    const d = new Date(iso)
    if (!Number.isFinite(d.getTime())) return null
    const { year, month } = warsawParts(d)
    return `${year}-${String(month).padStart(2, '0')}`
}

function shiftMonth(key: string, by: number): string {
    const [y, m] = key.split('-').map(Number)
    const d = new Date(Date.UTC(y, m - 1 + by, 1))
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
}

export function monthLabel(key: string): string {
    const [y, m] = key.split('-').map(Number)
    return `${MONTHS_SHORT[m - 1]} ${String(y).slice(2)}`
}

export interface PeriodRange {
    months: PeriodMonths
    /** Klucze miesięcy od najstarszego do bieżącego. */
    keys: string[]
    /** Pierwszy dzień okresu (YYYY-MM-01), do zapytań w bazie. */
    startDate: string
    /** Np. „gru 26” albo „paź 26 – gru 26”. */
    label: string
}

export function periodRange(months: PeriodMonths, now: Date = new Date()): PeriodRange {
    const current = monthKey(now.toISOString()) as string
    const keys = Array.from({ length: months }, (_, i) => shiftMonth(current, i - months + 1))
    const label = months === 1 ? monthLabel(current) : `${monthLabel(keys[0])} – ${monthLabel(current)}`
    return { months, keys, startDate: `${keys[0]}-01`, label }
}

/** Powód przegranej: kolumna lost_reason, a dla starszych zleceń linia „Przegrane: …” z notatek. */
export function lostReasonOf(job: Pick<SalesJob, 'lost_reason' | 'notes'>): string {
    if (job.lost_reason?.trim()) return job.lost_reason.trim()
    const m = job.notes?.match(/Przegrane:\s*([^\n]+)/g)
    if (m && m.length) return m[m.length - 1].replace(/^Przegrane:\s*/, '').trim()
    return 'bez podanego powodu'
}

/** „strona” = przyszedł sam przez stronę/czat, „poza” = telefon z kolejki, polecenie, wpisane ręcznie. */
export type SourceKind = 'strona' | 'poza'

/** Źródło zapytania ze strony: leads.source (sourceForVisitor) w czytelnej postaci. */
export function leadSourceLabel(source: string | null): string {
    const s = source?.trim()
    if (!s) return 'brak danych (zapytanie sprzed 15.11)'
    if (s === 'nieznane') return 'nieznane (nie zapisało się wejście)'
    if (s === 'bezpośrednio') return 'bezpośrednio (wpisany adres, zakładka)'
    return s
}

/** Którędy przyszło zapytanie ze strony (leads.type). */
export function leadChannel(type: string | null): string {
    const t = (type ?? '').trim()
    if (t === 'Chatbot') return 'czat'
    if (t === 'Zamówienie druku') return 'zamówienie druku'
    if (t === 'Zamówienie ze sklepu') return 'sklep'
    if (t === 'Audit') return 'audyt strony'
    if (['Branding', 'Strona WWW', 'Szybki Kontakt'].includes(t)) return 'formularz'
    return t ? t.toLowerCase() : 'formularz'
}

/** Źródło zlecenia bez zapytania: clients.source. */
export function jobSource(clientSource: string | null): { source: string; kind: SourceKind; channel: string } {
    const s = (clientSource ?? '').trim()
    if (/kolejka/i.test(s)) return { source: 'Telefon z kolejki', kind: 'poza', channel: 'telefon' }
    if (/^crm/i.test(s)) return { source: 'brak danych (zapytanie usunięte)', kind: 'strona', channel: 'formularz' }
    if (/polec/i.test(s)) return { source: 'Polecenie', kind: 'poza', channel: 'polecenie' }
    if (!s) return { source: 'Wpisane ręcznie', kind: 'poza', channel: 'ręcznie' }
    return { source: s, kind: 'poza', channel: 'ręcznie' }
}

/** Jeden nowy kontakt z okresu i to, dokąd doszedł. */
export interface SalesContact {
    source: string
    kind: SourceKind
    channel: string
    createdAt: string
    job: SalesJob | null
}

export type ContactStatus = 'wygrane' | 'przegrane' | 'w_toku' | 'bez_zlecenia'

export function contactSteps(c: Pick<SalesContact, 'job'>) {
    const j = c.job
    const lost = j?.outcome === 'przegrane'
    // Zgoda: klient zaakceptował ofertę (link), albo zlecenie przeszło na Umowę i dalej, albo zakończone.
    const agreed = !!j && (!!j.offer_accepted_at || j.stage >= 3 || j.outcome === 'zakonczone')
    const offer = !!j && (!!j.offer_sent_at || j.stage >= 2 || agreed)
    const won = agreed && !lost
    const status: ContactStatus = !j ? 'bez_zlecenia' : lost ? 'przegrane' : won ? 'wygrane' : 'w_toku'
    return { inPipeline: !!j, offer, won, lost, status }
}

/** Nowe kontakty z okresu. Jedno źródło prawdy dla źródeł, lejka i przegranych. */
export function buildContacts(input: SalesInput, range: PeriodRange): SalesContact[] {
    const inRange = (iso: string | null) => {
        const k = monthKey(iso)
        return !!k && range.keys.includes(k)
    }
    const jobsById = new Map(input.jobs.map((j) => [j.id, j]))
    const jobByLead = new Map(input.jobs.filter((j) => j.lead_id).map((j) => [j.lead_id as string, j]))
    const clients = new Map(input.clients.map((c) => [c.id, c]))
    const inquiries = input.leads.filter((l) => l.type !== CLIENT_BRIEF_TYPE)
    const leadIds = new Set(inquiries.map((l) => l.id))
    // zlecenia, które należą do jakiegoś zapytania (w dowolnym okresie): liczą się przy zapytaniu
    const jobsFromLeads = new Set(inquiries.map((l) => l.job_id).filter((x): x is string => !!x))

    const out: SalesContact[] = []
    for (const l of inquiries) {
        if (!inRange(l.created_at)) continue
        out.push({
            source: leadSourceLabel(l.source),
            kind: 'strona',
            channel: leadChannel(l.type),
            createdAt: l.created_at,
            job: jobByLead.get(l.id) ?? (l.job_id ? jobsById.get(l.job_id) ?? null : null),
        })
    }
    for (const j of input.jobs) {
        if (!inRange(j.created_at)) continue
        if ((j.lead_id && leadIds.has(j.lead_id)) || jobsFromLeads.has(j.id)) continue
        const src = j.lead_id
            ? { source: 'brak danych (zapytanie usunięte)', kind: 'strona' as const, channel: 'formularz' }
            : jobSource(j.client_id ? clients.get(j.client_id)?.source ?? null : null)
        out.push({ ...src, createdAt: j.created_at, job: j })
    }
    return out
}

export interface SourceRow {
    source: string
    kind: SourceKind
    contacts: number
    offers: number
    won: number
    /** Którędy, np. „czat 2 · formularz 1”. */
    channels: { channel: string; count: number }[]
}

export interface FunnelStep { key: 'kontakty' | 'zlecenia' | 'oferty' | 'wygrane'; label: string; count: number }

export interface SalesStats {
    range: PeriodRange
    /** Liczba nowych kontaktów w okresie = mianownik wszystkich pasków w „Skąd” i „Lejku”. */
    contacts: number
    sources: SourceRow[]
    funnel: FunnelStep[]
    outcome: { wygrane: number; przegrane: number; w_toku: number; bez_zlecenia: number }
    /** wygrane / (wygrane + przegrane) w tej samej kohorcie. */
    winRate: number | null
    wonValueGrosze: number
    lostReasons: { reason: string; count: number }[]
    calls: { telefony: number; odebrane: number }
    income: { months: { key: string; label: string; grosze: number; current: boolean }[]; totalGrosze: number }
    open: { stage: number; label: string; count: number; valueGrosze: number }[]
    /** Wartość do zapłaty w etapach 2–6, ta sama reguła co „W lejku” na ekranie Dziś. */
    openValueGrosze: number
    /** Mniej niż 10 rozstrzygniętych kontaktów: procenty traktuj ostrożnie. */
    malaProba: boolean
}

/** Wpływy miesiąc po miesiącu: arkusz ewidencji, a przed nim payments + finances bez dubli (ta sama reguła co getMonthGoal). */
export function incomeByMonth(input: Pick<SalesInput, 'payments' | 'finances' | 'register'>, keys: string[]): Map<string, number> {
    const out = new Map(keys.map((k) => [k, 0]))
    const add = (iso: string | null, grosze: number) => {
        const k = monthKey(iso)
        if (k && out.has(k)) out.set(k, (out.get(k) ?? 0) + grosze)
    }
    const linked = new Set(input.payments.map((p) => p.finance_id).filter((x): x is string => !!x))
    for (const p of input.payments) add(p.paid_at, p.amount_grosze ?? 0)
    for (const f of input.finances) if (!linked.has(f.id)) add(f.paid_at, Math.round(Number(f.amount ?? 0) * 100))
    const { register } = input
    if (register) {
        for (const k of keys) if (registerCovers(register, k)) out.set(k, 0)
        for (const r of register.rows) add(r.date, r.grosze)
    }
    return out
}

export function computeSalesStats(input: SalesInput, months: PeriodMonths, now: Date = new Date()): SalesStats {
    const range = periodRange(months, now)
    const contacts = buildContacts(input, range)
    const steps = contacts.map((c) => ({ c, s: contactSteps(c) }))

    const bySource = new Map<string, SourceRow & { ch: Map<string, number> }>()
    for (const { c, s } of steps) {
        const key = `${c.kind}|${c.source}`
        const row = bySource.get(key) ?? { source: c.source, kind: c.kind, contacts: 0, offers: 0, won: 0, channels: [], ch: new Map<string, number>() }
        row.contacts++
        if (s.offer) row.offers++
        if (s.won) row.won++
        row.ch.set(c.channel, (row.ch.get(c.channel) ?? 0) + 1)
        bySource.set(key, row)
    }
    const sources: SourceRow[] = [...bySource.values()]
        .map(({ ch, ...r }) => ({ ...r, channels: [...ch.entries()].map(([channel, count]) => ({ channel, count })).sort((a, b) => b.count - a.count) }))
        .sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'strona' ? -1 : 1) || b.contacts - a.contacts || a.source.localeCompare(b.source))

    const count = (f: (s: ReturnType<typeof contactSteps>) => boolean) => steps.filter((x) => f(x.s)).length
    const funnel: FunnelStep[] = [
        { key: 'kontakty', label: 'Nowe kontakty', count: contacts.length },
        { key: 'zlecenia', label: 'Wpisane do lejka', count: count((s) => s.inPipeline) },
        { key: 'oferty', label: 'Oferta wysłana', count: count((s) => s.offer) },
        { key: 'wygrane', label: 'Zgoda klienta (wygrane)', count: count((s) => s.won) },
    ]
    const outcome = {
        wygrane: count((s) => s.status === 'wygrane'),
        przegrane: count((s) => s.status === 'przegrane'),
        w_toku: count((s) => s.status === 'w_toku'),
        bez_zlecenia: count((s) => s.status === 'bez_zlecenia'),
    }
    const decided = outcome.wygrane + outcome.przegrane

    const reasons = new Map<string, number>()
    for (const { c, s } of steps) {
        if (!s.lost || !c.job) continue
        const r = lostReasonOf(c.job)
        reasons.set(r, (reasons.get(r) ?? 0) + 1)
    }

    const inRange = (iso: string) => {
        const k = monthKey(iso)
        return !!k && range.keys.includes(k)
    }
    const telefony = input.activities.filter((a) => a.kind === 'telefon' && inRange(a.created_at))

    const currentKey = range.keys[range.keys.length - 1]
    const perMonth = incomeByMonth(input, range.keys)
    const incomeMonths = range.keys.map((key) => ({ key, label: monthLabel(key), grosze: perMonth.get(key) ?? 0, current: key === currentKey }))

    const openJobs = input.jobs.filter((j) => (j.outcome ?? 'w_toku') === 'w_toku')
    const toPay = (j: SalesJob) => Math.max((j.price_grosze ?? 0) - (j.deposit_grosze ?? 0), 0)
    // Etap 7 ustawia „zakończone”, więc otwarte są tylko 1–6. Etap 1 bez kwoty: cena to jeszcze domyślny cennik, nie oferta.
    const open = JOB_STAGES.filter((s) => s.stage <= 6).map((s) => {
        const list = openJobs.filter((j) => j.stage === s.stage)
        return { stage: s.stage, label: s.label, count: list.length, valueGrosze: s.stage >= 2 ? list.reduce((sum, j) => sum + toPay(j), 0) : 0 }
    })

    return {
        range,
        contacts: contacts.length,
        sources,
        funnel,
        outcome,
        winRate: decided ? outcome.wygrane / decided : null,
        wonValueGrosze: steps.filter((x) => x.s.won).reduce((sum, x) => sum + (x.c.job?.price_grosze ?? 0), 0),
        lostReasons: [...reasons.entries()].map(([reason, n]) => ({ reason, count: n })).sort((a, b) => b.count - a.count),
        calls: { telefony: telefony.length, odebrane: telefony.filter((a) => a.outcome !== 'nie_odebral').length },
        income: { months: incomeMonths, totalGrosze: incomeMonths.reduce((s, m) => s + m.grosze, 0) },
        open,
        openValueGrosze: open.reduce((s, x) => s + x.valueGrosze, 0),
        malaProba: decided < SMALL_SAMPLE,
    }
}

/** Tekst dla AI: tylko policzone liczby, nic więcej. */
export function salesSummaryText(s: SalesStats, goal: { goalGrosze: number; earnedGrosze: number; daysLeft: number }): string {
    const zl = (g: number) => `${Math.round(g / 100)} zł`
    const f = (k: FunnelStep['key']) => s.funnel.find((x) => x.key === k)?.count ?? 0
    const lines = [
        `Okres: ${s.range.label} (${s.range.months === 1 ? 'bieżący miesiąc' : `${s.range.months} pełne miesiące kalendarzowe z bieżącym`}).`,
        `Nowe kontakty w okresie: ${s.contacts}. Źródła: ${s.sources.map((x) => `${x.source} (${x.kind === 'strona' ? 'przez stronę' : 'poza stroną'}) ${x.contacts}, z tego oferta ${x.offers}, wygrane ${x.won}`).join('; ') || 'brak'}.`,
        `Lejek tych samych kontaktów: kontakty ${f('kontakty')}, wpisane do lejka ${f('zlecenia')}, oferta wysłana ${f('oferty')}, zgoda klienta ${f('wygrane')}.`,
        `Stan tych kontaktów: wygrane ${s.outcome.wygrane}, przegrane ${s.outcome.przegrane}, w toku ${s.outcome.w_toku}, bez zlecenia (nie wpisane do lejka) ${s.outcome.bez_zlecenia}${s.winRate !== null ? `, skuteczność ${Math.round(s.winRate * 100)}%` : ''}. Wartość wygranych ${zl(s.wonValueGrosze)}.`,
        `Przyczyny przegranych: ${s.lostReasons.map((r) => `${r.reason} ${r.count}`).join('; ') || 'brak'}.`,
        `Telefony w okresie: ${s.calls.telefony}, odebrane ${s.calls.odebrane}.`,
        `Wpływy w okresie ${zl(s.income.totalGrosze)}: ${s.income.months.map((m) => `${m.label} ${zl(m.grosze)}${m.current ? ' (miesiąc trwa)' : ''}`).join(', ')}. Cel ${zl(goal.goalGrosze)} na miesiąc; w tym miesiącu ${zl(goal.earnedGrosze)}, zostało ${goal.daysLeft} dni.`,
        `Otwarte teraz: ${s.open.map((x) => `${x.stage}. ${x.label} ${x.count}`).join('; ')}. Do zapłaty w etapach 2–6: ${zl(s.openValueGrosze)}.`,
    ]
    if (s.malaProba) lines.push(`UWAGA: tylko ${s.outcome.wygrane + s.outcome.przegrane} rozstrzygniętych kontaktów, za mało na pewne wnioski z procentów.`)
    return lines.join('\n')
}

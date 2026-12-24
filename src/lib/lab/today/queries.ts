import { createClient } from '@/lib/supabase/server'
import { DEFAULT_MONTH_GOAL_GROSZE, STALE_OFFER_DAYS } from './constants'
import { daysBetween, formatPLN, warsawIsoDate, warsawParts } from './format'
import { getRegister, registerCovers } from '@/lib/lab/sales/register'
import type {
    Activity, Job, MonthGoal, NewLead, OneThing, QueueItem, Renewal, Subscription, SystemsStatus, UnpaidItem,
} from './types'

type Supa = Awaited<ReturnType<typeof createClient>>

function monthBounds(now = new Date()) {
    const { year, month, day } = warsawParts(now)
    const iso = (y: number, m: number) => new Date(Date.UTC(y, m - 1, 1)).toISOString().slice(0, 10)
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate()
    return { start: iso(year, month), end: iso(year, month + 1), daysLeft: daysInMonth - day + 1 }
}

/**
 * Cel miesiąca: lab_settings.monthlyGoalGrosze. Kwota z arkusza ewidencji sprzedaży (wg daty sprzedaży),
 * a za miesiące sprzed arkusza z wpłat w bazie (payments + opłacone finances bez dubli).
 */
export async function getMonthGoal(supabase: Supa): Promise<MonthGoal> {
    const { start, end, daysLeft } = monthBounds()
    const [settings, payments, finances, jobs, register] = await Promise.all([
        supabase.from('lab_settings').select('data').eq('id', 1).maybeSingle(),
        supabase.from('payments').select('amount_grosze, finance_id, paid_at').gte('paid_at', start).lt('paid_at', end),
        supabase.from('finances').select('id, amount, paid_at').gte('paid_at', start).lt('paid_at', end),
        supabase.from('jobs').select('price_grosze, deposit_grosze, stage').eq('outcome', 'w_toku').gte('stage', 2),
        getRegister(supabase),
    ])
    const data = (settings.data?.data ?? {}) as { monthlyGoalGrosze?: number }
    const linked = new Set((payments.data ?? []).map((p) => p.finance_id).filter(Boolean))
    const fromPayments = (payments.data ?? []).reduce((s, p) => s + (p.amount_grosze ?? 0), 0)
    const fromFinances = (finances.data ?? [])
        .filter((f) => !linked.has(f.id))
        .reduce((s, f) => s + Math.round(Number(f.amount ?? 0) * 100), 0)
    const pipeline = (jobs.data ?? [])
        .filter((j) => j.stage <= 6)
        .reduce((s, j) => s + Math.max((j.price_grosze ?? 0) - (j.deposit_grosze ?? 0), 0), 0)

    // Narastająco dzień po dniu (do dziś), pod wykres celu.
    const { day: today } = warsawParts()
    const perDay = new Array<number>(today).fill(0)
    const add = (paidAt: string | null, grosze: number) => {
        if (!paidAt) return
        const d = warsawParts(new Date(paidAt)).day
        if (d >= 1 && d <= today) perDay[d - 1] += grosze
    }
    const fromRegister = register && registerCovers(register, start.slice(0, 7))
        ? register.rows.filter((r) => r.date >= start && r.date < end)
        : null
    if (fromRegister) {
        for (const r of fromRegister) add(r.date, r.grosze)
    } else {
        for (const p of payments.data ?? []) add(p.paid_at, p.amount_grosze ?? 0)
        for (const f of finances.data ?? []) if (!linked.has(f.id)) add(f.paid_at, Math.round(Number(f.amount ?? 0) * 100))
    }
    const cumulative = perDay.reduce<number[]>((acc, v) => [...acc, (acc.at(-1) ?? 0) + v], [])

    return {
        goalGrosze: data.monthlyGoalGrosze && data.monthlyGoalGrosze > 0 ? data.monthlyGoalGrosze : DEFAULT_MONTH_GOAL_GROSZE,
        earnedGrosze: fromRegister ? fromRegister.reduce((s, r) => s + r.grosze, 0) : fromPayments + fromFinances,
        pipelineGrosze: pipeline,
        daysLeft,
        cumulative,
        register: fromRegister && register ? { changedAt: register.changedAt, incomplete: register.incomplete } : null,
    }
}

/** Kolejka telefonów: do zadzwonienia teraz (next_at minął), najwyższy score pierwszy. */
export async function getQueue(supabase: Supa, limit = 25): Promise<QueueItem[]> {
    const { data } = await supabase
        .from('call_queue')
        .select('*')
        .in('status', ['do_kontaktu', 'nie_odebral', 'oddzwonic'])
        .lte('next_at', new Date().toISOString())
        .order('status', { ascending: false }) // 'oddzwonic' przed 'nie_odebral' i 'do_kontaktu'
        .order('score', { ascending: false })
        .order('next_at', { ascending: true })
        .limit(limit)
    return (data ?? []) as QueueItem[]
}

/** Zlecenia z nazwą klienta (lejek). */
export async function getJobs(supabase: Supa): Promise<Job[]> {
    const { data } = await supabase
        .from('jobs')
        .select('id, client_id, title, service, stage, outcome, price_grosze, deposit_grosze, next_step, next_contact_at, offer_sent_at, updated_at, created_at, clients(name, company)')
        .order('updated_at', { ascending: false })
    return (data ?? []).map((j) => {
        const c = (Array.isArray(j.clients) ? j.clients[0] : j.clients) as { name?: string; company?: string } | null
        return {
            id: j.id, client_id: j.client_id, title: j.title, service: j.service,
            stage: j.stage as Job['stage'], outcome: j.outcome as Job['outcome'],
            price_grosze: j.price_grosze ?? 0, deposit_grosze: j.deposit_grosze ?? 0,
            next_step: j.next_step, next_contact_at: j.next_contact_at, offer_sent_at: j.offer_sent_at,
            updated_at: j.updated_at, created_at: j.created_at,
            client_name: c?.company || c?.name || 'Klient',
        }
    })
}

export async function getRenewalsDue(supabase: Supa, days = 30): Promise<Renewal[]> {
    const until = warsawIsoDate(days)
    const { data } = await supabase.from('renewals').select('id, name, kind, due_at, cost_grosze')
        .lte('due_at', until).order('due_at')
    return (data ?? []) as Renewal[]
}

export async function getSubscriptions(supabase: Supa): Promise<Subscription[]> {
    const { data } = await supabase.from('subscriptions')
        .select('id, client_id, plan, amount_grosze, domain, domain_renewal_at, hosting_renewal_at, active')
        .eq('active', true)
    return (data ?? []) as Subscription[]
}

export async function getActivities(supabase: Supa, sinceIso: string): Promise<Activity[]> {
    const { data } = await supabase.from('activity_log').select('*')
        .gte('created_at', sinceIso).order('created_at', { ascending: false })
    return (data ?? []) as Activity[]
}

/** Status komputera studia z centrum_snapshot (Harvey, nocna zmiana, sync). */
export async function getSystems(supabase: Supa): Promise<SystemsStatus> {
    const { data } = await supabase.from('centrum_snapshot').select('data, updated_at').eq('key', 'latest').maybeSingle()
    if (!data) return { syncMinutesAgo: null, online: false, harveyOk: false, nightShift: null, outboxPending: 0, replies: 0, dyrygent: null }
    const d = data.data as {
        harvey_status?: { procesy: number; panel: boolean }
        nocna?: { ostatnia: string | null }
        harvey?: { outbox?: Record<string, number>; rozmowy?: number }
        dyrygent?: { tresc: string; zmieniono: string } | null
    }
    const min = Math.round((Date.now() - new Date(data.updated_at as string).getTime()) / 60_000)
    return {
        syncMinutesAgo: min,
        online: min <= 45,
        harveyOk: (d.harvey_status?.procesy ?? 0) >= 2 && !!d.harvey_status?.panel,
        nightShift: d.nocna?.ostatnia ?? null,
        outboxPending: d.harvey?.outbox?.pending_review ?? 0,
        replies: d.harvey?.rozmowy ?? 0,
        dyrygent: d.dyrygent ?? null,
    }
}

/** Zapytania bez odpowiedzi, najstarsze pierwsze: ten klient czeka najdłużej. */
export async function getNewLeads(supabase: Supa, limit = 5): Promise<{ items: NewLead[]; total: number }> {
    const { data, count } = await supabase
        .from('leads')
        .select('id, name, email, type, created_at', { count: 'exact' })
        .eq('status', 'Nowy')
        .order('created_at', { ascending: true })
        .limit(limit)
    return { items: (data ?? []) as NewLead[], total: count ?? 0 }
}

/** Na co czekamy z wpłatą: aktywne linki Paynow i dokumenty „Wystawiona”. Najstarsze pierwsze. */
export async function getUnpaid(supabase: Supa): Promise<UnpaidItem[]> {
    const [links, docs] = await Promise.all([
        supabase.from('ai_generations').select('id, input_data, created_at')
            .eq('input_data->>kind', 'platnosc').in('input_data->>status', ['NEW', 'PENDING'])
            .order('created_at', { ascending: true }).limit(20),
        supabase.from('finances').select('id, client_info, description, amount, date')
            .eq('payment_status', 'Wystawiona').gt('amount', 0)
            .order('date', { ascending: true }).limit(20),
    ])
    const out: UnpaidItem[] = []
    for (const l of links.data ?? []) {
        const d = l.input_data as { title?: string; clientName?: string; amountGrosze?: number }
        out.push({
            id: `l-${l.id}`, kind: 'link do płatności', title: d.clientName || d.title || 'Płatność',
            amountGrosze: Number(d.amountGrosze ?? 0), since: l.created_at as string, href: '/lab/platnosci',
        })
    }
    for (const f of docs.data ?? []) {
        out.push({
            id: `f-${f.id}`, kind: 'dokument', title: ((f.client_info as string | null) || (f.description as string | null) || 'Dokument').split('\n')[0],
            amountGrosze: Math.round(Number(f.amount ?? 0) * 100), since: f.date as string, href: '/lab/finances',
        })
    }
    return out.sort((a, b) => a.since.localeCompare(b.since))
}

/**
 * Jedna rzecz teraz. Kolejność (od najważniejszej):
 * zapytanie bez odpowiedzi > zaliczka do pobrania > zaległy kontakt > oferta bez ruchu > nic.
 */
export function pickOneThing({ leads, jobs }: { leads: { items: NewLead[]; total: number }; jobs: Job[] }): OneThing {
    const today = warsawIsoDate()
    const open = jobs.filter((j) => j.outcome === 'w_toku')

    if (leads.items.length > 0) {
        const l = leads.items[0]
        return {
            kind: 'zapytanie', title: `Odpisz: ${l.name || l.email || 'nowe zapytanie'}`,
            detail: leads.total > 1 ? `Czeka najdłużej. Wszystkich zapytań bez odpowiedzi: ${leads.total}.` : 'To jedyne zapytanie bez odpowiedzi.',
            href: '/lab/crm', cta: 'Otwórz zapytania',
        }
    }
    const deposit = open.find((j) => j.stage === 3 || (j.stage === 4 && j.deposit_grosze === 0))
    if (deposit) {
        return { kind: 'zaliczka', title: `Zaliczka: ${deposit.client_name}`, detail: `${deposit.title}. Wyślij link na 50% (${formatPLN(Math.round(deposit.price_grosze / 2))}).`, href: '/lab/platnosci', cta: 'Wyślij link' }
    }
    const overdue = open.find((j) => j.next_contact_at && j.next_contact_at <= today)
    if (overdue) {
        return { kind: 'zalegly_kontakt', title: `Kontakt: ${overdue.client_name}`, detail: overdue.next_step || overdue.title, href: `/lab/klienci/${overdue.client_id}`, cta: 'Otwórz klienta' }
    }
    const stale = open.find((j) => j.stage === 2 && j.offer_sent_at && daysBetween(j.offer_sent_at) >= STALE_OFFER_DAYS)
    if (stale) {
        return { kind: 'oferta_stoi', title: `Oferta stoi: ${stale.client_name}`, detail: `Wysłana ${daysBetween(stale.offer_sent_at!)} dni temu. Zapytaj o decyzję.`, href: `/lab/klienci/${stale.client_id}`, cta: 'Otwórz klienta' }
    }
    return { kind: 'nic', title: 'Nic nie czeka', detail: 'Wszystko odpisane i dopilnowane. Dobry moment na nową wycenę albo ofertę.', href: '/lab/wyceny', cta: 'Zrób wycenę' }
}

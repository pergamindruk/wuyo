// Odczyt danych sprzedaży z bazy (tylko serwer). Liczenie w ./stats.ts.
import type { createClient } from '@/lib/supabase/server'
import { getRegister } from './register'
import { periodRange, type PeriodMonths, type SalesInput, type SalesJob } from './stats'

export { PERIODS, parsePeriod } from './stats'

type Supa = Awaited<ReturnType<typeof createClient>>

export async function loadSalesInput(supabase: Supa, months: PeriodMonths, now: Date = new Date()): Promise<SalesInput> {
    // dzień zapasu na strefę czasową; dokładne cięcie po miesiącu robi stats.ts
    const since = new Date(new Date(`${periodRange(months, now).startDate}T00:00:00Z`).getTime() - 86_400_000).toISOString()
    const [jobs, payments, finances, clients, leads, activities, register] = await Promise.all([
        // '*': działa przed i po migracji 011 (lost_reason)
        supabase.from('jobs').select('*'),
        supabase.from('payments').select('job_id, amount_grosze, paid_at, finance_id').gte('paid_at', since.slice(0, 10)),
        supabase.from('finances').select('id, amount, paid_at').gte('paid_at', since.slice(0, 10)),
        supabase.from('clients').select('id, source'),
        // wszystkie zapytania: zlecenie z tego okresu może należeć do starszego zapytania
        supabase.from('leads').select('id, type, source, job_id, created_at'),
        supabase.from('activity_log').select('kind, outcome, created_at').gte('created_at', since),
        getRegister(supabase),
    ])
    return {
        jobs: (jobs.data ?? []) as SalesJob[],
        payments: payments.data ?? [],
        finances: finances.data ?? [],
        clients: clients.data ?? [],
        leads: leads.data ?? [],
        activities: activities.data ?? [],
        register,
    }
}

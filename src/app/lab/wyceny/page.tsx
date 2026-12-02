import { redirect } from 'next/navigation'
import { Calculator } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/lab/ui/PageHeader'
import { QuoteStudio, type CostRow, type LeadOption, type RecentQuote } from './QuoteStudio'
import type { SavedQuote } from './actions'

export const dynamic = 'force-dynamic'

export default async function QuotesPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return redirect('/lab/login')

    const [{ data: costs, error: costsError }, { data: recent }, { data: leads }] = await Promise.all([
        supabase.from('quote_costs').select('key, label, unit, cost_grosze, note').order('key'),
        supabase.from('ai_generations').select('id, output, created_at').eq('input_data->>kind', 'wycena').order('created_at', { ascending: false }).limit(15),
        supabase.from('leads').select('id, name, type, details, created_at').neq('status', 'Utracony').order('created_at', { ascending: false }).limit(40),
    ])

    const costRows: CostRow[] = (costs ?? []).map((c) => ({
        key: c.key as string, label: c.label as string, unit: c.unit as string, costGrosze: (c.cost_grosze as number) ?? 0, note: (c.note as string) ?? '',
    }))

    const recentQuotes: RecentQuote[] = []
    for (const r of recent ?? []) {
        try {
            const q = JSON.parse(r.output as string) as SavedQuote & { result?: { klientGrosze: number } }
            if (Array.isArray(q.lines)) recentQuotes.push({ id: r.id as string, at: r.created_at as string, quote: q, klientGrosze: q.result?.klientGrosze ?? 0 })
        } catch { /* stary lub uszkodzony zapis: pomijamy */ }
    }

    const leadOptions: LeadOption[] = (leads ?? [])
        .filter((l) => typeof l.details === 'string' && (l.details as string).trim().length > 10)
        .map((l) => ({ id: l.id as string, name: (l.name as string) ?? '', type: (l.type as string) ?? '', details: l.details as string, at: l.created_at as string }))

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-6">
            <PageHeader
                icon={Calculator}
                eyebrow="Krok 1 z 7"
                title="Wyceny"
                subtitle="Złóż wycenę nietypowego zlecenia z cennika i godzin. Widzisz, ile zostaje na rękę, zanim wyślesz ofertę."
            />
            {costsError && (
                <p className="lab-card p-4 text-sm text-red-300">Brak tabeli kosztów zakupu. Uruchom migrację 018_wyceny.sql w Supabase. Do tego czasu koszty liczą się jako 0.</p>
            )}
            <QuoteStudio costs={costRows} recent={recentQuotes} leads={leadOptions} />
        </div>
    )
}

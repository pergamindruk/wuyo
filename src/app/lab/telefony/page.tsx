import { redirect } from 'next/navigation'
import { Phone } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/lab/ui/PageHeader'
import { CallQueue } from '@/components/lab/today/CallQueue'
import { WeekStatsCard } from '@/components/lab/today/WeekStatsCard'
import { EveningCard } from '@/components/lab/today/EveningCard'
import { getActivities, getQueue } from '@/lib/lab/today/queries'
import { warsawMidnightMs } from '@/lib/lab/today/format'

export const dynamic = 'force-dynamic'

/** Kolejka telefonów, wcześniej na ekranie „Dziś”. */
export default async function CallsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return redirect('/lab/login')

    const now = new Date()
    const midnight = warsawMidnightMs(now)
    const [queue, week] = await Promise.all([
        getQueue(supabase),
        getActivities(supabase, new Date(now.getTime() - 7 * 86_400_000).toISOString()),
    ])

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-6">
            <PageHeader icon={Phone} title="Kolejka telefonów" subtitle="Firmy do obdzwonienia. Po rozmowie wybierz wynik klawiszem 1–4." />
            <CallQueue initialItems={queue} />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
                <WeekStatsCard activities={week} />
                <EveningCard todayActivities={week.filter((a) => new Date(a.created_at).getTime() >= midnight)} />
            </div>
        </div>
    )
}

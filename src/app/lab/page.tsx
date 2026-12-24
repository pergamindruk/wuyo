import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { loadShopOrders } from '@/lib/lab/shop-orders'
import { waitsFor } from '@/lib/shop/order-model'
import { SearchPill } from '@/components/lab/fx/SearchPill'
import { TZ, warsawIsoDate, warsawParts } from '@/lib/lab/today/format'
import { getJobs, getMonthGoal, getNewLeads, getRenewalsDue, getSubscriptions, getUnpaid, pickOneThing } from '@/lib/lab/today/queries'
import { GoalBar } from '@/components/lab/today/GoalBar'
import { OneThingCard } from '@/components/lab/today/OneThingCard'
import { NewLeadsCard } from '@/components/lab/today/NewLeadsCard'
import { ActiveJobsCard } from '@/components/lab/today/ActiveJobsCard'
import { FollowUpsCard } from '@/components/lab/today/FollowUpsCard'
import { ShopOrdersCard } from '@/components/lab/today/ShopOrdersCard'
import { UnpaidCard } from '@/components/lab/today/UnpaidCard'

export const dynamic = 'force-dynamic'

/** Dziś: komu odpisać, co jest w robocie, kto nie zapłacił i ile brakuje do celu. */
export default async function TodayPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return redirect('/lab/login')

    const now = new Date()
    const [goal, leads, jobs, unpaid, renewals, subscriptions, shop] = await Promise.all([
        getMonthGoal(supabase),
        getNewLeads(supabase),
        getJobs(supabase),
        getUnpaid(supabase),
        getRenewalsDue(supabase),
        getSubscriptions(supabase),
        // Awaria sklepu nie może zasłonić całego ekranu.
        loadShopOrders().catch((error) => { console.error('Dziś: zamówienia ze sklepu nie wczytały się:', error); return [] }),
    ])
    const shopTodo = shop.filter((x) => waitsFor(x.order.stage) === 'ja').reverse()

    const { hour } = warsawParts(now)
    const greeting = hour < 5 ? 'Dobranoc' : hour < 12 ? 'Dzień dobry' : hour < 18 ? 'Cześć' : 'Dobry wieczór'

    return (
        <div className="lab-stagger mx-auto flex max-w-7xl flex-col gap-5 lg:gap-6">
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-sm text-zinc-400 sm:text-base">
                        {now.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ })}
                    </p>
                    <h1 className="mt-1 font-heading text-4xl font-bold leading-tight text-white sm:text-5xl">{greeting}, Mateusz</h1>
                </div>
                <SearchPill />
            </header>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-5 lg:gap-6">
                <div className="min-w-0 lg:order-2 lg:col-span-2"><OneThingCard thing={pickOneThing({ leads, jobs })} /></div>
                <div className="min-w-0 lg:col-span-3"><GoalBar goal={goal} /></div>
            </div>

            {shopTodo.length > 0 && <ShopOrdersCard items={shopTodo} />}

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-5 lg:gap-6">
                <div className="min-w-0 lg:order-2 lg:col-span-2"><NewLeadsCard leads={leads.items} total={leads.total} /></div>
                <div className="min-w-0 lg:col-span-3"><ActiveJobsCard jobs={jobs} today={warsawIsoDate()} /></div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
                <UnpaidCard items={unpaid} />
                <FollowUpsCard jobs={jobs} renewals={renewals} subscriptions={subscriptions} />
            </div>
        </div>
    )
}

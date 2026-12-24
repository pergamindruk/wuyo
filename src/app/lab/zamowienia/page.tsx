import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ShoppingBag, Shirt } from 'lucide-react'
import { OrderList } from '@/components/lab/shop/OrderList'
import { PageHeader, SectionTitle } from '@/components/lab/ui/PageHeader'
import { loadShopOrders } from '@/lib/lab/shop-orders'
import { purgeCrews } from '@/lib/shop/crew-store'
import { filesDue, garmentNeeds, waitsFor } from '@/lib/shop/order-model'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

const FILTERS = [['ja', 'Do zrobienia'], ['klient', 'Czeka na klienta'], ['nikt', 'Wysłane i zamknięte']] as const

export default async function ShopOrdersPage({ searchParams }: { searchParams: Promise<{ kto?: string }> }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return redirect('/lab/login')

    const { kto } = await searchParams
    const active = FILTERS.find(([id]) => id === kto)?.[0] ?? 'ja'
    const all = await loadShopOrders()
    await purgeCrews().catch((error) => console.error('Ekipa: sprzątanie starych list nie wyszło:', error))
    const shown = all.filter((x) => waitsFor(x.order.stage) === active)
    const needs = garmentNeeds(all.map((x) => x.order))
    const due = all.filter((x) => filesDue(x.order, new Date()))

    return (
        <div className="mx-auto flex max-w-5xl flex-col gap-6">
            <PageHeader icon={ShoppingBag} title="Zamówienia" subtitle="Podglądy, akceptacje, druk i wysyłka zamówień ze sklepu." />

            <nav aria-label="Filtr zamówień" className="flex flex-wrap gap-2">
                {FILTERS.map(([id, label]) => (
                    <Link key={id} href={`/lab/zamowienia?kto=${id}`} aria-current={id === active ? 'page' : undefined}
                        className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${id === active ? 'bg-yellow-400 text-zinc-950' : 'bg-white/[0.06] text-zinc-200 hover:bg-white/[0.1]'}`}>
                        {label} ({all.filter((x) => waitsFor(x.order.stage) === id).length})
                    </Link>
                ))}
            </nav>

            <section className="lab-card p-5 sm:p-6">
                {shown.length ? <OrderList items={active === 'ja' ? [...shown].reverse() : shown} /> : <p className="py-6 text-center text-sm text-zinc-400">Pusto.</p>}
            </section>

            {needs.length > 0 && (
                <section className="lab-card p-5 sm:p-6">
                    <SectionTitle icon={Shirt} title="Ubrania do zamówienia w hurtowni" />
                    <p className="-mt-2 mb-3 text-sm text-zinc-400">Z zamówień zaakceptowanych. Gdy przestawisz zamówienie na „W druku”, zniknie z listy.</p>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="text-xs text-zinc-400"><tr><th scope="col" className="py-2 pr-4">Ubranie</th><th scope="col" className="py-2 pr-4">Kolor</th><th scope="col" className="py-2 pr-4">Rozmiar</th><th scope="col" className="py-2 pr-4">Sztuk</th><th scope="col" className="py-2">Zamówienia</th></tr></thead>
                            <tbody>
                                {needs.map((n) => (
                                    <tr key={`${n.product}${n.color}${n.size}`} className="border-t border-white/[0.06] text-zinc-200">
                                        <td className="py-2 pr-4">{n.product}</td><td className="py-2 pr-4">{n.color}</td><td className="py-2 pr-4 font-bold text-white">{n.size}</td><td className="py-2 pr-4 font-bold text-yellow-400">{n.pieces}</td><td className="py-2 text-xs text-zinc-400">{n.orders.join(', ')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            {due.length > 0 && (
                <section className="lab-card p-5 sm:p-6">
                    <h2 className="font-bold text-white">Pliki do skasowania</h2>
                    <p className="mb-3 mt-1 text-sm text-zinc-400">Minęły 2 lata. Polityka prywatności obiecuje, że te pliki znikną.</p>
                    <OrderList items={due} />
                </section>
            )}
        </div>
    )
}

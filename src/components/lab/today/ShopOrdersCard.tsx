import Link from 'next/link'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import { OrderList } from '@/components/lab/shop/OrderList'
import { SectionTitle } from '@/components/lab/ui/PageHeader'
import type { LabOrder } from '@/lib/lab/shop-orders'

/** Zamówienia ze sklepu, w których ruch jest po stronie studia. Najstarsze pierwsze. */
export function ShopOrdersCard({ items }: { items: LabOrder[] }) {
    return (
        <section className="lab-card min-w-0 p-5 sm:p-6">
            <SectionTitle
                icon={ShoppingBag}
                title={`Sklep: do zrobienia ${items.length}`}
                action={<Link href="/lab/zamowienia" className="flex min-h-11 items-center gap-1 text-xs font-medium text-zinc-400 hover:text-yellow-400">Wszystkie <ArrowRight size={13} aria-hidden /></Link>}
            />
            <OrderList items={items.slice(0, 5)} />
        </section>
    )
}

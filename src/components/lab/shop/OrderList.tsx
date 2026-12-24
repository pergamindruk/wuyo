import Link from 'next/link'
import { STAGE_INFO, waitsFor } from '@/lib/shop/order-model'
import type { LabOrder } from '@/lib/lab/shop-orders'
import { formatGrosze } from '@/lib/print-order'

const PAYMENT_PL = { oplacone: 'opłacone', 'w-toku': 'wpłata w toku', brak: 'nieopłacone' } as const

export function StageBadge({ stage }: { stage: LabOrder['order']['stage'] }) {
    const mine = waitsFor(stage) === 'ja'
    return <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${mine ? 'bg-yellow-400 text-zinc-950' : 'bg-white/[0.08] text-zinc-200'}`}>{STAGE_INFO[stage].lab}</span>
}

export function OrderList({ items }: { items: LabOrder[] }) {
    return (
        <ul className="flex flex-col gap-2">
            {items.map(({ order: o, payment }) => (
                <li key={o.orderNo}>
                    <Link href={`/lab/zamowienia/${o.orderNo}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-white/[0.03] px-4 py-3 transition hover:bg-white/[0.06]">
                        <span className="min-w-0 flex-1 basis-52">
                            <span className="block truncate text-sm font-semibold text-white">{o.name}</span>
                            <span className="block truncate text-xs text-zinc-400">{o.orderNo} · {o.lines.map((l) => `${l.name}${l.quantity > 1 ? ` × ${l.quantity}` : ''}`).join(', ')}</span>
                        </span>
                        <span className="text-right">
                            <span className="block text-sm font-bold text-yellow-400">{formatGrosze(o.total)}</span>
                            <span className={`block text-xs ${payment === 'oplacone' ? 'text-emerald-300' : 'text-zinc-400'}`}>{PAYMENT_PL[payment]}</span>
                        </span>
                        <StageBadge stage={o.stage} />
                    </Link>
                </li>
            ))}
        </ul>
    )
}

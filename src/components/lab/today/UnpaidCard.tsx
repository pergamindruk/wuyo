import Link from 'next/link'
import { ArrowRight, CheckCheck, CreditCard } from 'lucide-react'
import { SectionTitle } from '@/components/lab/ui/PageHeader'
import { daysBetween, formatPLN } from '@/lib/lab/today/format'
import type { UnpaidItem } from '@/lib/lab/today/types'

const SHOWN = 6

/** Pieniądze, na które czekasz: nieopłacone linki Paynow i wystawione rachunki. */
export function UnpaidCard({ items }: { items: UnpaidItem[] }) {
    const sum = items.reduce((s, i) => s + i.amountGrosze, 0)
    return (
        <section className="lab-card flex min-w-0 flex-col p-5 sm:p-6">
            <SectionTitle
                icon={CreditCard}
                title={sum > 0 ? `Czekasz na ${formatPLN(sum)}` : 'Czekasz na wpłaty'}
                action={<Link href="/lab/platnosci" className="flex min-h-11 items-center gap-1 text-xs font-medium text-zinc-400 hover:text-yellow-400">Wyślij link <ArrowRight size={13} aria-hidden /></Link>}
            />
            {items.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-3 py-6">
                    <CheckCheck size={20} className="text-emerald-300" aria-hidden />
                    <p className="text-sm text-zinc-400">Wszystko opłacone.</p>
                </div>
            ) : (
                <ul className="flex flex-col gap-2">
                    {items.slice(0, SHOWN).map((i) => {
                        const days = daysBetween(i.since)
                        return (
                            <li key={i.id}>
                                <Link href={i.href} className="flex items-center gap-3 rounded-2xl bg-white/[0.03] px-4 py-3 transition hover:bg-white/[0.06]">
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate text-sm font-semibold text-white">{i.title}</span>
                                        <span className="block truncate text-xs text-zinc-400">{i.kind} · {days <= 0 ? 'od dziś' : `${days} dni`}</span>
                                    </span>
                                    <span className="shrink-0 text-sm font-bold text-yellow-400">{formatPLN(i.amountGrosze)}</span>
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            )}
        </section>
    )
}

// Klocki strony /lab/sprzedaz (komponenty serwerowe, bez JS w przeglądarce).
// Zasada wykresów: każdy pasek ma podpisany mianownik, a karta mówi, jaki okres i kogo liczy.
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { SectionTitle } from '@/components/lab/ui/PageHeader'
import { statCard } from '@/components/lab/stats/StatBlocks'

/** Karta sekcji z etykietą zakresu (okres + populacja albo „teraz”). */
export function Block({ icon, title, scope, now, children, foot, className = '' }: {
    icon: LucideIcon
    title: string
    scope: string
    now?: boolean
    children: ReactNode
    foot?: ReactNode
    className?: string
}) {
    return (
        <section className={`${statCard} ${className}`}>
            <SectionTitle
                icon={icon}
                title={title}
                action={
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${now ? 'bg-sky-400/10 text-sky-300' : 'bg-white/[0.06] text-zinc-300'}`}>
                        {scope}
                    </span>
                }
            />
            {children}
            {foot && <div className="mt-4 text-[11px] leading-relaxed text-zinc-500">{foot}</div>}
        </section>
    )
}

/**
 * Wiersz z paskiem. share = wartość / mianownik (0..1), mianownik opisany w stopce karty.
 * marker = pozycja kreski odniesienia (np. cel) na tej samej skali.
 */
export function BarRow({ label, sub, value, valueSub, share, marker, muted }: {
    label: string
    sub?: string
    value: string
    valueSub?: string
    share: number
    marker?: number
    muted?: boolean
}) {
    const w = Math.min(1, Math.max(0, share))
    return (
        <li className="relative overflow-hidden rounded-xl bg-white/[0.02] px-3 py-2 text-xs">
            {w > 0 && (
                <span
                    className={`lab-bar absolute inset-y-0 left-0 rounded-xl ${muted ? 'bg-white/[0.07]' : 'bg-gradient-to-r from-yellow-400/25 to-yellow-400/10'}`}
                    style={{ width: `${w * 100}%` }}
                />
            )}
            {marker !== undefined && (
                <span className="absolute inset-y-0 w-0.5 bg-white/50" style={{ left: `${Math.min(1, marker) * 100}%` }} aria-hidden />
            )}
            <span className="relative flex items-baseline justify-between gap-3">
                <span className="min-w-0">
                    <span className="block truncate text-zinc-200">{label}</span>
                    {sub && <span className="block truncate text-[11px] text-zinc-500">{sub}</span>}
                </span>
                <span className="shrink-0 text-right">
                    <span className="block font-semibold tabular-nums text-white">{value}</span>
                    {valueSub && <span className="block text-[11px] tabular-nums text-zinc-500">{valueSub}</span>}
                </span>
            </span>
        </li>
    )
}

/** Jeden pasek podzielony na części, które sumują się do całości (np. stan kontaktów). */
export function SplitBar({ parts, total }: { parts: { label: string; count: number; className: string }[]; total: number }) {
    if (total <= 0) return null
    return (
        <div>
            <div className="flex h-3 overflow-hidden rounded-full bg-white/[0.06]" role="img"
                aria-label={parts.map((p) => `${p.label}: ${p.count}`).join(', ')}>
                {parts.filter((p) => p.count > 0).map((p) => (
                    <span key={p.label} className={p.className} style={{ width: `${(p.count / total) * 100}%` }} />
                ))}
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-zinc-400">
                {parts.map((p) => (
                    <li key={p.label} className="flex items-center gap-1.5">
                        <span className={`h-2 w-2 rounded-full ${p.className}`} />
                        {p.label} <b className="tabular-nums text-white">{p.count}</b>
                    </li>
                ))}
            </ul>
        </div>
    )
}

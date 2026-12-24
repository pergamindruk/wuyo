import Link from 'next/link'
import { ArrowRight, Inbox, Mail } from 'lucide-react'
import { SectionTitle } from '@/components/lab/ui/PageHeader'
import { daysBetween } from '@/lib/lab/today/format'
import type { NewLead } from '@/lib/lab/today/types'

const SHOWN = 5

function ageLabel(iso: string): string {
    const days = daysBetween(iso)
    return days <= 0 ? 'ostatnie 24 h' : days === 1 ? '1 dzień temu' : `${days} dni temu`
}

/** Zapytania ze strony i czatu, na które jeszcze nie było odpowiedzi. */
export function NewLeadsCard({ leads, total }: { leads: NewLead[]; total: number }) {
    return (
        <section className="lab-card flex min-w-0 flex-col p-5 sm:p-6">
            <SectionTitle
                icon={Inbox}
                title={total > 0 ? `Nowe zapytania (${total})` : 'Nowe zapytania'}
                action={<Link href="/lab/crm" className="flex min-h-11 items-center gap-1 text-xs font-medium text-zinc-400 hover:text-yellow-400">Wszystkie <ArrowRight size={13} aria-hidden /></Link>}
            />
            {leads.length === 0 ? (
                <p className="py-6 text-center text-sm text-zinc-400">Na wszystko odpisane.</p>
            ) : (
                <ul className="flex flex-col gap-2">
                    {leads.slice(0, SHOWN).map((l) => (
                        <li key={l.id} className="flex items-center gap-3 rounded-2xl bg-white/[0.03] px-4 py-3">
                            <Link href="/lab/crm" className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-semibold text-white">{l.name || l.email || 'Bez nazwy'}</span>
                                <span className="block truncate text-xs text-zinc-400">{[l.type, ageLabel(l.created_at)].filter(Boolean).join(' · ')}</span>
                            </Link>
                            {l.email && (
                                <a href={`mailto:${l.email}`} aria-label={`Napisz mail: ${l.name || l.email}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-yellow-400 transition hover:bg-white/[0.12]">
                                    <Mail size={17} aria-hidden />
                                </a>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}

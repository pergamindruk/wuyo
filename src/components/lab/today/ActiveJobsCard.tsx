import Link from 'next/link'
import { ArrowRight, Kanban } from 'lucide-react'
import { SectionTitle } from '@/components/lab/ui/PageHeader'
import { JOB_STAGES } from '@/lib/lab/today/constants'
import { formatPLN } from '@/lib/lab/today/format'
import type { Job } from '@/lib/lab/today/types'

const SHOWN = 8

/** Zlecenia w toku: etap 1–7, następny krok i kwota. Najpierw te z najwcześniejszą datą kontaktu. */
export function ActiveJobsCard({ jobs, today }: { jobs: Job[]; today: string }) {
    const open = jobs
        .filter((j) => j.outcome === 'w_toku')
        .sort((a, b) => (a.next_contact_at ?? '9999').localeCompare(b.next_contact_at ?? '9999') || b.stage - a.stage)

    return (
        <section className="lab-card flex min-w-0 flex-col p-5 sm:p-6">
            <SectionTitle
                icon={Kanban}
                title={open.length > 0 ? `Zlecenia w toku (${open.length})` : 'Zlecenia w toku'}
                action={<Link href="/lab/lejek" className="flex min-h-11 items-center gap-1 text-xs font-medium text-zinc-400 hover:text-yellow-400">Tablica <ArrowRight size={13} aria-hidden /></Link>}
            />
            {open.length === 0 ? (
                <div className="flex flex-col items-center gap-3 py-6 text-center">
                    <p className="text-sm text-zinc-400">Nie masz otwartych zleceń.</p>
                    <Link href="/lab/lejek?nowe=1" className="bg-yellow-400 px-5 py-2.5 text-sm font-bold text-zinc-950">Dodaj zlecenie</Link>
                </div>
            ) : (
                <ul className="flex flex-col gap-2">
                    {open.slice(0, SHOWN).map((j) => {
                        const stage = JOB_STAGES.find((s) => s.stage === j.stage)
                        const overdue = !!j.next_contact_at && j.next_contact_at < today
                        return (
                            <li key={j.id}>
                                <Link href={`/lab/klienci/${j.client_id}`} className="block rounded-2xl bg-white/[0.03] px-4 py-3 transition hover:bg-white/[0.06]">
                                    <span className="flex items-baseline justify-between gap-3">
                                        <span className="truncate text-sm font-semibold text-white">{j.client_name}</span>
                                        <span className="shrink-0 text-sm font-bold text-yellow-400">{j.price_grosze > 0 ? formatPLN(j.price_grosze) : 'bez ceny'}</span>
                                    </span>
                                    <span className="mt-0.5 block truncate text-xs text-zinc-400">{j.next_step || j.title}</span>
                                    <span className="mt-2.5 flex items-center gap-3">
                                        <span className="flex flex-1 gap-1" role="img" aria-label={`Etap ${j.stage} z 7: ${stage?.label ?? ''}`}>
                                            {JOB_STAGES.map((s) => (
                                                <span key={s.stage} className={`h-1.5 flex-1 rounded-full ${s.stage <= j.stage ? 'bg-yellow-400' : 'bg-white/[0.08]'}`} />
                                            ))}
                                        </span>
                                        <span className="shrink-0 text-xs text-zinc-300" aria-hidden>{stage?.short}</span>
                                        {j.next_contact_at && (
                                            <span className={`shrink-0 text-xs ${overdue ? 'font-semibold text-red-300' : 'text-zinc-400'}`}>
                                                {j.next_contact_at === today ? 'dziś' : j.next_contact_at.split('-').slice(1).reverse().join('.')}
                                            </span>
                                        )}
                                    </span>
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            )}
            {open.length > SHOWN && <p className="mt-2 text-xs text-zinc-500">+ {open.length - SHOWN} więcej na tablicy</p>}
        </section>
    )
}

import Link from 'next/link'
import { redirect } from 'next/navigation'
import { CalendarCheck, Lightbulb, Search, Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { PageHeader } from '@/components/lab/ui/PageHeader'
import { warsawIsoDate } from '@/lib/lab/today/format'
import {
    POMYSLY_BUCKET, SUB_SCORES, SUB_SCORE_LABEL, formatDay, isIsoDate, parseLista, pickDays, sortPomysly,
    type ListaDnia, type Pomysl,
} from '@/lib/lab/pomysly'
import { PomyslActions } from './PomyslActions'

export const metadata = { title: 'Pomysły dnia | WUYO Lab' }

/** Dni z bucketu (najnowszy pierwszy). Brak bucketu albo błąd = pusta lista, bez wywracania strony. */
async function availableDays(): Promise<string[]> {
    try {
        const { data, error } = await createAdminClient().storage.from(POMYSLY_BUCKET)
            .list('', { limit: 100, sortBy: { column: 'name', order: 'desc' } })
        if (error || !data) return []
        return pickDays(data.map((f) => f.name))
    } catch (e) {
        console.error('pomysly list error:', e)
        return []
    }
}

async function loadDay(dzien: string): Promise<ListaDnia | null> {
    try {
        const { data, error } = await createAdminClient().storage.from(POMYSLY_BUCKET).download(`${dzien}/lista.json`)
        if (error || !data) return null
        return parseLista(JSON.parse(await data.text()) as unknown, dzien)
    } catch (e) {
        console.error('pomysly download error:', e)
        return null
    }
}

const chip = 'rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-zinc-300'
const fold = 'rounded-2xl border border-white/10 bg-white/[0.02] p-3 text-sm'
const foldSummary = 'cursor-pointer font-semibold text-zinc-200'

function IdeaCard({ p, rank, dzien, defaultDate }: { p: Pomysl; rank: number; dzien: string; defaultDate: string }) {
    const [cover, ...slides] = p.grafiki
    const rejected = p.status === 'odrzucony'
    return (
        <article className={`lab-card flex flex-col gap-4 p-4 sm:p-5 ${rejected ? 'opacity-70' : ''}`}>
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span className="lab-chip h-10 w-10 shrink-0 !rounded-full font-heading text-base font-bold">{rank}</span>
                    {p.ocena !== undefined && (
                        <span className="lab-pill px-3 py-1 text-sm font-bold text-yellow-300">{p.ocena}<span className="text-xs font-normal text-zinc-400"> / 100</span></span>
                    )}
                </div>
                {p.status === 'wybrany' && p.data_publikacji && (
                    <Link href="/lab/calendar" className="flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-400/20">
                        <CalendarCheck size={14} strokeWidth={1.8} /> W planie na {formatDay(p.data_publikacji)}
                    </Link>
                )}
            </div>

            {Object.keys(p.oceny).length > 0 && (
                <ul className="flex flex-wrap gap-1.5 text-[11px] text-zinc-400">
                    {SUB_SCORES.filter((k) => p.oceny[k] !== undefined).map((k) => (
                        <li key={k} className="rounded-full bg-white/[0.04] px-2 py-0.5">{SUB_SCORE_LABEL[k]} <b className="text-zinc-200">{p.oceny[k]}</b></li>
                    ))}
                </ul>
            )}

            {cover && (
                <div className="flex flex-col gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element -- grafiki z publicznego bucketu Supabase, domena spoza remotePatterns */}
                    <img src={cover} alt={`Okładka: ${p.temat}`} loading="lazy" className="aspect-[4/5] w-full rounded-2xl bg-zinc-900 object-cover" />
                    {slides.length > 0 && (
                        <div className="flex gap-2 overflow-x-auto pb-1">
                            {slides.map((src, i) => (
                                <a key={src} href={src} target="_blank" rel="noopener noreferrer" className="shrink-0">
                                    {/* eslint-disable-next-line @next/next/no-img-element -- miniatura slajdu z bucketu social */}
                                    <img src={src} alt={`Slajd ${i + 2}: ${p.temat}`} loading="lazy" className="aspect-[4/5] w-20 rounded-xl bg-zinc-900 object-cover" />
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            )}

            <div className="flex flex-col gap-2">
                <p className="text-xs text-zinc-500">{p.temat}</p>
                {p.hook && <h2 className="font-heading text-xl font-bold leading-snug text-white">{p.hook}</h2>}
                {!p.hook && <h2 className="font-heading text-xl font-bold leading-snug text-white">{p.temat}</h2>}
                <div className="flex flex-wrap gap-1.5">
                    {p.format && <span className={chip}>{p.format}</span>}
                    {p.filar && <span className={chip}>Filar: {p.filar}</span>}
                    {p.cel && <span className={chip}>Cel: {p.cel}</span>}
                    {p.emocja && <span className={chip}>Emocja: {p.emocja}</span>}
                </div>
            </div>

            {p.czemu_viral && (
                <div className="text-sm">
                    <p className="font-semibold text-yellow-300">Czemu może się roznieść</p>
                    <p className="mt-1 text-zinc-300">{p.czemu_viral}</p>
                </div>
            )}
            {(p.inspiracja || p.twist) && (
                <div className="grid gap-3 text-sm sm:grid-cols-2">
                    {p.inspiracja && (
                        <div><p className="font-semibold text-zinc-200">Inspiracja</p><p className="mt-1 text-zinc-400">{p.inspiracja}</p></div>
                    )}
                    {p.twist && (
                        <div><p className="font-semibold text-zinc-200">Co jest nasze</p><p className="mt-1 text-zinc-400">{p.twist}</p></div>
                    )}
                </div>
            )}

            <div className="flex flex-col gap-2">
                {p.facebook && (
                    <details className={fold}>
                        <summary className={foldSummary}>Tekst na Facebooka</summary>
                        <p className="mt-2 whitespace-pre-line text-zinc-300">{p.facebook}</p>
                    </details>
                )}
                {p.instagram && (
                    <details className={fold}>
                        <summary className={foldSummary}>Tekst na Instagrama</summary>
                        <p className="mt-2 whitespace-pre-line text-zinc-300">{p.instagram}</p>
                    </details>
                )}
                {p.scenariusz && (
                    <details className={fold}>
                        <summary className={foldSummary}>Scenariusz rolki</summary>
                        <p className="mt-2 whitespace-pre-line text-zinc-300">{p.scenariusz}</p>
                    </details>
                )}
            </div>

            <div className="mt-auto border-t border-white/5 pt-3">
                <PomyslActions dzien={dzien} id={p.id} status={p.status} defaultDate={p.data_publikacji ?? defaultDate} />
            </div>
        </article>
    )
}

export default async function IdeasPage({ searchParams }: { searchParams: Promise<{ dzien?: string }> }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return redirect('/lab/login')

    const days = await availableDays()
    const param = (await searchParams).dzien
    const dzien = isIsoDate(param) ? param : days[0]
    const lista = dzien ? await loadDay(dzien) : null
    const tomorrow = warsawIsoDate(1)

    const sorted = sortPomysly(lista?.pomysly ?? [])
    const active = sorted.filter((p) => p.status !== 'odrzucony')
    const rejected = sorted.filter((p) => p.status === 'odrzucony')
    const chosen = active.filter((p) => p.status === 'wybrany').length

    return (
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
            <PageHeader
                icon={Sparkles}
                title="Pomysły dnia"
                subtitle={dzien
                    ? `${formatDay(dzien, true)}${lista ? ` · ${active.length} na liście, ${chosen} w planie` : ''}`
                    : 'Gotowe posty od automatu, ułożone od najlepszego.'}
            />

            {days.length > 0 && (
                <nav aria-label="Dni" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                    {days.map((d) => (
                        <Link key={d} href={`/lab/pomysly?dzien=${d}`} aria-current={d === dzien ? 'page' : undefined}
                            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs ${d === dzien
                                ? 'border-yellow-400 bg-yellow-400 font-bold text-zinc-950'
                                : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-yellow-400/50 hover:text-white'}`}>
                            {formatDay(d)}
                        </Link>
                    ))}
                </nav>
            )}

            {!lista || !dzien ? (
                <div className="lab-card flex flex-col items-center gap-3 p-8 text-center">
                    <span className="lab-chip h-12 w-12"><Lightbulb size={22} strokeWidth={1.8} /></span>
                    <p className="font-semibold text-white">{dzien ? 'Na ten dzień nie ma jeszcze pomysłów.' : 'Tu jeszcze nic nie ma.'}</p>
                    <p className="max-w-md text-sm text-zinc-400">
                        Automat co noc przegląda sieć i układa dziesięć gotowych postów. Rano zobaczysz je tutaj.
                    </p>
                </div>
            ) : (
                <>
                    {lista.research.length > 0 && (
                        <details className="lab-card p-5 text-sm sm:p-6">
                            <summary className="flex cursor-pointer items-center gap-3 font-semibold text-yellow-300">
                                <span className="lab-chip h-9 w-9 shrink-0"><Search size={16} strokeWidth={1.8} /></span>
                                Co dziś przejrzał automat ({lista.research.length})
                            </summary>
                            <ul className="mt-4 space-y-2.5">
                                {lista.research.map((r, i) => (
                                    <li key={i} className="text-zinc-300">
                                        {r.co}
                                        {(r.zrodlo || r.data) && (
                                            <span className="block break-words text-xs text-zinc-500">{[r.zrodlo, r.data].filter(Boolean).join(' · ')}</span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </details>
                    )}

                    {active.length === 0 ? (
                        <p className="lab-card p-6 text-sm text-zinc-400">Wszystkie pomysły z tego dnia są odrzucone.</p>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                            {active.map((p, i) => (
                                <IdeaCard key={p.id} p={p} rank={i + 1} dzien={dzien} defaultDate={tomorrow} />
                            ))}
                        </div>
                    )}

                    {rejected.length > 0 && (
                        <details className="lab-card p-5 sm:p-6">
                            <summary className="cursor-pointer text-sm font-semibold text-zinc-300">Odrzucone ({rejected.length})</summary>
                            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {rejected.map((p) => (
                                    <IdeaCard key={p.id} p={p} rank={sorted.indexOf(p) + 1} dzien={dzien} defaultDate={tomorrow} />
                                ))}
                            </div>
                        </details>
                    )}
                </>
            )}
        </div>
    )
}

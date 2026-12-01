import Link from 'next/link'
import { redirect } from 'next/navigation'
import { AlertTriangle, Compass, Kanban, Route, TrendingUp, Wallet } from 'lucide-react'
import { PageHeader } from '@/components/lab/ui/PageHeader'
import { CountUp } from '@/components/lab/fx/CountUp'
import { createClient } from '@/lib/supabase/server'
import { getMonthGoal } from '@/lib/lab/today/queries'
import { formatPLN } from '@/lib/lab/today/format'
import { computeSalesStats, type SourceRow } from '@/lib/lab/sales/stats'
import { PERIODS, loadSalesInput, parsePeriod } from '@/lib/lab/sales/load'
import { BarRow, Block, SplitBar } from './Blocks'
import { SalesTips } from './SalesTips'

export const dynamic = 'force-dynamic'

const PERIOD_LABEL: Record<(typeof PERIODS)[number], string> = { 1: 'Ten miesiąc', 3: '3 miesiące', 12: '12 miesięcy' }
const share = (n: number, of: number) => (of > 0 ? n / of : 0)
const pct = (n: number, of: number) => (of > 0 ? `${Math.round((n / of) * 100)}%` : '–')
const word = (n: number) => (n === 1 ? 'kontakt' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'kontakty' : 'kontaktów')

export default async function SalesPage({ searchParams }: { searchParams: Promise<{ okres?: string }> }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return redirect('/lab/login')

    const period = parsePeriod((await searchParams).okres)
    const [input, goal] = await Promise.all([loadSalesInput(supabase, period), getMonthGoal(supabase)])
    const s = computeSalesStats(input, period)

    const scope = `${s.range.label} · ${s.contacts} ${word(s.contacts)}`
    const groups: { title: string; rows: SourceRow[] }[] = [
        { title: 'Przyszli sami (strona, czat)', rows: s.sources.filter((x) => x.kind === 'strona') },
        { title: 'Z Twojej inicjatywy i spoza strony', rows: s.sources.filter((x) => x.kind === 'poza') },
    ].filter((g) => g.rows.length > 0)

    const decided = s.outcome.wygrane + s.outcome.przegrane
    // Jedna skala dla wszystkich miesięcy: większe z (cel, najlepszy miesiąc). Kreska = cel.
    const moneyMax = Math.max(goal.goalGrosze, ...s.income.months.map((m) => m.grosze), 1)
    const openCount = s.open.reduce((n, x) => n + x.count, 0)

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-6">
            <PageHeader
                icon={TrendingUp}
                eyebrow="Sprzedaż"
                title={PERIOD_LABEL[period]}
                subtitle={<>Okres {s.range.label}. Wszystkie bloki liczą te same osoby: nowe kontakty z tego okresu. Wyjątek to blok oznaczony „teraz”.</>}
                actions={
                    <nav className="lab-pill flex gap-1 p-1" aria-label="Okres">
                        {PERIODS.map((p) => (
                            <Link
                                key={p}
                                href={`/lab/sprzedaz?okres=${p}`}
                                className={`rounded-full px-4 py-1.5 text-sm transition-colors ${p === period ? 'bg-yellow-400 font-semibold text-zinc-950' : 'text-zinc-400 hover:text-white'}`}
                            >
                                {PERIOD_LABEL[p]}
                            </Link>
                        ))}
                    </nav>
                }
            />

            {s.malaProba && s.contacts > 0 && (
                <p className="flex items-start gap-3 rounded-2xl bg-yellow-400/[0.07] px-4 py-3 text-sm text-zinc-300 ring-1 ring-yellow-400/25">
                    <AlertTriangle size={18} strokeWidth={1.8} className="mt-0.5 shrink-0 text-yellow-400" />
                    Mało danych: {decided} rozstrzygniętych kontaktów (wygrane albo przegrane). Procenty zaczną coś mówić przy około 10. Patrz na liczby, nie na procenty.
                </p>
            )}

            {/* 1. Skąd przychodzą zapytania: najważniejsze pytanie właściciela. */}
            <Block
                icon={Compass}
                title="Skąd przychodzą zapytania"
                scope={scope}
                foot={<>
                    Pasek i procent = udział we wszystkich {s.contacts} nowych kontaktach z okresu. Źródło zapytania ze strony to miejsce, z którego ta osoba weszła
                    na stronę w dniu wysłania (wyszukiwarka, Facebook, wpisany adres, link z kampanii). „Oferta” i „wygrane” liczą te same osoby dalej w lejku.
                    {s.calls.telefony > 0 && <> Telefony w tym okresie: {s.calls.telefony}, odebrane {s.calls.odebrane}.</>}
                </>}
            >
                {s.contacts === 0 ? <p className="text-xs text-zinc-500">Brak nowych kontaktów w tym okresie.</p> : (
                    <div className="grid gap-5 lg:grid-cols-2">
                        {groups.map((g) => {
                            const n = g.rows.reduce((sum, r) => sum + r.contacts, 0)
                            return (
                                <div key={g.title}>
                                    <p className="mb-2 flex justify-between text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                                        <span>{g.title}</span><span className="tabular-nums">{n} · {pct(n, s.contacts)}</span>
                                    </p>
                                    <ul className="flex flex-col gap-1.5">
                                        {g.rows.map((r) => (
                                            <BarRow
                                                key={`${r.kind}|${r.source}`}
                                                label={r.source}
                                                sub={r.channels.map((c) => `${c.channel} ${c.count}`).join(' · ')}
                                                value={`${r.contacts} · ${pct(r.contacts, s.contacts)}`}
                                                valueSub={`oferta ${r.offers} · wygrane ${r.won}`}
                                                share={share(r.contacts, s.contacts)}
                                                muted={r.kind === 'poza'}
                                            />
                                        ))}
                                    </ul>
                                </div>
                            )
                        })}
                    </div>
                )}
            </Block>

            <div className="grid gap-4 lg:grid-cols-2">
                {/* 2. Lejek tych samych kontaktów. Każdy krok jest podzbiorem poprzedniego. */}
                <Block
                    icon={Route}
                    title="Od kontaktu do zgody"
                    scope={scope}
                    foot={<>Te same osoby co wyżej. Pasek = udział w {s.contacts} nowych kontaktach, więc każdy krok jest krótszy albo równy poprzedniemu.
                        Zgoda = klient przyjął ofertę albo zlecenie doszło do umowy lub dalej.</>}
                >
                    {s.contacts === 0 ? <p className="text-xs text-zinc-500">Brak nowych kontaktów w tym okresie.</p> : (
                        <>
                            <ul className="flex flex-col gap-1.5">
                                {s.funnel.map((f) => (
                                    <BarRow key={f.key} label={f.label} value={`${f.count} · ${pct(f.count, s.contacts)}`} share={share(f.count, s.contacts)} />
                                ))}
                            </ul>
                            <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Gdzie są dziś te {s.contacts} {word(s.contacts)}</p>
                            <SplitBar
                                total={s.contacts}
                                parts={[
                                    { label: 'wygrane', count: s.outcome.wygrane, className: 'bg-yellow-400' },
                                    { label: 'w toku', count: s.outcome.w_toku, className: 'bg-yellow-400/40' },
                                    { label: 'nie wpisane do lejka', count: s.outcome.bez_zlecenia, className: 'bg-white/20' },
                                    { label: 'przegrane', count: s.outcome.przegrane, className: 'bg-red-400/60' },
                                ]}
                            />
                            <p className="mt-3 text-xs text-zinc-400">
                                Skuteczność {decided ? <b className="text-white">{pct(s.outcome.wygrane, decided)}</b> : '–'} ({s.outcome.wygrane} wygranych z {decided} rozstrzygniętych)
                                {s.wonValueGrosze > 0 && <> · wartość wygranych <b className="text-white">{formatPLN(s.wonValueGrosze)}</b> netto</>}
                            </p>
                            {s.lostReasons.length > 0 && (
                                <>
                                    <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Dlaczego przegrane ({s.outcome.przegrane})</p>
                                    <ul className="flex flex-col gap-1.5">
                                        {s.lostReasons.map((r) => (
                                            <BarRow key={r.reason} label={r.reason} value={String(r.count)} share={share(r.count, s.outcome.przegrane)} muted />
                                        ))}
                                    </ul>
                                </>
                            )}
                        </>
                    )}
                </Block>

                {/* 3. Pieniądze: po dacie wpłaty, ta sama reguła co cel miesiąca na ekranie Dziś. */}
                <Block
                    icon={Wallet}
                    title="Wpływy a cel"
                    scope={s.range.label}
                    foot={<>Wpłaty z lejka i ewidencji przychodów, liczone po dacie wpłaty (także za klientów sprzed okresu). Wszystkie miesiące na jednej skali,
                        biała kreska = cel {formatPLN(goal.goalGrosze)} na miesiąc.</>}
                >
                    <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <p className="font-heading text-4xl font-bold leading-none text-white"><CountUp value={s.income.totalGrosze} format="pln" /></p>
                        <p className="text-sm text-zinc-400">
                            {period === 1 ? `z ${formatPLN(goal.goalGrosze)} celu` : `w ${period} miesiącach · cel ${formatPLN(goal.goalGrosze * period)}`}
                        </p>
                    </div>
                    <ul className="flex flex-col gap-1.5">
                        {s.income.months.map((m) => (
                            <BarRow
                                key={m.key}
                                label={m.label}
                                sub={m.current ? `miesiąc trwa, zostało ${goal.daysLeft} dni` : undefined}
                                value={formatPLN(m.grosze)}
                                valueSub={pct(m.grosze, goal.goalGrosze) + ' celu'}
                                share={share(m.grosze, moneyMax)}
                                marker={share(goal.goalGrosze, moneyMax)}
                            />
                        ))}
                    </ul>
                </Block>
            </div>

            {/* 4. Stan na dziś, niezależny od okresu. */}
            <Block
                icon={Kanban}
                title="Otwarte zlecenia"
                scope="teraz, bez względu na okres"
                now
                foot={<>Pasek = udział w {openCount} otwartych zleceniach. Kwota = cena minus zaliczka. Etap 1 bez kwoty, bo oferty jeszcze nie ma.
                    Razem do zapłaty w etapach 2–6: <b className="text-zinc-300">{formatPLN(s.openValueGrosze)}</b> (to samo co „W lejku” na ekranie Dziś).
                    {' '}<Link href="/lab/lejek" className="text-yellow-400 hover:underline">Otwórz lejek</Link></>}
            >
                {openCount === 0 ? <p className="text-xs text-zinc-500">Brak otwartych zleceń.</p> : (
                    <ul className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                        {s.open.map((x) => (
                            <BarRow
                                key={x.stage}
                                label={`${x.stage}. ${x.label}`}
                                value={String(x.count)}
                                valueSub={x.stage >= 2 ? formatPLN(x.valueGrosze) : 'bez kwoty'}
                                share={share(x.count, openCount)}
                            />
                        ))}
                    </ul>
                )}
            </Block>

            <SalesTips period={period} />
        </div>
    )
}

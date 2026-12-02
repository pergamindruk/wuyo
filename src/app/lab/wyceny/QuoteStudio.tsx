'use client'

// "use client": edycja pozycji na żywo, przeliczanie „na rękę” przy każdej zmianie, PDF i kopiowanie maila.
import { useMemo, useState, useTransition } from 'react'
import { toast } from 'sonner'
import {
    AlertTriangle, Calculator, ClipboardList, Copy, Download, History, Info, Mail, Plus, Save, Search, Sparkles, Trash2, Wallet,
} from 'lucide-react'
import { SectionTitle } from '@/components/lab/ui/PageHeader'
import { OfferDocument } from '@/components/lab/OfferDocument'
import type { OfferData } from '@/lib/lab/offer'
import { formatPln } from '@/lib/lab/receipt'
import { CATALOG, KAT_LABEL, STAWKA_H_GROSZE, type CatalogItem } from '@/lib/lab/wycena/catalog'
import { calcQuote, DEFAULT_OPTIONS, lineTotal, quoteWarnings, type CostMap, type QuoteLine, type QuoteOptions } from '@/lib/lab/wycena/calc'
import { PROG_NA_REKE_H } from '@/lib/lab/wycena/settings'
import { draftEmail, draftFromBrief, saveQuote, type SavedQuote } from './actions'
import { CostsEditor } from './CostsEditor'
import { FilmPlanner } from './FilmPlanner'
import { DEFAULT_FILM, filmCost, layoutFilm, type FilmSettings, type PrintSpec } from '@/lib/lab/wycena/film'

export type CostRow = { key: string; label: string; unit: string; costGrosze: number; note: string }
export type LeadOption = { id: string; name: string; type: string; details: string; at: string }
export type RecentQuote = { id: string; at: string; quote: SavedQuote; klientGrosze: number }

const field = 'lab-input w-full px-3 py-2 text-sm text-white placeholder:text-zinc-600'
const cell = 'lab-input w-full px-2 py-1.5 text-sm text-white tabular-nums'
const label = 'text-xs font-medium text-zinc-400'
const uid = () => Math.random().toString(36).slice(2, 10)
const toNum = (s: string) => Number(s.replace(',', '.').replace(/\s/g, '')) || 0
const todayPl = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' })

function fromCatalog(c: CatalogItem): QuoteLine {
    return { uid: uid(), catalogId: c.id, kat: c.kat, nazwa: c.nazwa, jednostka: c.jednostka, ilosc: 1, cenaGrosze: c.cenaGrosze, godziny: c.godziny, koszt: c.koszt, kosztWlasnyGrosze: 0 }
}

function customLine(): QuoteLine {
    return { uid: uid(), catalogId: null, kat: 'godziny', nazwa: '', jednostka: 'szt.', ilosc: 1, cenaGrosze: 2 * STAWKA_H_GROSZE, godziny: 2, kosztWlasnyGrosze: 0 }
}

async function savePdf(filename: string) {
    const html2pdf = (await import('html2pdf.js')).default
    const el = document.getElementById('quote-offer-document')
    if (!el) return
    html2pdf().set({ margin: 0, filename, image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2, windowWidth: 794, useCORS: true }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).from(el).save()
}

export function QuoteStudio({ costs, recent, leads }: { costs: CostRow[]; recent: RecentQuote[]; leads: LeadOption[] }) {
    const costMap: CostMap = useMemo(() => Object.fromEntries(costs.map((c) => [c.key, c.costGrosze])), [costs])
    const costLabel = useMemo(() => Object.fromEntries(costs.map((c) => [c.key, c.label])), [costs])

    const [brief, setBrief] = useState('')
    const [leadId, setLeadId] = useState<string | null>(null)
    const [clientName, setClientName] = useState('')
    const [clientCompany, setClientCompany] = useState('')
    const [title, setTitle] = useState('')
    const [intro, setIntro] = useState('')
    const [cta, setCta] = useState('Jeśli wszystko pasuje, odpisz na tego maila albo zadzwoń. Wyślę umowę i dane do zaliczki 50%, potem startujemy.')
    const [lines, setLines] = useState<QuoteLine[]>([])
    const [opts, setOpts] = useState<QuoteOptions>(DEFAULT_OPTIONS)
    const [pytania, setPytania] = useState<string[]>([])
    const [zalozenia, setZalozenia] = useState<string[]>([])
    const [mail, setMail] = useState('')
    const [query, setQuery] = useState('')
    const [prints, setPrints] = useState<PrintSpec[]>([])
    const [film, setFilm] = useState<FilmSettings>(DEFAULT_FILM)
    const [pending, start] = useTransition()
    const [offerNo] = useState(() => { const d = todayPl(); return `${d.slice(2, 4)}${d.slice(5, 7)}/W${uid().slice(0, 3).toUpperCase()}` })

    const layout = useMemo(() => layoutFilm(prints, film), [prints, film])
    const fCost = useMemo(() => filmCost(layout.dlugoscCm, film, costMap), [layout.dlugoscCm, film, costMap])
    const dtfQty = useMemo(() => lines.filter((l) => l.kat === 'dtf').reduce((n, l) => n + l.ilosc, 0), [lines])
    const result = useMemo(() => calcQuote(lines, costMap, opts, fCost.kosztGrosze), [lines, costMap, opts, fCost.kosztGrosze])
    const warnings = useMemo(() => quoteWarnings(lines, result).map((w) => ({
        ...w, text: w.text.replace(/Brak kosztu zakupu: ([^.]+)\./, (_, keys: string) => `Brak kosztu zakupu: ${keys.split(', ').map((k) => costLabel[k] ?? k).join(', ')}.`),
    })), [lines, result, costLabel])

    const matches = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return []
        return CATALOG.filter((c) => `${c.nazwa} ${KAT_LABEL[c.kat]} ${c.id}`.toLowerCase().includes(q)).slice(0, 8)
    }, [query])

    const update = (id: string, patch: Partial<QuoteLine>) => setLines((ls) => ls.map((l) => {
        if (l.uid !== id) return l
        const next = { ...l, ...patch }
        // Pozycja własna: zmiana godzin przelicza cenę (godziny × stawka), dopóki nie wpiszesz ceny ręcznie.
        if (!l.catalogId && patch.godziny !== undefined && patch.cenaGrosze === undefined) next.cenaGrosze = Math.round(next.godziny * STAWKA_H_GROSZE)
        return next
    }))
    const remove = (id: string) => setLines((ls) => ls.filter((l) => l.uid !== id))

    const pickLead = (id: string) => {
        const l = leads.find((x) => x.id === id)
        setLeadId(l ? l.id : null)
        if (l) { setBrief(l.details); setClientName(l.name) }
    }

    const draft = () => start(async () => {
        const r = await draftFromBrief(brief)
        if (!r.ok) { toast.error(r.error); return }
        setLines(r.data.lines)
        setPytania(r.data.pytania)
        setZalozenia(r.data.zalozenia)
        if (r.data.title) setTitle(r.data.title)
        if (r.data.intro) setIntro(r.data.intro)
        if (r.data.cta) setCta(r.data.cta)
        toast.success(`AI dobrało ${r.data.lines.length} pozycji. Sprawdź ilości i godziny.`)
    })

    const writeMail = () => start(async () => {
        const r = await draftEmail({ clientName, title, lines: lines.map((l) => ({ nazwa: l.nazwa, ilosc: l.ilosc, jednostka: l.jednostka })), klientGrosze: result.klientGrosze, brief })
        if (!r.ok) { toast.error(r.error); return }
        setMail(r.data)
    })

    const save = () => start(async () => {
        const r = await saveQuote({ title, clientName, clientCompany, brief, leadId, lines, options: opts, intro, cta, prints, film })
        if (r.ok) toast.success(`Wycena zapisana: ${formatPln(r.data)}.`)
        else toast.error(r.error)
    })

    const load = (q: RecentQuote) => {
        const s = q.quote
        setTitle(s.title); setClientName(s.clientName); setClientCompany(s.clientCompany); setBrief(s.brief)
        setLeadId(s.leadId); setLines(s.lines); setOpts({ ...DEFAULT_OPTIONS, ...s.options }); setIntro(s.intro); setCta(s.cta)
        setPrints(s.prints ?? []); setFilm({ ...DEFAULT_FILM, ...s.film })
        setPytania([]); setZalozenia([]); setMail('')
        toast.success('Wycena wczytana.')
    }

    const offer: OfferData = {
        number: offerNo,
        date: todayPl(),
        validDays: 14,
        clientName,
        clientCompany,
        title: title || 'Wycena',
        intro,
        scope: lines.filter((l) => l.nazwa.trim()).map((l) => (l.ilosc === 1 ? l.nazwa : `${l.nazwa}: ${l.ilosc} ${l.jednostka}`)),
        priceGrosze: result.klientGrosze,
        priceNote: `Cena końcowa brutto, nic nie doliczam.${opts.ekspres ? ' Zawiera realizację ekspresową.' : ''} Płatność: 50% zaliczki na start, reszta po odbiorze.`,
        timeline: '',
        cta,
    }

    const hRate = result.naRekeHGrosze
    const lowRate = hRate !== null && hRate < PROG_NA_REKE_H * 100

    return (
        <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                <div className="flex min-w-0 flex-col gap-5">
                    {/* Brief */}
                    <section className="lab-card flex flex-col gap-3 p-5 sm:p-6">
                        <SectionTitle icon={ClipboardList} title="Brief" />
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <label className="flex flex-col gap-1.5"><span className={label}>Z zapytania (opcjonalnie)</span>
                                <select value={leadId ?? ''} onChange={(e) => pickLead(e.target.value)} className={field}>
                                    <option value="">wklejam ręcznie</option>
                                    {leads.map((l) => <option key={l.id} value={l.id}>{l.name || 'bez imienia'} · {l.type} · {new Date(l.at).toLocaleDateString('pl-PL')}</option>)}
                                </select>
                            </label>
                            <label className="flex flex-col gap-1.5"><span className={label}>Klient</span><input value={clientName} onChange={(e) => setClientName(e.target.value)} className={field} /></label>
                            <label className="flex flex-col gap-1.5"><span className={label}>Firma</span><input value={clientCompany} onChange={(e) => setClientCompany(e.target.value)} className={field} /></label>
                        </div>
                        <textarea rows={5} value={brief} onChange={(e) => setBrief(e.target.value)} className={`${field} resize-y`}
                            placeholder="Wklej brief albo notatkę z rozmowy. Np. piekarnia w Łańcucie, potrzebuje logo, strony wizytówki i 30 koszulek dla pracowników z logo na piersi." />
                        <button onClick={draft} disabled={pending || brief.trim().length < 10}
                            className="lab-shine flex items-center justify-center gap-2 rounded-full bg-white/[0.06] py-2.5 text-sm font-semibold text-white ring-1 ring-yellow-400/30 transition hover:ring-yellow-400/60 disabled:opacity-50">
                            <Sparkles size={16} strokeWidth={1.8} className="text-yellow-400" /> {pending ? 'Chwila…' : 'Szkic wyceny z briefu (AI)'}
                        </button>
                        {(pytania.length > 0 || zalozenia.length > 0) && (
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {pytania.length > 0 && (
                                    <div className="rounded-2xl bg-yellow-400/[0.06] p-4">
                                        <p className="mb-2 text-xs font-semibold text-yellow-300">Dopytaj klienta</p>
                                        <ul className="list-disc space-y-1 pl-4 text-sm text-zinc-300">{pytania.map((p) => <li key={p}>{p}</li>)}</ul>
                                    </div>
                                )}
                                {zalozenia.length > 0 && (
                                    <div className="rounded-2xl bg-white/[0.03] p-4">
                                        <p className="mb-2 text-xs font-semibold text-zinc-400">AI założyło</p>
                                        <ul className="list-disc space-y-1 pl-4 text-sm text-zinc-400">{zalozenia.map((p) => <li key={p}>{p}</li>)}</ul>
                                    </div>
                                )}
                            </div>
                        )}
                    </section>

                    {/* Pozycje */}
                    <section className="lab-card flex flex-col gap-3 p-5 sm:p-6">
                        <SectionTitle icon={Calculator} title="Pozycje" action={
                            <button onClick={() => setLines((ls) => [...ls, customLine()])} className="flex items-center gap-1.5 bg-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-200">
                                <Plus size={14} /> Pozycja własna
                            </button>
                        } />
                        <div className="relative">
                            <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Dodaj z cennika: logo, wizytówki, koszulka, strona…" className={`${field} pl-9`} />
                            {matches.length > 0 && (
                                <ul className="absolute z-20 mt-1 w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-2xl">
                                    {matches.map((c) => (
                                        <li key={c.id}>
                                            <button onClick={() => { setLines((ls) => [...ls, fromCatalog(c)]); setQuery('') }}
                                                className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm hover:bg-white/[0.06]">
                                                <span className="min-w-0 truncate text-zinc-200"><span className="text-zinc-500">{KAT_LABEL[c.kat]} · </span>{c.nazwa}</span>
                                                <span className="shrink-0 tabular-nums text-zinc-400">{c.od ? 'od ' : ''}{formatPln(c.cenaGrosze)} brutto / {c.jednostka}</span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {lines.length === 0 ? (
                            <p className="rounded-2xl bg-white/[0.03] px-4 py-8 text-center text-sm text-zinc-500">Brak pozycji. Zrób szkic z briefu albo dodaj z cennika.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[720px] text-sm">
                                    <thead>
                                        <tr className="text-left text-xs text-zinc-500">
                                            <th className="pb-2 font-medium">Pozycja</th>
                                            <th className="w-20 pb-2 font-medium">Ilość</th>
                                            <th className="w-24 pb-2 font-medium">Brutto / szt.</th>
                                            <th className="w-20 pb-2 font-medium">Godz. / szt.</th>
                                            <th className="w-24 pb-2 font-medium" title="Dodatkowy koszt zakupu na sztukę, brutto z faktury (np. drukarnia)">Koszt extra</th>
                                            <th className="w-24 pb-2 text-right font-medium">Razem brutto</th>
                                            <th className="w-8" />
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {lines.map((l) => (
                                            <tr key={l.uid} className="border-t border-white/5 align-top">
                                                <td className="py-2 pr-2">
                                                    <input value={l.nazwa} onChange={(e) => update(l.uid, { nazwa: e.target.value })} placeholder="Co robisz" className={cell} />
                                                    <p className="mt-1 text-[11px] text-zinc-500">
                                                        {l.catalogId ? `${KAT_LABEL[l.kat]} · cennik` : 'własna · godziny × stawka'}
                                                        {CATALOG.find((c) => c.id === l.catalogId)?.od ? ' · cena „od”, sprawdź zakres' : ''}
                                                    </p>
                                                </td>
                                                <td className="py-2 pr-2"><input inputMode="decimal" defaultValue={l.ilosc} onBlur={(e) => update(l.uid, { ilosc: Math.max(0, toNum(e.target.value)) })} className={cell} /></td>
                                                <td className="py-2 pr-2"><input key={`c${l.cenaGrosze}`} inputMode="decimal" defaultValue={l.cenaGrosze / 100} onBlur={(e) => update(l.uid, { cenaGrosze: Math.round(toNum(e.target.value) * 100) })} className={cell} /></td>
                                                <td className="py-2 pr-2"><input inputMode="decimal" defaultValue={l.godziny} onBlur={(e) => update(l.uid, { godziny: Math.max(0, toNum(e.target.value)) })} className={cell} /></td>
                                                <td className="py-2 pr-2"><input inputMode="decimal" defaultValue={l.kosztWlasnyGrosze / 100 || ''} placeholder="0" onBlur={(e) => update(l.uid, { kosztWlasnyGrosze: Math.round(Math.max(0, toNum(e.target.value)) * 100) })} className={cell} /></td>
                                                <td className="py-2 pt-3.5 text-right tabular-nums text-zinc-200">{formatPln(lineTotal(l))}</td>
                                                <td className="py-2 pl-1 pt-3"><button onClick={() => remove(l.uid)} aria-label="Usuń pozycję" className="text-zinc-500 hover:text-red-300"><Trash2 size={15} /></button></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/5 pt-3 text-sm text-zinc-300">
                            <label className="flex items-center gap-2"><input type="checkbox" checked={opts.ekspres} onChange={(e) => setOpts((o) => ({ ...o, ekspres: e.target.checked }))} /> Ekspres 24–48 h (+30%)</label>
                            <label className="flex items-center gap-2">Rabat na druk i odzież
                                <select value={opts.rabatDruk} onChange={(e) => setOpts((o) => ({ ...o, rabatDruk: Number(e.target.value) }))} className="lab-input px-2 py-1 text-sm text-white">
                                    {[0, 0.05, 0.1, 0.15, 0.2].map((v) => <option key={v} value={v}>{Math.round(v * 100)}%</option>)}
                                </select>
                            </label>
                            <span className="text-xs text-zinc-500">Na projekt rabatu nie dajesz.</span>
                        </div>
                    </section>

                    {(dtfQty > 0 || prints.length > 0) && (
                        <FilmPlanner prints={prints} setPrints={setPrints} settings={film} setSettings={setFilm} layout={layout} cost={fCost} dtfQty={dtfQty} />
                    )}
                </div>

                {/* Na rękę: tylko dla Ciebie, nie trafia do oferty */}
                <aside className="flex flex-col gap-4 xl:sticky xl:top-6 xl:self-start">
                    <section className="lab-card flex flex-col gap-3 p-5">
                        <SectionTitle icon={Wallet} title="Na rękę" />
                        <div>
                            <p className="text-xs text-zinc-500">Cena końcowa (brutto)</p>
                            <p className="text-3xl font-bold tabular-nums text-yellow-400">{formatPln(result.klientGrosze)}</p>
                        </div>
                        <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-sm">
                            {result.rabatGrosze > 0 && <><dt className="text-zinc-400">Rabat na druk</dt><dd className="text-right tabular-nums text-zinc-300">−{formatPln(result.rabatGrosze)}</dd></>}
                            {result.ekspresGrosze > 0 && <><dt className="text-zinc-400">Ekspres</dt><dd className="text-right tabular-nums text-zinc-300">+{formatPln(result.ekspresGrosze)}</dd></>}
                            <dt className="text-zinc-400">Materiały (z VAT){result.filmGrosze > 0 ? `, w tym folia ${formatPln(result.filmGrosze)}` : ''}</dt><dd className="text-right tabular-nums text-zinc-300">−{formatPln(result.materialyGrosze)}</dd>
                            <dt className="text-zinc-400">PIT 12%</dt><dd className="text-right tabular-nums text-zinc-300">−{formatPln(result.pitGrosze)}</dd>
                            <dt className="text-zinc-400">
                                <label className="flex items-center gap-1.5"><input type="checkbox" checked={opts.zdrowotna} onChange={(e) => setOpts((o) => ({ ...o, zdrowotna: e.target.checked }))} /> Zdrowotna 9%</label>
                            </dt><dd className="text-right tabular-nums text-zinc-300">−{formatPln(result.zdrowotnaGrosze)}</dd>
                            <dt className="border-t border-white/10 pt-1.5 font-semibold text-white">Zostaje</dt>
                            <dd className="border-t border-white/10 pt-1.5 text-right font-semibold tabular-nums text-white">{formatPln(result.naRekeGrosze)}</dd>
                            <dt className="text-zinc-400">Godziny pracy</dt><dd className="text-right tabular-nums text-zinc-300">{result.godziny.toLocaleString('pl-PL')} h</dd>
                            <dt className="text-zinc-400">Na rękę za godzinę</dt>
                            <dd className={`text-right font-semibold tabular-nums ${lowRate ? 'text-yellow-300' : 'text-emerald-300'}`}>{hRate === null ? '—' : `${formatPln(hRate)}`}</dd>
                        </dl>
                        <p className="text-[11px] leading-snug text-zinc-500">Skala 12%, zwolnienie z VAT. Bez ZUS społecznego i kwoty wolnej. Tego panelu nie ma w ofercie.</p>
                        {warnings.length > 0 && (
                            <ul className="flex flex-col gap-1.5">
                                {warnings.map((w) => (
                                    <li key={w.text} className={`flex gap-2 rounded-xl px-3 py-2 text-xs ${w.level === 'warn' ? 'bg-yellow-400/10 text-yellow-200' : 'bg-white/[0.04] text-zinc-400'}`}>
                                        {w.level === 'warn' ? <AlertTriangle size={14} className="mt-px shrink-0" /> : <Info size={14} className="mt-px shrink-0" />} {w.text}
                                    </li>
                                ))}
                            </ul>
                        )}
                        <div className="flex flex-wrap gap-2 pt-1">
                            <button onClick={save} disabled={pending || lines.length === 0} className="flex items-center gap-1.5 bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-zinc-200 disabled:opacity-50"><Save size={14} /> Zapisz</button>
                            <button onClick={writeMail} disabled={pending || lines.length === 0} className="flex items-center gap-1.5 bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-zinc-200 disabled:opacity-50"><Mail size={14} /> Mail (AI)</button>
                            <button onClick={() => savePdf(`Oferta_WUYO_${(clientCompany || clientName || 'klient').replace(/\s+/g, '_')}.pdf`)} disabled={lines.length === 0}
                                className="flex items-center gap-1.5 bg-yellow-400 px-3.5 py-2 text-xs font-bold text-zinc-950 disabled:opacity-50"><Download size={14} /> Oferta PDF</button>
                        </div>
                    </section>

                    {recent.length > 0 && (
                        <section className="lab-card flex flex-col gap-1.5 p-4">
                            <SectionTitle icon={History} title="Ostatnie wyceny" />
                            {recent.map((q) => (
                                <button key={q.id} onClick={() => load(q)} className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-white/[0.05]">
                                    <span className="min-w-0 truncate text-zinc-300">{q.quote.clientCompany || q.quote.clientName || q.quote.title || 'Bez nazwy'}</span>
                                    <span className="shrink-0 tabular-nums text-xs text-zinc-500">{formatPln(q.klientGrosze)} · {new Date(q.at).toLocaleDateString('pl-PL')}</span>
                                </button>
                            ))}
                        </section>
                    )}
                </aside>
            </div>

            {/* Oferta i mail */}
            {lines.length > 0 && (
                <section className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,420px)_1fr]">
                    <div className="lab-card flex flex-col gap-3 p-5 sm:p-6">
                        <SectionTitle icon={Mail} title="Tekst oferty i mail" />
                        <label className="flex flex-col gap-1.5"><span className={label}>Tytuł</span><input value={title} onChange={(e) => setTitle(e.target.value)} className={field} /></label>
                        <label className="flex flex-col gap-1.5"><span className={label}>Wstęp</span><textarea rows={3} value={intro} onChange={(e) => setIntro(e.target.value)} className={`${field} resize-y`} /></label>
                        <label className="flex flex-col gap-1.5"><span className={label}>CTA</span><textarea rows={2} value={cta} onChange={(e) => setCta(e.target.value)} className={`${field} resize-y`} /></label>
                        <label className="flex flex-col gap-1.5"><span className={label}>Mail do klienta</span>
                            <textarea rows={9} value={mail} onChange={(e) => setMail(e.target.value)} placeholder="Kliknij „Mail (AI)”" className={`${field} resize-y`} /></label>
                        <button onClick={() => { navigator.clipboard?.writeText(mail); toast.success('Mail skopiowany.') }} disabled={!mail}
                            className="flex items-center justify-center gap-1.5 bg-zinc-800 py-2.5 text-xs font-semibold text-zinc-200 disabled:opacity-50"><Copy size={14} /> Kopiuj mail</button>
                    </div>
                    <div className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-white shadow-2xl">
                        <div className="border-b border-zinc-200 px-5 py-3 text-xs font-semibold text-zinc-600">Podgląd oferty · tak zobaczy klient</div>
                        <OfferDocument data={offer} id="quote-offer-document" />
                    </div>
                </section>
            )}

            <CostsEditor costs={costs} />
        </div>
    )
}

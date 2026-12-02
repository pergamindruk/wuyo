'use client'

// "use client": lista nadruków edytowana na żywo i podgląd rozkładu na rolce (SVG).
import { Plus, Scissors, Trash2 } from 'lucide-react'
import { SectionTitle } from '@/components/lab/ui/PageHeader'
import { formatPln } from '@/lib/lab/receipt'
import type { FilmCost, FilmLayout, FilmSettings, PrintSpec } from '@/lib/lab/wycena/film'

const cell = 'lab-input w-full px-2 py-1.5 text-sm text-white tabular-nums'
const toNum = (s: string) => Number(s.replace(',', '.').replace(/\s/g, '')) || 0
const uid = () => Math.random().toString(36).slice(2, 10)

const PRESETS: { nazwa: string; w: number; h: number }[] = [
    { nazwa: 'Logo na piersi', w: 10, h: 10 },
    { nazwa: 'Przód A4', w: 21, h: 30 },
    { nazwa: 'Plecy A3', w: 28, h: 40 },
    { nazwa: 'Czapka', w: 10, h: 6 },
    { nazwa: 'Napis na rękawie', w: 8, h: 30 },
]

// Kolory kolejnych wzorów na podglądzie (żółty marki + spokojne odcienie).
const COLORS = ['#facc15', '#60a5fa', '#34d399', '#f472b6', '#a78bfa', '#fb923c', '#22d3ee']

export function FilmPlanner({ prints, setPrints, settings, setSettings, layout, cost, dtfQty }: {
    prints: PrintSpec[]
    setPrints: (fn: (p: PrintSpec[]) => PrintSpec[]) => void
    settings: FilmSettings
    setSettings: (fn: (s: FilmSettings) => FilmSettings) => void
    layout: FilmLayout
    cost: FilmCost
    /** Ile sztuk odzieży jest w wycenie: podpowiedź ilości nadruków. */
    dtfQty: number
}) {
    const add = (p?: { nazwa: string; w: number; h: number }) =>
        setPrints((ps) => [...ps, { uid: uid(), nazwa: p?.nazwa ?? '', w: p?.w ?? 10, h: p?.h ?? 10, ilosc: dtfQty || 1 }])
    const update = (id: string, patch: Partial<PrintSpec>) => setPrints((ps) => ps.map((p) => (p.uid === id ? { ...p, ...patch } : p)))
    const colorOf = new Map(prints.map((p, i) => [p.uid, COLORS[i % COLORS.length]]))

    const W = settings.szerokosc
    const L = Math.max(layout.dlugoscCm, 10)
    const px = 5 // px na cm w podglądzie

    return (
        <section className="lab-card flex flex-col gap-4 p-5 sm:p-6">
            <SectionTitle icon={Scissors} title="Folia DTF" action={
                <button onClick={() => add()} className="flex items-center gap-1.5 bg-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-200"><Plus size={14} /> Nadruk</button>
            } />
            <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                    <button key={p.nazwa} onClick={() => add(p)} className="rounded-full bg-white/[0.05] px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/[0.09]">
                        + {p.nazwa} <span className="text-zinc-500">{p.w}×{p.h}</span>
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_auto]">
                <div className="flex min-w-0 flex-col gap-3">
                    {prints.length === 0 ? (
                        <p className="rounded-2xl bg-white/[0.03] px-4 py-6 text-center text-sm text-zinc-500">
                            Dodaj nadruki z wymiarami. Policzę metry folii i pokażę rozkład na rolce {W} cm.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[460px] text-sm">
                                <thead>
                                    <tr className="text-left text-xs text-zinc-500">
                                        <th className="w-4 pb-2" />
                                        <th className="pb-2 font-medium">Nadruk</th>
                                        <th className="w-20 pb-2 font-medium">Szer. cm</th>
                                        <th className="w-20 pb-2 font-medium">Wys. cm</th>
                                        <th className="w-20 pb-2 font-medium">Sztuk</th>
                                        <th className="w-8" />
                                    </tr>
                                </thead>
                                <tbody>
                                    {prints.map((p) => (
                                        <tr key={p.uid} className="border-t border-white/5">
                                            <td className="py-2 pr-2"><span className="block h-3 w-3 rounded-sm" style={{ background: colorOf.get(p.uid) }} /></td>
                                            <td className="py-2 pr-2"><input value={p.nazwa} onChange={(e) => update(p.uid, { nazwa: e.target.value })} placeholder="np. logo przód" className={cell} /></td>
                                            <td className="py-2 pr-2"><input inputMode="decimal" defaultValue={p.w} onBlur={(e) => update(p.uid, { w: Math.max(0, toNum(e.target.value)) })} className={cell} /></td>
                                            <td className="py-2 pr-2"><input inputMode="decimal" defaultValue={p.h} onBlur={(e) => update(p.uid, { h: Math.max(0, toNum(e.target.value)) })} className={cell} /></td>
                                            <td className="py-2 pr-2"><input inputMode="numeric" defaultValue={p.ilosc} onBlur={(e) => update(p.uid, { ilosc: Math.max(0, Math.floor(toNum(e.target.value))) })} className={cell} /></td>
                                            <td className="py-2 pl-1"><button onClick={() => setPrints((ps) => ps.filter((x) => x.uid !== p.uid))} aria-label="Usuń nadruk" className="text-zinc-500 hover:text-red-300"><Trash2 size={15} /></button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-400">
                        <label className="flex items-center gap-1.5">Rolka
                            <input inputMode="decimal" defaultValue={settings.szerokosc} onBlur={(e) => setSettings((s) => ({ ...s, szerokosc: Math.max(10, toNum(e.target.value)) }))} className="lab-input w-14 px-2 py-1 text-white" /> cm</label>
                        <label className="flex items-center gap-1.5">Odstęp
                            <input inputMode="decimal" defaultValue={settings.odstep} onBlur={(e) => setSettings((s) => ({ ...s, odstep: Math.max(0, toNum(e.target.value)) }))} className="lab-input w-12 px-2 py-1 text-white" /> cm</label>
                        <label className="flex items-center gap-1.5">Margines
                            <input inputMode="decimal" defaultValue={settings.margines} onBlur={(e) => setSettings((s) => ({ ...s, margines: Math.max(0, toNum(e.target.value)) }))} className="lab-input w-12 px-2 py-1 text-white" /> cm</label>
                        <label className="flex items-center gap-1.5">Dostawca liczy
                            <select value={settings.rozliczenie} onChange={(e) => setSettings((s) => ({ ...s, rozliczenie: e.target.value as FilmSettings['rozliczenie'] }))} className="lab-input px-2 py-1 text-white">
                                <option value="metr">pełne metry</option>
                                <option value="10cm">co 10 cm</option>
                            </select>
                        </label>
                    </div>

                    {layout.sztuk > 0 && (
                        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div className="rounded-2xl bg-white/[0.03] p-3"><dt className="text-[11px] text-zinc-500">Nadruków</dt><dd className="text-lg font-semibold tabular-nums text-white">{layout.sztuk}</dd></div>
                            <div className="rounded-2xl bg-white/[0.03] p-3"><dt className="text-[11px] text-zinc-500">Zużycie</dt><dd className="text-lg font-semibold tabular-nums text-white">{(layout.dlugoscCm / 100).toLocaleString('pl-PL', { maximumFractionDigits: 2 })} m</dd></div>
                            <div className="rounded-2xl bg-white/[0.03] p-3"><dt className="text-[11px] text-zinc-500">Do zapłaty</dt><dd className="text-lg font-semibold tabular-nums text-white">{cost.metry.toLocaleString('pl-PL')} m × {formatPln(cost.cenaMNetto)}</dd></div>
                            <div className="rounded-2xl bg-yellow-400/[0.08] p-3"><dt className="text-[11px] text-zinc-500">Koszt folii z VAT</dt><dd className="text-lg font-semibold tabular-nums text-yellow-300">{formatPln(cost.kosztGrosze)}</dd></div>
                        </dl>
                    )}
                    {layout.sztuk > 0 && (
                        <p className="text-[11px] text-zinc-500">
                            Netto {formatPln(cost.nettoGrosze)}. Próg: {cost.metry >= 50 ? 'od 50 m' : cost.metry >= 6 ? 'od 6 m' : '1–5 m'}.
                            {cost.metry < 6 && cost.metry >= 4 ? ' Blisko progu 6 m: większe zamówienie wyjdzie taniej za metr.' : ''}
                            {' '}Na 1 nadruk: {formatPln(Math.round(cost.kosztGrosze / layout.sztuk))}.
                        </p>
                    )}
                    {layout.zaSzerokie.length > 0 && (
                        <p className="rounded-xl bg-yellow-400/10 px-3 py-2 text-xs text-yellow-200">Nie mieści się na rolce {W} cm: {layout.zaSzerokie.join(', ')}. Pomniejsz albo podziel wzór.</p>
                    )}
                </div>

                {layout.sztuk > 0 && (
                    <figure className="flex flex-col items-center gap-2">
                        <figcaption className="text-[11px] text-zinc-500">Rolka {W} cm · {(layout.dlugoscCm / 100).toLocaleString('pl-PL', { maximumFractionDigits: 2 })} m</figcaption>
                        <div className="max-h-[520px] overflow-y-auto rounded-xl border border-white/10 bg-zinc-950 p-2">
                            <svg width={W * px} height={L * px} viewBox={`0 0 ${W} ${L}`} role="img" aria-label="Rozkład nadruków na rolce folii">
                                <rect x={0} y={0} width={W} height={L} fill="#18181b" />
                                {Array.from({ length: Math.floor(L / 100) }, (_, i) => (i + 1) * 100).map((y) => (
                                    <g key={y}>
                                        <line x1={0} x2={W} y1={y} y2={y} stroke="#ef4444" strokeWidth={0.25} strokeDasharray="1 1" />
                                        <text x={W - 0.8} y={y - 0.8} fontSize={2.4} fill="#ef4444" textAnchor="end">{y / 100} m</text>
                                    </g>
                                ))}
                                {layout.placed.map((p, i) => (
                                    <g key={i}>
                                        <rect x={p.x} y={p.y} width={p.w} height={p.h} rx={0.4} fill={colorOf.get(p.uid) ?? '#facc15'} fillOpacity={0.85} />
                                        {p.w >= 6 && p.h >= 4 && (
                                            <text x={p.x + p.w / 2} y={p.y + p.h / 2} fontSize={Math.min(2.6, p.h / 3)} textAnchor="middle" dominantBaseline="middle" fill="#09090b">
                                                {p.w}×{p.h}{p.obrot ? ' ↻' : ''}
                                            </text>
                                        )}
                                    </g>
                                ))}
                            </svg>
                        </div>
                        <p className="text-[11px] text-zinc-500">↻ obrócony o 90°</p>
                    </figure>
                )}
            </div>
        </section>
    )
}

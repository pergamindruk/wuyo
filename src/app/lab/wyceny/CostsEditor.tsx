'use client'

// "use client": edycja kosztów zakupu w miejscu, zapis po wyjściu z pola.
import { useState, useTransition } from 'react'
import { toast } from 'sonner'
import { ChevronDown, Package } from 'lucide-react'
import { formatPln } from '@/lib/lab/receipt'
import { saveCost } from './actions'
import type { CostRow } from './QuoteStudio'

export function CostsEditor({ costs }: { costs: CostRow[] }) {
    const missing = costs.filter((c) => c.costGrosze === 0).length
    const [open, setOpen] = useState(missing > 0)
    const [pending, start] = useTransition()

    const save = (c: CostRow, raw: string) => {
        const grosze = Math.round((Number(raw.replace(',', '.').replace(/\s/g, '')) || 0) * 100)
        if (grosze === c.costGrosze) return
        start(async () => {
            const r = await saveCost(c.key, grosze)
            if (r.ok) toast.success(`${c.label}: ${formatPln(grosze)} netto`)
            else toast.error(r.error)
        })
    }

    return (
        <section className="lab-card p-5 sm:p-6">
            <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between gap-3 text-left">
                <span className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Package size={16} className="text-yellow-400" /> Koszty zakupu
                    {missing > 0 && <span className="rounded-full bg-yellow-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-yellow-300">{missing} do uzupełnienia</span>}
                </span>
                <ChevronDown size={16} className={`text-zinc-500 transition ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
                <div className="mt-4 flex flex-col gap-2">
                    <p className="text-xs text-zinc-500">Kwoty netto z faktury. Wycena liczy je × 1,23, bo przy zwolnieniu z VAT nie odliczasz VAT.</p>
                    {costs.length === 0 && <p className="text-sm text-zinc-400">Brak tabeli. Uruchom migrację 018_wyceny.sql.</p>}
                    {costs.map((c) => (
                        <div key={c.key} className="grid grid-cols-[1fr_110px] items-center gap-3 rounded-xl bg-white/[0.03] px-3 py-2 sm:grid-cols-[1fr_1fr_110px]">
                            <span className="text-sm text-zinc-200">{c.label} <span className="text-zinc-500">/ {c.unit}</span></span>
                            <span className="hidden text-xs text-zinc-500 sm:block">{c.note}</span>
                            <input inputMode="decimal" defaultValue={c.costGrosze ? (c.costGrosze / 100).toFixed(2).replace('.', ',') : ''} placeholder="0,00"
                                disabled={pending} onBlur={(e) => save(c, e.target.value)}
                                className="lab-input w-full px-2 py-1.5 text-right text-sm tabular-nums text-white" />
                        </div>
                    ))}
                </div>
            )}
        </section>
    )
}

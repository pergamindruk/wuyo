'use client'

// "use client": wybór daty i przyciski wywołują akcje serwera ze stanem oczekiwania i komunikatem.
import { useState, useTransition } from 'react'
import { CalendarPlus, RotateCcw, X } from 'lucide-react'
import { toast } from 'sonner'
import { choosePomysl, rejectPomysl, restorePomysl } from './actions'

export function PomyslActions({ dzien, id, status, defaultDate }: {
    dzien: string
    id: string
    status: 'nowy' | 'wybrany' | 'odrzucony'
    defaultDate: string
}) {
    const [date, setDate] = useState(defaultDate)
    const [pending, startTransition] = useTransition()

    const run = (action: () => Promise<{ ok: true; added?: number } | { ok: false; error: string }>, done: string) =>
        startTransition(async () => {
            const res = await action()
            if (res.ok) toast.success(done)
            else toast.error(res.error)
        })

    if (status === 'odrzucony') {
        return (
            <button type="button" disabled={pending} onClick={() => run(() => restorePomysl(dzien, id), 'Pomysł wrócił na listę.')}
                className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300 hover:border-yellow-400/50 hover:text-white disabled:opacity-50">
                <RotateCcw size={14} strokeWidth={1.8} /> Przywróć
            </button>
        )
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-xs text-zinc-400">
                <span className="sr-only sm:not-sr-only">Data</span>
                <input type="date" value={date} required onChange={(e) => setDate(e.target.value)}
                    className="rounded-xl px-3 py-2 text-sm" aria-label="Data publikacji" />
            </label>
            <button type="button" disabled={pending || !date}
                onClick={() => run(() => choosePomysl(dzien, id, date), status === 'wybrany' ? 'Dodane jeszcze raz do planu.' : 'Dodane do planu postów.')}
                className="flex items-center gap-1.5 rounded-full bg-yellow-400 px-4 py-2 text-sm font-bold text-zinc-950 disabled:opacity-50">
                <CalendarPlus size={15} strokeWidth={1.9} /> {pending ? 'Zapisuję…' : status === 'wybrany' ? 'Dodaj na inny dzień' : 'Do planu'}
            </button>
            {status === 'nowy' && (
                <button type="button" disabled={pending} onClick={() => run(() => rejectPomysl(dzien, id), 'Odrzucone. Jutro automat to uwzględni.')}
                    className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-zinc-300 hover:border-red-400/50 hover:text-white disabled:opacity-50">
                    <X size={14} strokeWidth={1.8} /> Odrzuć
                </button>
            )}
        </div>
    )
}

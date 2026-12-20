'use client'

// Klient: formularz, kopiowanie do schowka i odświeżanie statusu wymagają interakcji.
import { useState, useTransition } from 'react'
import { Copy, Mail, RefreshCw } from 'lucide-react'
import { createPaymentLink, emailPaymentLink, refreshPaymentStatus, type PaymentLink } from './actions'

const STATUS_PL: Record<string, string> = {
    NEW: 'Wysłany, czeka',
    PENDING: 'W trakcie',
    CONFIRMED: 'Opłacone',
    REJECTED: 'Odrzucone',
    ERROR: 'Błąd',
    EXPIRED: 'Wygasł',
    ABANDONED: 'Porzucone',
}

const zl = (g: number) => `${(g / 100).toFixed(2).replace('.', ',')} zł`

export function PaymentLinks({ initial }: { initial: PaymentLink[] }) {
    const [links, setLinks] = useState(initial)
    const [form, setForm] = useState({ title: '', amount: '', clientName: '', clientEmail: '' })
    const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
    const [pending, start] = useTransition()

    const submit = (e: React.FormEvent) => {
        e.preventDefault()
        start(async () => {
            const r = await createPaymentLink(form)
            if (!r.ok) return setMsg({ ok: false, text: r.error })
            setLinks((l) => [r.data, ...l])
            setForm({ title: '', amount: '', clientName: '', clientEmail: '' })
            setMsg({ ok: true, text: 'Link gotowy. Wyślij go mailem albo skopiuj.' })
        })
    }

    const act = (fn: () => Promise<void>) => start(fn)

    return (
        <div className="flex flex-col gap-6">
            <form onSubmit={submit} className="lab-card grid gap-3 p-5 md:grid-cols-2">
                <label className="flex flex-col gap-1 text-sm">Za co (numer zamówienia)
                    <input className="lab-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="WD-1220-K7QF, wizytówki 100 szt." required />
                </label>
                <label className="flex flex-col gap-1 text-sm">Kwota brutto
                    <input className="lab-input" inputMode="decimal" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="212,99" required />
                </label>
                <label className="flex flex-col gap-1 text-sm">Imię i nazwisko klienta
                    <input className="lab-input" value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} />
                </label>
                <label className="flex flex-col gap-1 text-sm">E-mail klienta
                    <input className="lab-input" type="email" value={form.clientEmail} onChange={(e) => setForm({ ...form, clientEmail: e.target.value })} required />
                </label>
                <div className="md:col-span-2 flex items-center gap-3">
                    <button className="lab-btn" disabled={pending}>{pending ? 'Tworzę…' : 'Utwórz link do płatności'}</button>
                    {msg && <p className={`text-sm ${msg.ok ? 'text-emerald-300' : 'text-red-300'}`} role="status">{msg.text}</p>}
                </div>
            </form>

            <ul className="flex flex-col gap-3">
                {links.map((l) => (
                    <li key={l.id} className="lab-card flex flex-wrap items-center justify-between gap-3 p-4">
                        <div className="min-w-0">
                            <p className="font-semibold">{l.title} · {zl(l.amountGrosze)}</p>
                            <p className="text-xs opacity-70">{l.clientName} {l.clientEmail} · {new Date(l.createdAt).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw' })}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className={`lab-chip ${l.status === 'CONFIRMED' ? 'text-emerald-300' : ''}`}>{STATUS_PL[l.status] ?? l.status}</span>
                            <button type="button" title="Kopiuj link" className="lab-chip" onClick={() => { navigator.clipboard.writeText(l.redirectUrl); setMsg({ ok: true, text: 'Skopiowano link.' }) }}><Copy size={14} /></button>
                            <button type="button" title="Wyślij link mailem" className="lab-chip" disabled={pending} onClick={() => act(async () => {
                                const r = await emailPaymentLink(l.id)
                                setMsg(r.ok ? { ok: true, text: `Wysłane do ${l.clientEmail}.` } : { ok: false, text: r.error })
                            })}><Mail size={14} /></button>
                            <button type="button" title="Sprawdź status" className="lab-chip" disabled={pending} onClick={() => act(async () => {
                                const r = await refreshPaymentStatus(l.id)
                                if (r.ok) setLinks((all) => all.map((x) => (x.id === l.id ? { ...x, status: r.data } : x)))
                                else setMsg({ ok: false, text: r.error })
                            })}><RefreshCw size={14} /></button>
                        </div>
                    </li>
                ))}
                {links.length === 0 && <li className="text-sm opacity-60">Jeszcze nie ma linków do płatności.</li>}
            </ul>
        </div>
    )
}

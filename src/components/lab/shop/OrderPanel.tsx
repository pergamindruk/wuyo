'use client'

// Klient: wgrywanie podglądu, zmiana etapu i zapis danych wymagają interakcji.
import { useRef, useState, useTransition } from 'react'
import { Copy, Send } from 'lucide-react'
import { deleteOrderFiles, prepareProof, remindPayment, saveDetails, sendProof, setPaid, setStage, type ActionResult } from '@/app/lab/zamowienia/actions'
import { putWithProgress } from '@/components/print/OrderFileUpload'
import { STAGES, STAGE_INFO, type Stage } from '@/lib/shop/order-model'
import type { PaymentState } from '@/lib/shop/orders'

interface Props {
    orderNo: string
    stage: Stage
    payment: PaymentState
    paidByHand: boolean
    term: string
    tracking: string
    ownerNote: string
    pickup: boolean
    clientUrl: string
    filesDeleted: boolean
}

const MAILED: Stage[] = ['wyslane', 'odbior', 'anulowane']
const ghost = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-white/[0.07] px-4 text-sm font-semibold text-zinc-100 hover:bg-white/[0.12] disabled:opacity-50'

/** Najczęstszy następny ruch, żeby nie szukać go na liście etapów. */
function nextStage(stage: Stage, pickup: boolean): Stage | null {
    if (stage === 'akceptacja') return 'druk'
    if (stage === 'druk') return pickup ? 'odbior' : 'wyslane'
    return stage === 'wyslane' || stage === 'odbior' ? 'zakonczone' : null
}

export function OrderPanel(p: Props) {
    const [msg, setMsg] = useState<ActionResult | null>(null)
    const [pending, start] = useTransition()
    const [message, setMessage] = useState('')
    const [d, setD] = useState({ term: p.term, tracking: p.tracking, ownerNote: p.ownerNote })
    const [picked, setPicked] = useState<Stage>(p.stage)
    const [notify, setNotify] = useState(true)
    const [confirm, setConfirm] = useState<'anuluj' | 'pliki' | null>(null)
    const file = useRef<HTMLInputElement>(null)
    const next = nextStage(p.stage, p.pickup)

    const run = (fn: () => Promise<ActionResult>) => start(async () => {
        setConfirm(null)
        try {
            setMsg(await fn())
        } catch {
            setMsg({ ok: false, text: 'Panel nie odpowiada. Odśwież stronę i zaloguj się ponownie.' })
        }
    })
    // Termin i numer paczki trafiają do maila, więc zapisujemy je przed zmianą etapu.
    const moveTo = (stage: Stage) => run(async () => {
        const saved = await saveDetails(p.orderNo, d)
        return saved.ok ? setStage(p.orderNo, stage, notify) : saved
    })
    const upload = () => run(async () => {
        const f = file.current?.files?.[0]
        if (!f) return { ok: false, text: 'Wybierz plik podglądu.' }
        const slot = await prepareProof(p.orderNo, { name: f.name, size: f.size, type: f.type })
        if ('error' in slot) return { ok: false, text: slot.error }
        await putWithProgress(slot.signedUrl, f, () => {})
        const sent = await sendProof(p.orderNo, { path: slot.path, name: f.name }, message, d.term)
        if (sent.ok) {
            setMessage('')
            setPicked('podglad')
            if (file.current) file.current.value = ''
        }
        return sent
    })

    return (
        <div className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-6">
            {msg && <p role={msg.ok ? 'status' : 'alert'} className={`lab-card p-4 text-sm font-semibold ${msg.ok ? 'text-emerald-300' : 'text-red-300'}`}>{msg.text}</p>}

            {['nowe', 'podglad', 'poprawki', 'akceptacja'].includes(p.stage) && (
                <section className="lab-card flex flex-col gap-3 p-5 sm:p-6">
                    <h2 className="font-bold text-white">{p.stage === 'nowe' ? 'Wyślij podgląd' : 'Wyślij nową wersję podglądu'}</h2>
                    <label className="flex flex-col gap-1 text-sm text-zinc-300">Plik PNG, JPG albo PDF
                        <input ref={file} type="file" accept=".png,.jpg,.jpeg,.pdf" className="lab-input w-full min-w-0 px-4 py-2.5 text-sm" />
                    </label>
                    <label className="flex flex-col gap-1 text-sm text-zinc-300">Termin (klient go zobaczy)
                        <input className="lab-input min-h-12 w-full min-w-0 px-4 text-sm" value={d.term} maxLength={120} onChange={(e) => setD({ ...d, term: e.target.value })} placeholder="np. do piątku 15 stycznia" />
                    </label>
                    <label className="flex flex-col gap-1 text-sm text-zinc-300">Wiadomość (nieobowiązkowa)
                        <textarea className="lab-input min-h-20 w-full px-4 py-3 text-sm" value={message} maxLength={2000} onChange={(e) => setMessage(e.target.value)} />
                    </label>
                    <button type="button" className="lab-btn inline-flex min-h-12 items-center justify-center gap-2 px-6 text-sm font-bold disabled:opacity-60" disabled={pending} onClick={upload}><Send size={16} aria-hidden /> {pending ? 'Wysyłam…' : 'Wyślij klientowi'}</button>
                </section>
            )}

            <section className="lab-card flex flex-col gap-3 p-5 sm:p-6">
                <h2 className="font-bold text-white">Etap: {STAGE_INFO[p.stage].lab}</h2>
                <label className="flex flex-col gap-1 text-sm text-zinc-300">Numer przesyłki
                    <input className="lab-input min-h-12 w-full min-w-0 px-4 text-sm" value={d.tracking} maxLength={60} onChange={(e) => setD({ ...d, tracking: e.target.value })} />
                </label>
                <label className="flex min-h-11 items-center gap-3 text-sm text-zinc-300">
                    <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} className="h-5 w-5 accent-yellow-400" /> Wyślij mail przy wysyłce, odbiorze i anulowaniu
                </label>
                {next === 'druk' && p.payment !== 'oplacone' && <p className="text-sm font-semibold text-yellow-400">Uwaga: to zamówienie nie jest jeszcze opłacone.</p>}
                {next && <button type="button" className="lab-btn inline-flex min-h-12 items-center justify-center gap-2 px-6 text-sm font-bold disabled:opacity-60" disabled={pending} onClick={() => moveTo(next)}>Przestaw na: {STAGE_INFO[next].lab}{notify && MAILED.includes(next) ? ' + mail' : ''}</button>}
                <div className="flex flex-wrap items-end gap-2">
                    <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm text-zinc-300">Inny etap
                        <select className="lab-input min-h-12 w-full min-w-0 px-4 text-sm" value={picked} onChange={(e) => { setPicked(e.target.value as Stage); setConfirm(null) }}>
                            {STAGES.filter((s) => s !== 'podglad' || p.stage === 'podglad').map((s) => <option key={s} value={s}>{STAGE_INFO[s].lab}</option>)}
                        </select>
                    </label>
                    <button type="button" className={ghost} disabled={pending || picked === p.stage} onClick={() => (picked === 'anulowane' && confirm !== 'anuluj' ? setConfirm('anuluj') : moveTo(picked))}>{confirm === 'anuluj' ? 'Na pewno anuluj' : 'Zmień'}</button>
                </div>
            </section>

            <section className="lab-card flex flex-col gap-3 p-5 sm:p-6">
                <h2 className="font-bold text-white">Płatność: {p.payment === 'oplacone' ? 'opłacone' : p.payment === 'w-toku' ? 'bank potwierdza' : 'nieopłacone'}</h2>
                <div className="flex flex-wrap gap-2">
                    {p.payment !== 'oplacone' && p.stage !== 'anulowane' && (
                        <>
                            <button type="button" className={ghost} disabled={pending} onClick={() => run(() => remindPayment(p.orderNo))}>Wyślij przypomnienie</button>
                            <button type="button" className={ghost} disabled={pending} onClick={() => run(() => setPaid(p.orderNo, true))}>Wpłynęło przelewem</button>
                        </>
                    )}
                    {p.paidByHand && <button type="button" className={ghost} disabled={pending} onClick={() => run(() => setPaid(p.orderNo, false))}>Cofnij ręczne oznaczenie</button>}
                </div>
            </section>

            <section className="lab-card flex flex-col gap-3 p-5 sm:p-6">
                <h2 className="font-bold text-white">Notatka tylko dla Ciebie</h2>
                <textarea aria-label="Notatka tylko dla Ciebie" className="lab-input min-h-24 w-full px-4 py-3 text-sm" value={d.ownerNote} maxLength={4000} onChange={(e) => setD({ ...d, ownerNote: e.target.value })} />
                <div className="flex flex-wrap gap-2">
                    <button type="button" className={ghost} disabled={pending} onClick={() => run(() => saveDetails(p.orderNo, d))}>Zapisz termin, paczkę i notatkę</button>
                    <button type="button" className={ghost} onClick={() => navigator.clipboard.writeText(p.clientUrl).then(() => setMsg({ ok: true, text: 'Link klienta skopiowany.' }), () => setMsg({ ok: false, text: p.clientUrl }))}><Copy size={15} aria-hidden /> Link klienta</button>
                </div>
                {!p.filesDeleted && (p.stage === 'zakonczone' || p.stage === 'anulowane') && (
                    <button type="button" className="min-h-11 w-fit text-sm text-red-300 underline" disabled={pending} onClick={() => (confirm === 'pliki' ? run(() => deleteOrderFiles(p.orderNo)) : setConfirm('pliki'))}>{confirm === 'pliki' ? 'Na pewno skasuj, tego nie cofniesz' : 'Skasuj pliki klienta'}</button>
                )}
            </section>
        </div>
    )
}

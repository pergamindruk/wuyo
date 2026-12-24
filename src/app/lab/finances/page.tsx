'use client'

// "use client": formularz, podgląd dokumentu, PDF i przełączanie statusu płatności działają w przeglądarce.
import { useEffect, useState } from 'react'
import { FileText, Save, Printer, Info, Download, Trash2, AlertTriangle, Check, Clock, History, ChevronDown, ChevronUp, Eye, X, Pencil, Receipt, FileSignature, Gauge, ClipboardList, Plus, Archive } from 'lucide-react'
import { PageHeader, SectionTitle } from '@/components/lab/ui/PageHeader'
import { createDocument, getEwidencja, deleteEwidencja, updatePaymentStatus, updateMarkdownContent } from './actions'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ReceiptDocument } from '@/components/lab/ReceiptDocument'
import { ClientDocuments } from './ClientDocuments'
import { FIRM_START, KIND_LABEL, SELLER, docLabel, formatDatePl, parseReceipt, type ReceiptData, type ReceiptKind } from '@/lib/lab/receipt'

/**
 * Limity firmy w roku, w groszach. 2026 liczony proporcjonalnie od startu 15.12.2026 (wyliczenie księgowej z 14.12.2026).
 * VAT: zwolnienie z art. 113 ust. 1 (240 000 zł rocznie). Kasa fiskalna: sprzedaż osobom prywatnym (20 000 zł rocznie),
 * bez sprzedaży w całości opłaconej przelewem (zwolnienie z rozporządzenia o kasach, poz. 37).
 */
const VAT_LIMIT: Record<number, number> = { 2026: 1_117_808 }
const KASA_LIMIT: Record<number, number> = { 2026: 93_151 }
const vatLimit = (year: number) => VAT_LIMIT[year] ?? 24_000_000
const kasaLimit = (year: number) => KASA_LIMIT[year] ?? 2_000_000
const zl = (grosze: number) => (grosze / 100).toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł'

/** Ewidencja do pliku dla księgowej (CSV ze średnikami, otwiera się w Excelu). */
function downloadCsv(rows: { lp: number; date: string; issueDate: string; number: string; clientInfo: string; description: string; amount: number; payment: string; runningTotal: number }[], filename: string) {
    const esc = (v: string) => `"${v.replace(/"/g, '""').replace(/\s*\n\s*/g, ', ')}"`
    const lines = [
        ['Lp.', 'Data sprzedaży', 'Data wystawienia', 'Numer dokumentu', 'Nabywca', 'Towar/usługa', 'Kwota zł', 'Narastająco zł', 'Zapłata'].join(';'),
        ...rows.map((r) => [r.lp, r.date, r.issueDate, esc(r.number), esc(r.clientInfo ?? ''), esc(r.description ?? ''), r.amount.toFixed(2).replace('.', ','), r.runningTotal.toFixed(2).replace('.', ','), r.payment].join(';')),
    ]
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
    URL.revokeObjectURL(a.href)
}

async function savePdf(elementId: string, filename: string) {
    const element = document.getElementById(elementId)
    if (!element) return alert('Nie widzę dokumentu na ekranie. Odśwież stronę i otwórz go z ewidencji.')
    try {
        const html2pdf = (await import('html2pdf.js')).default
        await html2pdf().set({
            margin: 12,
            filename,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, windowWidth: 794, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        }).from(element).save()
    } catch (e) {
        alert(`Nie udało się zapisać PDF: ${e instanceof Error ? e.message : String(e)}. Użyj „Drukuj” i wybierz „Zapisz jako PDF”.`)
    }
}

// Dzisiejsza data w Polsce (toISOString daje UTC, po północy byłby wczorajszy dzień).
const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Warsaw' })
const field = 'lab-input w-full px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 disabled:opacity-50'
const label = 'text-xs font-medium text-zinc-400'

export default function FinancesLab() {
    const [view, setView] = useState<'rachunki' | 'dokumenty'>('rachunki')
    // Link /lab/finances#dokumenty otwiera od razu zakładkę z umowami.
    useEffect(() => { if (window.location.hash === '#dokumenty') setView('dokumenty') }, [])
    const [kind, setKind] = useState<ReceiptKind>('dn')
    const [buyer, setBuyer] = useState('')
    const [description, setDescription] = useState('')
    const [unit, setUnit] = useState('usł.')
    const [qty, setQty] = useState('1')
    const [amount, setAmount] = useState('')
    const [advance, setAdvance] = useState('')
    const [payment, setPayment] = useState('przelew')
    const [dueDays, setDueDays] = useState('7')
    const [notes, setNotes] = useState('')
    const [personalized, setPersonalized] = useState(true)
    const [saleDate, setSaleDate] = useState(today())
    const [issueDate, setIssueDate] = useState(today())

    const [loading, setLoading] = useState(false)
    const [doc, setDoc] = useState<ReceiptData | null>(null)
    const [error, setError] = useState('')
    const [ewidencja, setEwidencja] = useState<any[]>([])

    const loadEwidencja = async () => setEwidencja(await getEwidencja())
    useEffect(() => { loadEwidencja() }, [])

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            const r = await createDocument({
                kind, buyer, description, unit, qty: Number(qty) || 1,
                totalZl: Number(amount.replace(',', '.')) || 0, advanceZl: Number(advance.replace(',', '.')) || 0,
                saleDate, issueDate, payment, dueDays: Number(dueDays) || 0, notes, personalized,
            })
            if (r.success) {
                setDoc(r.data)
                loadEwidencja()
            } else setError(r.error)
        } catch (e) {
            // Najczęściej: strona otwarta przed nowym wdrożeniem. Sprawdź ewidencję, zanim klikniesz drugi raz.
            setError(`Błąd zapisu: ${e instanceof Error ? e.message : String(e)}. Odśwież stronę (Ctrl+Shift+R) i sprawdź ewidencję, czy dokument już jest, zanim wystawisz go ponownie.`)
        } finally {
            setLoading(false)
        }
    }

    // ── Firma (od 15.12.2026) i archiwum działalności nierejestrowanej ──
    const current = ewidencja.filter((e: any) => !e.archived)
    const archive = ewidencja.filter((e: any) => e.archived)

    // Ewidencja sprzedaży w roku (wg daty sprzedaży), narastająco.
    const year = new Date(saleDate).getFullYear()
    const inYear = current
        .filter((e: any) => e.date && new Date(e.date).getFullYear() === year && e.amount > 0)
        .sort((a, b) => a.date.localeCompare(b.date) || String(a.createdAt).localeCompare(String(b.createdAt)))
    let running = 0
    const rows = inYear.map((e, i) => { running += e.amount; return { ...e, lp: i + 1, runningTotal: running } })
    const runningGr = Math.round(running * 100)
    // Faktury idą przez KSeF z mBanku i nie ma ich w tej bazie. Do limitu VAT wpisujesz ich sumę ręcznie (pamięta przeglądarka).
    const [invoicesZl, setInvoicesZl] = useState('')
    useEffect(() => { setInvoicesZl(localStorage.getItem(`wuyo-faktury-${year}`) ?? '') }, [year])
    const invoicesGr = Math.round((Number(invoicesZl.replace(/\s/g, '').replace(',', '.')) || 0) * 100)
    const vatGr = runningGr + invoicesGr
    const pct = Math.min(100, (vatGr / vatLimit(year)) * 100)
    const kasaGr = Math.round(inYear.filter((e: any) => e.payment && !e.payment.includes('przelew')).reduce((s, e) => s + e.amount, 0) * 100)
    const kasaPct = Math.min(100, (kasaGr / kasaLimit(year)) * 100)

    const handleDeleteEwidencja = async (id: string) => {
        if (confirm('Na pewno usunąć ten dokument z ewidencji?')) {
            await deleteEwidencja(id)
            loadEwidencja()
        }
    }
    const handlePaymentToggle = async (id: string, currentStatus: string) => {
        await updatePaymentStatus(id, currentStatus === 'Zaplacona' ? 'Wystawiona' : 'Zaplacona')
        loadEwidencja()
    }
    const getDisplayStatus = (item: any) => {
        if (item.paymentStatus === 'Zaplacona') return 'Zaplacona'
        const daysSince = Math.floor((Date.now() - new Date(item.date).getTime()) / 86_400_000)
        return daysSince > 14 ? 'Przeterminowana' : item.paymentStatus || 'Wystawiona'
    }
    const paymentStatusConfig: Record<string, { bg: string; text: string; border: string }> = {
        Wystawiona: { bg: 'bg-yellow-400/15', text: 'text-yellow-300', border: 'border-transparent' },
        Zaplacona: { bg: 'bg-emerald-400/15', text: 'text-emerald-300', border: 'border-transparent' },
        Przeterminowana: { bg: 'bg-red-400/15', text: 'text-red-300', border: 'border-transparent' },
    }

    return (
        <div className="mx-auto flex max-w-7xl flex-col gap-6 print:block">
            <div className="print:hidden">
                <PageHeader
                    icon={FileText}
                    eyebrow="Finanse i dokumenty"
                    title={view === 'rachunki' ? 'Sprzedaż' : 'Dokumenty dla klienta'}
                    subtitle={view === 'rachunki' ? `Firma od ${formatDatePl(FIRM_START)} · ${SELLER[0]}, ${SELLER[3]} · rachunki dla osób prywatnych` : 'Umowa, protokół odbioru, odstąpienie, RODO, powierzenie, regulamin. Dane klienta wpisują się ze zlecenia.'}
                    actions={
                        <div className="lab-pill flex p-1">
                            {(['rachunki', 'dokumenty'] as const).map((v) => (
                                <button key={v} onClick={() => { setView(v); history.replaceState(null, '', v === 'dokumenty' ? '#dokumenty' : '#') }}
                                    className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${view === v ? 'bg-yellow-400 text-zinc-950' : 'text-zinc-400 hover:text-white'}`}>
                                    {v === 'rachunki' ? <><Receipt size={14} strokeWidth={1.8} /> Sprzedaż</> : <><FileSignature size={14} strokeWidth={1.8} /> Umowy i dokumenty</>}
                                </button>
                            ))}
                        </div>
                    }
                />
            </div>

            {view === 'dokumenty' ? <ClientDocuments /> : <>

            {/* Limity roczne + ewidencja sprzedaży */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-5 print:hidden">
                <section className="lab-card p-5 sm:p-6 xl:col-span-2">
                    {pct >= 80 && <span className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-yellow-400/15 blur-2xl" />}
                    <SectionTitle icon={Gauge} title={`Zwolnienie z VAT · ${year}`} />
                    <p className="mt-2 font-heading text-4xl font-bold leading-none text-white">{zl(vatGr)}</p>
                    <p className="mt-1 text-sm text-zinc-500">z {zl(vatLimit(year))} w roku · {Math.round(pct)}%</p>
                    <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-white/[0.06]">
                        <div className={`lab-bar h-full rounded-full ${pct >= 100 ? 'bg-red-500' : pct >= 80 ? 'bg-orange-400' : 'bg-yellow-400 shadow-[0_0_16px_-2px_rgba(255,214,10,0.7)]'}`} style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                        <div className="rounded-2xl bg-white/[0.03] px-3 py-2"><p className="text-zinc-500">Potwierdzenia (stąd)</p><p className="font-semibold tabular-nums text-white">{zl(runningGr)}</p></div>
                        <label className="rounded-2xl bg-white/[0.03] px-3 py-2"><span className="text-zinc-500">Faktury z mBanku</span>
                            <input inputMode="decimal" value={invoicesZl} placeholder="0"
                                onChange={(e) => { setInvoicesZl(e.target.value); localStorage.setItem(`wuyo-faktury-${year}`, e.target.value) }}
                                className="block w-full bg-transparent font-semibold tabular-nums text-white outline-none placeholder:text-zinc-600" /></label>
                    </div>
                    {pct >= 80 && pct < 100 && <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-orange-400"><Info size={16} strokeWidth={1.8} /> Zbliżasz się do limitu. Zadzwoń do księgowej.</p>}
                    {pct >= 100 && (
                        <p className="mt-3 rounded-2xl bg-red-400/10 p-3 text-xs text-red-300">
                            <AlertTriangle size={14} className="mr-1 inline" /> Limit przekroczony. Od sprzedaży, którą go przekroczyłeś, płacisz VAT. Pilnie do księgowej.
                        </p>
                    )}

                    <div className="mt-5 border-t border-white/[0.07] pt-4">
                        <div className="flex items-baseline justify-between text-xs">
                            <span className="font-semibold text-zinc-300">Kasa fiskalna · gotówka</span>
                            <span className="tabular-nums text-zinc-400">{zl(kasaGr)} / {zl(kasaLimit(year))}</span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/[0.06]">
                            <div className={`h-full rounded-full ${kasaPct >= 100 ? 'bg-red-500' : kasaPct >= 80 ? 'bg-orange-400' : 'bg-zinc-400'}`} style={{ width: `${kasaPct}%` }} />
                        </div>
                        {kasaPct >= 80 && <p className="mt-2 text-[11px] font-semibold text-orange-400">Bierz od osób prywatnych tylko przelew, inaczej będzie potrzebna kasa fiskalna.</p>}
                    </div>

                    <p className="mt-4 text-[11px] leading-relaxed text-zinc-500">
                        Do limitu VAT liczy się cała sprzedaż: potwierdzenia sprzedaży stąd i faktury z KSeF. Sumę faktur przepisz z mBanku raz w miesiącu. Liczy się sprzedaż od {formatDatePl(FIRM_START)} według daty sprzedaży. Limity na {year} r.: {year === 2026 ? 'proporcjonalnie od startu firmy, wyliczenie księgowej' : '240 000 zł VAT, 20 000 zł kasa'}.
                        Przelew na konto firmy nie wchodzi do limitu kasy. Limity potwierdź z księgową.
                    </p>
                </section>

                <section className="lab-card overflow-x-auto p-5 sm:p-6 xl:col-span-3">
                    <div className="flex items-start justify-between gap-3">
                        <SectionTitle icon={ClipboardList} title={`Ewidencja sprzedaży bez faktury · ${year}`} />
                        {rows.length > 0 && (
                            <button onClick={() => downloadCsv(rows, `ewidencja-sprzedazy-bez-faktury-${year}.csv`)}
                                className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-zinc-300 hover:text-white">
                                <Download size={12} /> CSV dla księgowej
                            </button>
                        )}
                    </div>
                    {rows.length === 0 ? (
                        <div className="flex flex-col items-center gap-2 py-6 text-center">
                            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.06] text-zinc-500"><ClipboardList size={20} strokeWidth={1.8} /></span>
                            <p className="text-sm text-zinc-500">Czysta karta. Wystaw pierwsze potwierdzenie sprzedaży niżej.</p>
                        </div>
                    ) : (
                        <table className="w-full text-left text-xs text-zinc-300">
                            <thead className="border-b border-white/[0.07] text-zinc-500">
                                <tr>
                                    <th className="py-2 font-normal">Lp.</th><th className="py-2 font-normal">Data</th><th className="py-2 font-normal">Nr</th><th className="py-2 font-normal">Nabywca</th>
                                    <th className="py-2 font-normal">Kwota</th><th className="py-2 font-normal">Status</th><th className="py-2 font-normal">Narastająco</th><th />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {[...rows].reverse().map((e: any) => {
                                    const st = getDisplayStatus(e)
                                    const c = paymentStatusConfig[st] || paymentStatusConfig.Wystawiona
                                    return (
                                        <tr key={e.id} className="group">
                                            <td className="py-2.5 text-zinc-500">{e.lp}.</td>
                                            <td className="py-2.5">{e.date}</td>
                                            <td className="whitespace-nowrap py-2.5 pr-2 text-zinc-400">{e.number}</td>
                                            <td className="max-w-[140px] truncate py-2.5 pr-2" title={e.clientInfo}>{e.clientInfo?.split(',')[0]}</td>
                                            <td className="py-2.5 font-semibold text-white">{e.amount.toFixed(2)} zł</td>
                                            <td className="py-2.5">
                                                <button onClick={() => handlePaymentToggle(e.id, st)} className={`${c.bg} ${c.text} ${c.border} inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold`}>
                                                    {st === 'Zaplacona' ? <Check size={10} /> : st === 'Przeterminowana' ? <AlertTriangle size={10} /> : <Clock size={10} />}
                                                    {st === 'Zaplacona' ? 'Zapłacony' : st === 'Przeterminowana' ? 'Po terminie' : 'Wystawiony'}
                                                </button>
                                            </td>
                                            <td className="py-2.5 text-zinc-400">{e.runningTotal.toFixed(2)} zł</td>
                                            <td className="py-2.5 text-right">
                                                <button onClick={() => handleDeleteEwidencja(e.id)} className="text-zinc-600 opacity-0 hover:text-red-500 group-hover:opacity-100" title="Usuń"><Trash2 size={14} /></button>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    )}
                </section>

                <section className="lab-card border-yellow-400/25 p-5 sm:p-6 xl:col-span-5">
                    <SectionTitle icon={AlertTriangle} title="Potwierdzenie sprzedaży stąd: tylko dla osób prywatnych" />
                    <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-zinc-300">
                        <li>Osoba prywatna nie chce faktury: potwierdzenie sprzedaży stąd. Ma Twoje dane z CEIDG, NIP i dopisek o zwolnieniu z VAT (art. 113). Każdy trafia od razu do ewidencji sprzedaży bez faktury, której chce księgowa.</li>
                        <li>Ktoś chce fakturę (firma albo osoba prywatna): wystaw ją w mBanku (mOrganizer). Idzie do KSeF i do księgowej sama, tu jej nie dopisuj. Potwierdzenie sprzedaży nie zastępuje faktury.</li>
                        <li>Do paska limitu VAT przepisz raz w miesiącu sumę faktur z mBanku.</li>
                        <li>Na koniec miesiąca pobierz CSV i wyślij księgowej razem z PDF-ami potwierdzeń sprzedaży.</li>
                    </ul>
                    <p className="mt-3 text-[11px] text-zinc-500">Stan na 17.12.2026. To nie porada podatkowa. W razie wątpliwości pytaj księgową.</p>
                </section>
            </div>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-5 print:block">
                <form onSubmit={handleGenerate} className="lab-card flex flex-col gap-4 p-5 sm:p-6 lg:col-span-2 print:hidden">
                    <SectionTitle icon={Plus} title="Nowy dokument" />
                    <div className="-mt-2 flex gap-1 rounded-full bg-white/[0.04] p-1">
                        {(['dn', 'dzielo', 'protokol'] as const).map((k) => (
                            <button key={k} type="button" onClick={() => setKind(k)}
                                className={`flex-1 rounded-full px-3 py-1.5 text-xs font-semibold ${kind === k ? 'bg-yellow-400 text-zinc-950' : 'text-zinc-400 hover:text-white'}`}>
                                {k === 'dn' ? 'Potwierdzenie sprzedaży' : k === 'dzielo' ? 'Umowa o dzieło' : 'Protokół odbioru'}
                            </button>
                        ))}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <label className="flex flex-col gap-1.5"><span className={label}>{kind === 'protokol' ? 'Data odbioru' : 'Data sprzedaży'}</span>
                            <input required type="date" value={saleDate} onChange={(e) => setSaleDate(e.target.value)} className={field} /></label>
                        <label className="flex flex-col gap-1.5"><span className={label}>Data wystawienia</span>
                            <input required type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className={field} /></label>
                    </div>
                    <label className="flex flex-col gap-1.5"><span className={label}>Nabywca (każda linia osobno)</span>
                        <textarea required rows={3} value={buyer} onChange={(e) => setBuyer(e.target.value)} placeholder={'Imię i nazwisko\nul. Przykładowa 1\n35-001 Rzeszów'} className={`${field} resize-none`} /></label>
                    <label className="flex flex-col gap-1.5"><span className={label}>Nazwa towaru/usługi</span>
                        <input required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Projekt i druk 500 wizytówek" className={field} /></label>
                    <div className="grid grid-cols-3 gap-3">
                        <label className="flex flex-col gap-1.5"><span className={label}>J.m.</span>
                            <select value={unit} onChange={(e) => setUnit(e.target.value)} className={field}><option>usł.</option><option>szt.</option><option>kpl.</option><option>godz.</option></select></label>
                        <label className="flex flex-col gap-1.5"><span className={label}>Ilość</span>
                            <input type="number" min="1" value={qty} onChange={(e) => setQty(e.target.value)} className={field} /></label>
                        {kind !== 'protokol' && <label className="flex flex-col gap-1.5"><span className={label}>Do zapłaty zł</span>
                            <input required inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="1500" className={field} /></label>}
                    </div>
                    {kind !== 'protokol' && (
                        <div className="grid grid-cols-3 gap-3">
                            <label className="flex flex-col gap-1.5"><span className={label}>Zaliczka zł</span>
                                <input inputMode="decimal" value={advance} onChange={(e) => setAdvance(e.target.value)} placeholder="0" className={field} /></label>
                            <label className="flex flex-col gap-1.5"><span className={label}>Zapłata</span>
                                <select value={payment} onChange={(e) => setPayment(e.target.value)} className={field}><option>przelew</option><option>zapłacono przelewem</option><option>gotówka</option><option>zapłacono gotówką</option></select></label>
                            <label className="flex flex-col gap-1.5"><span className={label}>Termin dni</span>
                                <input type="number" min="0" value={dueDays} onChange={(e) => setDueDays(e.target.value)} className={field} disabled={payment !== 'przelew'} /></label>
                        </div>
                    )}
                    {kind !== 'protokol' && (
                        <label className="flex items-start gap-2 text-xs text-zinc-300">
                            <input type="checkbox" checked={personalized} onChange={(e) => setPersonalized(e.target.checked)} className="mt-0.5 accent-yellow-400" />
                            <span>Towar według specyfikacji klienta (koszulka, wizytówki, nadruk): dopisek „prawo odstąpienia nie przysługuje”. Odznacz przy samym projekcie logo albo strony.</span>
                        </label>
                    )}
                    <label className="flex flex-col gap-1.5"><span className={label}>Uwagi (opcjonalnie)</span>
                        <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={`${field} resize-none`} /></label>
                    <button disabled={loading} className="mt-1 flex items-center justify-center gap-2 rounded-full bg-yellow-400 py-3 text-sm font-bold text-zinc-950 hover:bg-yellow-300 disabled:opacity-50">
                        <FileText size={16} strokeWidth={1.8} />
                        {loading ? 'Zapisuję…' : `Wystaw: ${KIND_LABEL[kind].toLowerCase()}`}
                    </button>
                    {error && <p className="text-sm text-red-400">{error}</p>}
                    <p className="text-[11px] text-zinc-500">Dokument powstaje ze stałego wzoru, bez AI: to, co wpiszesz, trafia na dokument. Numer nadaje się sam (kolejny w miesiącu).</p>
                </form>

                <div className="lg:col-span-3 print:w-full">
                    {doc ? (
                        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white shadow-2xl print:rounded-none print:border-0 print:shadow-none">
                            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-3 print:hidden">
                                <span className="text-xs font-semibold text-zinc-600">{KIND_LABEL[doc.kind]} nr {doc.number} · zapisany w ewidencji</span>
                                <div className="flex gap-2">
                                    <button onClick={() => savePdf('printable-document', `${KIND_LABEL[doc.kind].replace(/\s+/g, '_')}_${doc.number.replace(/\//g, '-')}.pdf`)}
                                        className="flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700"><Download size={13} /> PDF</button>
                                    <button onClick={() => window.print()} className="flex items-center gap-1 rounded-full border border-zinc-300 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-500"><Printer size={13} /> Drukuj</button>
                                </div>
                            </div>
                            <ReceiptDocument data={doc} id="printable-document" />
                        </div>
                    ) : (
                        <div className="lab-card flex min-h-[60vh] flex-col items-center justify-center gap-4 p-8 text-center print:hidden">
                            <span className="lab-chip h-16 w-16"><FileText size={26} strokeWidth={1.8} /></span>
                            <p className="max-w-sm text-sm text-zinc-400">Wypełnij formularz. Tu pojawi się gotowy dokument A4 do pobrania jako PDF albo wydruku.</p>
                        </div>
                    )}
                </div>
            </div>

            <TransactionHistory
                ewidencja={current}
                title="Historia transakcji"
                getDisplayStatus={getDisplayStatus}
                paymentStatusConfig={paymentStatusConfig}
                handlePaymentToggle={handlePaymentToggle}
                handleDeleteEwidencja={handleDeleteEwidencja}
            />
            {archive.length > 0 && (
                <TransactionHistory
                    ewidencja={archive}
                    title={`Archiwum · działalność nierejestrowana (do ${formatDatePl(FIRM_START)})`}
                    archived
                    getDisplayStatus={getDisplayStatus}
                    paymentStatusConfig={paymentStatusConfig}
                    handlePaymentToggle={handlePaymentToggle}
                />
            )}
            </>}
        </div>
    )
}

function DocumentModal({ item, onClose, onSaved }: { item: any; onClose: () => void; onSaved: (id: string, newMarkdown: string) => void }) {
    const [editMode, setEditMode] = useState(false)
    const [draft, setDraft] = useState(item.markdownContent ?? '')
    const [saving, setSaving] = useState(false)

    const handleSave = async () => {
        setSaving(true)
        const ok = await updateMarkdownContent(item.id, draft)
        setSaving(false)
        if (ok) {
            onSaved(item.id, draft)
            setEditMode(false)
        }
    }

    const handlePrint = () => window.print()

    const receipt = parseReceipt(item.markdownContent)
    const handleDownloadPDF = () => savePdf('modal-printable-document', receipt ? `${docLabel(receipt).replace(/\s+/g, '_')}_${receipt.number.replace(/\//g, '-')}.pdf` : `Rachunek_${item.date}.pdf`)

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:p-0">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm print:hidden" onClick={onClose} />
            <div className="relative bg-white rounded-[1.75rem] shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto print:max-w-none print:max-h-none print:rounded-none print:shadow-none print:overflow-visible">

                {/* Toolbar */}
                <div className="sticky top-0 z-10 bg-white border-b border-zinc-200 px-6 py-3 flex items-center justify-between print:hidden">
                    <span className="text-sm font-bold text-zinc-700">
                        {editMode ? '✏️ Tryb edycji' : `Podgląd dokumentu · ${item.date}`}
                    </span>
                    <div className="flex items-center gap-2">
                        {!editMode && (
                            <>
                                <button onClick={handleDownloadPDF} title="Pobierz PDF" className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-zinc-900 hover:bg-yellow-500 transition-colors">
                                    <Download size={14} />
                                </button>
                                <button onClick={handlePrint} title="Drukuj" className="w-8 h-8 bg-zinc-100 border border-zinc-200 rounded-full flex items-center justify-center text-zinc-600 hover:text-black transition-colors">
                                    <Printer size={14} />
                                </button>
                                {!receipt && <button onClick={() => setEditMode(true)} title="Edytuj dokument" className="w-8 h-8 bg-zinc-100 border border-zinc-200 rounded-full flex items-center justify-center text-zinc-600 hover:text-black transition-colors">
                                    <Pencil size={14} />
                                </button>}
                            </>
                        )}
                        {editMode && (
                            <>
                                <button onClick={() => { setDraft(item.markdownContent ?? ''); setEditMode(false) }} className="px-3 py-1.5 text-xs border border-zinc-300 rounded-lg text-zinc-600 hover:text-black transition-colors">
                                    Anuluj
                                </button>
                                <button onClick={handleSave} disabled={saving} className="px-3 py-1.5 text-xs bg-yellow-400 hover:bg-yellow-500 text-zinc-900 font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center gap-1">
                                    <Save size={12} />
                                    {saving ? 'Zapisuję...' : 'Zapisz'}
                                </button>
                            </>
                        )}
                        <button onClick={onClose} className="w-8 h-8 bg-zinc-100 border border-zinc-200 rounded-full flex items-center justify-center text-zinc-600 hover:text-black transition-colors">
                            <X size={14} />
                        </button>
                    </div>
                </div>

                {/* Edytor */}
                {editMode && (
                    <div className="p-6 print:hidden">
                        <p className="text-xs text-zinc-500 mb-2">Edytujesz markdown dokumentu. Zmiany zobaczysz po kliknięciu Zapisz.</p>
                        <textarea
                            value={draft}
                            onChange={e => setDraft(e.target.value)}
                            className="w-full h-[60vh] font-mono text-xs bg-zinc-950 text-green-400 border border-zinc-700 rounded-xl p-4 resize-none focus:outline-none focus:border-yellow-400"
                        />
                    </div>
                )}

                {/* Podgląd */}
                {!editMode && (receipt ? (
                    <ReceiptDocument data={receipt} id="modal-printable-document" />
                ) : (
                    <div id="modal-printable-document" className="p-8 print:p-0">
                        <div className="prose prose-sm md:prose-base prose-zinc max-w-none prose-headings:font-bold prose-headings:text-black text-black">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{draft}</ReactMarkdown>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

function TransactionHistory({ ewidencja, title, archived = false, getDisplayStatus, paymentStatusConfig, handlePaymentToggle, handleDeleteEwidencja }: {
    ewidencja: any[]
    title: string
    /** Archiwum: bez usuwania, inna ikona, nie wlicza się do ewidencji firmy. */
    archived?: boolean
    getDisplayStatus: (item: any) => string
    paymentStatusConfig: Record<string, { bg: string; text: string; border: string }>
    handlePaymentToggle: (id: string, status: string) => void
    handleDeleteEwidencja?: (id: string) => void
}) {
    const [isOpen, setIsOpen] = useState(false)
    const [filterYear, setFilterYear] = useState<string>('all')
    const [previewItem, setPreviewItem] = useState<any | null>(null)

    const monthNames = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"]

    const sorted = [...ewidencja].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    const years = Array.from(new Set(sorted.map(e => new Date(e.date).getFullYear().toString()))).sort((a, b) => Number(b) - Number(a))

    const filtered = filterYear === 'all' ? sorted : sorted.filter(e => new Date(e.date).getFullYear().toString() === filterYear)

    const grouped: Record<string, any[]> = {}
    filtered.forEach(e => {
        const d = new Date(e.date)
        const key = `${d.getFullYear()}-${d.getMonth()}`
        if (!grouped[key]) grouped[key] = []
        grouped[key].push(e)
    })

    const grandTotal = filtered.reduce((s, e) => s + e.amount, 0)
    const paidTotal = filtered.filter(e => getDisplayStatus(e) === 'Zaplacona').reduce((s, e) => s + e.amount, 0)

    return (
        <>
        {previewItem && (
            <DocumentModal
                item={previewItem}
                onClose={() => setPreviewItem(null)}
                onSaved={(id, newMarkdown) => {
                    setPreviewItem((prev: any) => prev ? { ...prev, markdownContent: newMarkdown } : null)
                }}
            />
        )}
        <div className="lab-card print:hidden">
            <button
                onClick={() => setIsOpen(v => !v)}
                className="flex w-full items-center justify-between p-5 text-left sm:p-6"
            >
                <div className="flex items-center gap-4">
                    <span className="lab-chip h-11 w-11 shrink-0">{archived ? <Archive size={20} strokeWidth={1.8} /> : <History size={20} strokeWidth={1.8} />}</span>
                    <div>
                        <h2 className="text-base font-bold text-white">{title}</h2>
                        <p className="text-xs text-zinc-500">{ewidencja.length} wpisów · łącznie: {grandTotal.toFixed(2)} zł</p>
                    </div>
                </div>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-zinc-400">
                    {isOpen ? <ChevronUp size={18} strokeWidth={1.8} /> : <ChevronDown size={18} strokeWidth={1.8} />}
                </span>
            </button>

            {isOpen && (
                <div className="flex flex-col gap-6 px-5 pb-6 sm:px-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.07] pt-4">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="mr-1 text-xs font-medium text-zinc-500">Rok:</span>
                            {['all', ...years].map(y => (
                                <button
                                    key={y}
                                    onClick={() => setFilterYear(y)}
                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${filterYear === y ? 'bg-yellow-400 text-black' : 'bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-white'}`}
                                >
                                    {y === 'all' ? 'Wszystkie' : y}
                                </button>
                            ))}
                        </div>
                        <div className="flex items-center gap-6 text-xs">
                            <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 font-semibold text-emerald-300">Wpłynęło: <span className="tabular-nums">{paidTotal.toFixed(2)} zł</span></span>
                            <span className="rounded-full bg-white/[0.06] px-2.5 py-1 font-semibold text-zinc-300">Łącznie: <span className="tabular-nums text-white">{grandTotal.toFixed(2)} zł</span></span>
                        </div>
                    </div>

                    {Object.keys(grouped).length === 0 ? (
                        <p className="py-4 text-center text-sm text-zinc-500">Brak transakcji.</p>
                    ) : (
                        Object.entries(grouped).map(([key, items]) => {
                            const [year, month] = key.split('-').map(Number)
                            const monthTotal = items.reduce((s, e) => s + e.amount, 0)
                            return (
                                <div key={key}>
                                    <div className="mb-2 flex items-center justify-between">
                                        <h3 className="text-sm font-bold text-white">{monthNames[month]} {year}</h3>
                                        <span className="text-xs font-semibold tabular-nums text-zinc-400">{monthTotal.toFixed(2)} zł</span>
                                    </div>
                                    <div className="overflow-x-auto rounded-2xl border border-white/[0.07] bg-white/[0.02]" data-lab-plain>
                                        <table className="w-full text-left text-xs text-zinc-300">
                                            <thead className="border-b border-white/[0.07] bg-white/[0.03] text-zinc-500">
                                                <tr>
                                                    <th className="font-normal py-2 px-3">Data</th>
                                                    <th className="font-normal py-2 px-3">Klient</th>
                                                    <th className="font-normal py-2 px-3">Opis</th>
                                                    <th className="font-normal py-2 px-3">Dokument</th>
                                                    <th className="font-normal py-2 px-3">Kwota</th>
                                                    <th className="font-normal py-2 px-3">Status</th>
                                                    <th className="font-normal py-2 px-3 w-16"></th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/[0.05]">
                                                {items.map((e: any) => {
                                                    const displayStatus = getDisplayStatus(e)
                                                    const pCfg = paymentStatusConfig[displayStatus] || paymentStatusConfig.Wystawiona
                                                    return (
                                                        <tr key={e.id} className="group">
                                                            <td className="py-2.5 px-3 whitespace-nowrap">{e.date}</td>
                                                            <td className="py-2.5 px-3 max-w-[140px] truncate" title={e.clientInfo}>{e.clientInfo?.split(',')[0]}</td>
                                                            <td className="py-2.5 px-3 max-w-[200px] truncate text-zinc-400" title={e.description}>{e.description}</td>
                                                            <td className="py-2.5 px-3 text-zinc-500 whitespace-nowrap">
                                                                {e.documentType?.includes('Faktura') ? 'Faktura' : e.documentType?.includes('Umowa') ? 'Umowa' : e.documentType?.includes('Protokół') ? 'Protokół' : e.documentType?.includes('Potwierdzenie') ? 'Potwierdzenie' : 'Rachunek'}
                                                            </td>
                                                            <td className="whitespace-nowrap px-3 py-2.5 font-bold tabular-nums text-emerald-300">+{e.amount.toFixed(2)} zł</td>
                                                            <td className="py-2.5 px-3">
                                                                <button
                                                                    onClick={() => handlePaymentToggle(e.id, displayStatus)}
                                                                    className={`${pCfg.bg} ${pCfg.text} ${pCfg.border} inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-opacity hover:opacity-80`}
                                                                >
                                                                    {displayStatus === 'Zaplacona' ? <Check size={10} /> : displayStatus === 'Przeterminowana' ? <AlertTriangle size={10} /> : <Clock size={10} />}
                                                                    {displayStatus}
                                                                </button>
                                                            </td>
                                                            <td className="py-2.5 px-3 text-right">
                                                                <div className="flex items-center justify-end gap-2">
                                                                    <button
                                                                        onClick={() => setPreviewItem(e)}
                                                                        className={`transition-colors ${e.markdownContent ? 'text-yellow-400 hover:text-yellow-300' : 'text-zinc-600 hover:text-zinc-400'}`}
                                                                        title={e.markdownContent ? 'Podgląd i edycja dokumentu' : 'Edytuj / wprowadź dokument ręcznie'}
                                                                    >
                                                                        {e.markdownContent ? <Eye size={14} /> : <Pencil size={14} />}
                                                                    </button>
                                                                    {handleDeleteEwidencja && <button onClick={() => handleDeleteEwidencja(e.id)} className="text-zinc-700 hover:text-red-500 transition-colors" title="Usuń">
                                                                        <Trash2 size={14} />
                                                                    </button>}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            )}
        </div>
        </>
    )
}

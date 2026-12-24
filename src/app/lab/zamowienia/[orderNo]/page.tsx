import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft, Download, ShoppingBag } from 'lucide-react'
import { StageBadge } from '@/components/lab/shop/OrderList'
import { OrderPanel } from '@/components/lab/shop/OrderPanel'
import { PageHeader } from '@/components/lab/ui/PageHeader'
import { SERVICE_START } from '@/data/shop/legal-lines'
import { formatFileSize, formatGrosze } from '@/lib/print-order'
import { STAGE_INFO, orderPath } from '@/lib/shop/order-model'
import { fileUrl, orderByNo, paymentState, paymentsFor } from '@/lib/shop/orders'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

const when = (iso: string) => new Date(iso).toLocaleString('pl-PL', { timeZone: 'Europe/Warsaw', dateStyle: 'medium', timeStyle: 'short' })

export default async function ShopOrderPage({ params }: { params: Promise<{ orderNo: string }> }) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return redirect('/lab/login')
    const row = await orderByNo((await params).orderNo)
    if (!row) notFound()
    const o = row.data
    const payment = paymentState(o, await paymentsFor(o.orderNo))
    const withUrl = async (f: { path: string; name: string; size?: number }) => ({ ...f, url: o.filesDeletedAt ? null : await fileUrl(f.path, f.name) })
    const [lines, late, proofs] = await Promise.all([
        Promise.all(o.lines.map(async (l) => ({ ...l, links: await Promise.all(l.files.map(withUrl)) }))),
        Promise.all(o.lateFiles.map(withUrl)),
        Promise.all([...o.proofs].reverse().map(async (p) => ({ ...p, ...(await withUrl({ path: p.path, name: p.name })) }))),
    ])
    const fileLink = (f: { path: string; name: string; size?: number; url: string | null }) => (
        <li key={f.path}>
            {f.url ? <a href={f.url} className="inline-flex min-h-11 items-center gap-2 break-all text-sm font-semibold text-yellow-400 hover:underline"><Download size={15} className="shrink-0" aria-hidden /> {f.name}{f.size ? ` (${formatFileSize(f.size)})` : ''}</a> : <span className="text-sm text-zinc-400">{f.name}, skasowany</span>}
        </li>
    )

    return (
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
            <Link href="/lab/zamowienia" className="inline-flex min-h-11 w-fit items-center gap-2 text-sm text-zinc-400 hover:text-white"><ArrowLeft size={16} aria-hidden /> Zamówienia</Link>
            <PageHeader icon={ShoppingBag} title={o.orderNo} subtitle={`${o.name}, złożone ${when(o.createdAt)}`} actions={<StageBadge stage={o.stage} />} />

            <div className="grid items-start gap-6 lg:grid-cols-[1.1fr_1fr]">
                <div className="flex min-w-0 flex-col gap-6">
                    <section className="lab-card p-5 sm:p-6">
                        <h2 className="font-bold text-white">Co zrobić</h2>
                        <ul className="mt-2 divide-y divide-white/[0.06]">
                            {lines.map((l, i) => (
                                <li key={i} className="py-3">
                                    <p className="flex justify-between gap-4 font-semibold text-white"><span>{l.name}{l.quantity > 1 && ` × ${l.quantity}`}</span><span className="whitespace-nowrap text-yellow-400">{formatGrosze(l.total)}</span></p>
                                    <p className="break-words text-sm text-zinc-300">{l.details.join(', ')}</p>
                                    {l.links.length ? <ul>{l.links.map(fileLink)}</ul> : <p className="text-sm text-zinc-400">{l.needsFile ? 'Bez pliku, klient ma dosłać' : 'Projekt do zrobienia'}</p>}
                                </li>
                            ))}
                        </ul>
                        {late.length > 0 && <><h3 className="mt-3 text-sm font-bold text-white">Dosłane pliki</h3><ul>{late.map(fileLink)}</ul></>}
                        {o.note && <p className="mt-3 whitespace-pre-wrap rounded-2xl bg-white/[0.04] p-4 text-sm text-zinc-200">{o.note}</p>}
                        {o.serviceStart && <p className="mt-3 text-sm text-yellow-400">Usługa: {SERVICE_START[o.serviceStart].label.toLowerCase()}</p>}
                        <p className="mt-3 flex justify-between border-t border-white/[0.06] pt-3 font-bold text-white"><span>Razem z dostawą</span><span>{formatGrosze(o.total)}</span></p>
                    </section>

                    <section className="lab-card p-5 sm:p-6">
                        <h2 className="font-bold text-white">Klient i dostawa</h2>
                        <dl className="mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[90px_1fr]">
                            <dt className="text-zinc-400">Telefon</dt><dd><a href={`tel:${o.phone}`} className="text-yellow-400">{o.phone}</a></dd>
                            <dt className="text-zinc-400">E-mail</dt><dd className="break-all"><a href={`mailto:${o.email}?subject=${encodeURIComponent(`Zamówienie ${o.orderNo}`)}`} className="text-yellow-400">{o.email}</a></dd>
                            <dt className="text-zinc-400">Dostawa</dt><dd className="select-all text-zinc-200">{o.deliveryText}</dd>
                            <dt className="text-zinc-400">Faktura</dt><dd className="select-all text-zinc-200">{o.invoiceText}</dd>
                        </dl>
                    </section>

                    {proofs.length > 0 && (
                        <section className="lab-card p-5 sm:p-6">
                            <h2 className="font-bold text-white">Podglądy i decyzje</h2>
                            <ul className="mt-2 divide-y divide-white/[0.06]">
                                {proofs.map((p, i) => (
                                    <li key={p.id} className="py-3 text-sm text-zinc-300">
                                        <p className="font-semibold text-white">Wersja {proofs.length - i}, wysłana {when(p.sentAt)}</p>
                                        <ul>{fileLink(p)}</ul>
                                        <p>{p.decision === 'akceptacja' ? `Zaakceptowana ${when(p.decidedAt!)}` : p.decision === 'poprawki' ? `Poprawki ${when(p.decidedAt!)}` : 'Bez odpowiedzi'}</p>
                                        {p.note && <p className="mt-1 whitespace-pre-wrap rounded-2xl bg-white/[0.04] p-3 text-zinc-200">{p.note}</p>}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    <details className="lab-card p-5 sm:p-6">
                        <summary className="cursor-pointer font-bold text-white">Historia etapów</summary>
                        <ul className="mt-3 flex flex-col gap-1 text-sm text-zinc-300">{o.history.map((h, i) => <li key={i}>{when(h.at)}: {STAGE_INFO[h.stage].lab}</li>)}</ul>
                    </details>
                </div>

                <OrderPanel
                    key={o.orderNo}
                    orderNo={o.orderNo} stage={o.stage} payment={payment} paidByHand={o.paidAt !== null}
                    term={o.term} tracking={o.tracking} ownerNote={o.ownerNote} pickup={o.fulfillment === 'odbior'}
                    clientUrl={`https://wuyo.pl${orderPath(o.token)}`} filesDeleted={o.filesDeletedAt !== null}
                />
            </div>
        </div>
    )
}

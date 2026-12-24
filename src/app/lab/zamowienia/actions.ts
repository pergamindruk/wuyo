'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { FROM_CLIENT, sendEmail } from '@/lib/email'
import { assertLabUser } from '@/lib/lab/require-user'
import { ORDER_FILE_BUCKET, fileExtension, orderFileError } from '@/lib/print-order'
import { shopDemo } from '@/lib/shop/config'
import { paymentReminderEmail, proofEmail, stageEmail } from '@/lib/shop/email'
import { ORDER_NO_RE, cleanTracking, isStage, withStage, type OrderRecord, type Stage } from '@/lib/shop/order-model'
import { PROOF_PATH_RE, PROOF_PREFIX, fileUrl, orderByNo, paymentState, paymentsFor, updateOrder } from '@/lib/shop/orders'
import { findRecords } from '@/lib/shop/record-store'
import { createAdminClient } from '@/lib/supabase/admin'

export type ActionResult = { ok: boolean; text: string }
const fail = (text: string): ActionResult => ({ ok: false, text })
const STALE = 'Zamówienie zmieniło się w międzyczasie (np. klient odpowiedział). Odśwież stronę i powtórz.'

function refresh(orderNo: string) {
    revalidatePath('/lab')
    revalidatePath('/lab/zamowienia')
    revalidatePath(`/lab/zamowienia/${orderNo}`)
}

/** Wczytuje, zmienia i zapisuje zamówienie. Zwraca nowy stan albo komunikat. */
async function change(orderNo: string, fn: (o: OrderRecord) => OrderRecord | string): Promise<OrderRecord | string> {
    await assertLabUser()
    const row = await orderByNo(orderNo)
    if (!row) return 'Nie znalazłem tego zamówienia.'
    const next = fn(row.data)
    if (typeof next === 'string') return next
    if (!(await updateOrder(row, next))) return STALE
    refresh(orderNo)
    return next
}

async function mail(o: OrderRecord, m: { subject: string; html: string }, context: string): Promise<boolean> {
    // Podgląd na komputerze nie wysyła nic na zewnątrz.
    if (shopDemo()) return true
    try {
        await sendEmail({ from: FROM_CLIENT, to: o.email, ...m }, context)
        return true
    } catch (error) {
        console.error('Zamówienia: mail nie wyszedł:', o.orderNo, error)
        return false
    }
}

/** Zapytanie w CRM nie wisi jako „Nowy”, gdy zamówienie jest już w robocie. */
async function touchLead(orderNo: string, status: 'Kontakt' | 'Zamkniety' | 'Utracony') {
    if (shopDemo()) return
    const q = createAdminClient().from('leads').update({ status }).eq('type', 'Zamówienie ze sklepu').like('details', `Nr zamówienia: ${orderNo} %`)
    const { error } = await (status === 'Kontakt' ? q.eq('status', 'Nowy') : q)
    if (error) console.error('Zamówienia: status zapytania bez zmian:', orderNo, error)
}

/** Jednorazowy link, przez który przeglądarka wysyła podgląd prosto do prywatnego katalogu. */
export async function prepareProof(orderNo: string, file: { name: string; size: number; type: string }): Promise<{ path: string; signedUrl: string } | { error: string }> {
    await assertLabUser()
    if (!ORDER_NO_RE.test(orderNo)) return { error: 'Zły numer zamówienia.' }
    const problem = orderFileError(file.name, file.size, file.type)
    if (problem) return { error: problem }
    const path = `${PROOF_PREFIX}/${orderNo}/${randomUUID()}.${fileExtension(file.name)}`
    if (!PROOF_PATH_RE.test(path)) return { error: 'Podgląd musi być w PNG, JPG albo PDF.' }
    if (shopDemo()) return { path, signedUrl: '/api/order/upload' }
    const { data, error } = await createAdminClient().storage.from(ORDER_FILE_BUCKET).createSignedUploadUrl(path)
    return error || !data ? { error: 'Magazyn plików nie odpowiada. Spróbuj jeszcze raz.' } : { path, signedUrl: data.signedUrl }
}

/** Zapisuje podgląd, przestawia etap na „czeka na klienta” i wysyła mail z linkiem. */
export async function sendProof(orderNo: string, file: { path: string; name: string }, message: string, term: string): Promise<ActionResult> {
    await assertLabUser()
    if (!PROOF_PATH_RE.test(file.path) || !file.path.startsWith(`${PROOF_PREFIX}/${orderNo}/`)) return fail('Zły plik podglądu.')
    if (!(await fileUrl(file.path))) return fail('Plik nie dotarł. Wgraj go jeszcze raz.')
    const at = new Date().toISOString()
    const text = message.trim().slice(0, 2000)
    const next = await change(orderNo, (o) => {
        if (!['nowe', 'podglad', 'poprawki', 'akceptacja'].includes(o.stage)) return 'Na tym etapie nie wysyła się już podglądu. Najpierw cofnij etap.'
        const proof = { id: randomUUID(), path: file.path, name: file.name.slice(0, 150), message: text, sentAt: at, decision: null, decidedAt: null, note: '' }
        return withStage({ ...o, term: term.trim().slice(0, 120), proofs: [...o.proofs, proof] }, 'podglad', at)
    })
    if (typeof next === 'string') return fail(next)
    await touchLead(orderNo, 'Kontakt')
    return (await mail(next, proofEmail(next, text), 'sklep-podglad'))
        ? { ok: true, text: `Podgląd wysłany na ${next.email}.` }
        : fail('Podgląd jest na stronie zamówienia, ale mail nie wyszedł. Skopiuj link klienta i wyślij go sam.')
}

export async function setStage(orderNo: string, stage: string, notify: boolean): Promise<ActionResult> {
    if (!isStage(stage)) return fail('Nie znam tego etapu.')
    if (stage === 'podglad') return fail('Ten etap ustawia się sam, gdy wyślesz podgląd.')
    let before: Stage | null = null
    const next = await change(orderNo, (o) => {
        before = o.stage
        return withStage(o, stage, new Date().toISOString())
    })
    if (typeof next === 'string') return fail(next)
    if (before === stage) return { ok: true, text: 'Ten etap jest już ustawiony.' }
    await touchLead(orderNo, stage === 'zakonczone' ? 'Zamkniety' : stage === 'anulowane' ? 'Utracony' : 'Kontakt')
    const m = notify ? stageEmail(next, stage) : null
    if (!m) return { ok: true, text: 'Etap zmieniony.' }
    return (await mail(next, m, `sklep-etap-${stage}`)) ? { ok: true, text: `Etap zmieniony, mail poszedł na ${next.email}.` } : fail('Etap zmieniony, ale mail nie wyszedł.')
}

export async function saveDetails(orderNo: string, d: { term: string; tracking: string; ownerNote: string }): Promise<ActionResult> {
    const tracking = cleanTracking(d.tracking)
    if (tracking === null) return fail('Numer przesyłki ma mieć od 8 do 40 liter i cyfr.')
    const next = await change(orderNo, (o) => ({ ...o, term: d.term.trim().slice(0, 120), tracking, ownerNote: d.ownerNote.trim().slice(0, 4000) }))
    return typeof next === 'string' ? fail(next) : { ok: true, text: 'Zapisane.' }
}

export async function setPaid(orderNo: string, paid: boolean): Promise<ActionResult> {
    const next = await change(orderNo, (o) => ({ ...o, paidAt: paid ? new Date().toISOString() : null }))
    return typeof next === 'string' ? fail(next) : { ok: true, text: paid ? 'Oznaczone jako opłacone.' : 'Oznaczenie cofnięte.' }
}

export async function remindPayment(orderNo: string): Promise<ActionResult> {
    await assertLabUser()
    const row = await orderByNo(orderNo)
    if (!row) return fail('Nie znalazłem tego zamówienia.')
    if (paymentState(row.data, await paymentsFor(orderNo)) === 'oplacone') return fail('To zamówienie jest już opłacone.')
    return (await mail(row.data, paymentReminderEmail(row.data), 'sklep-przypomnienie')) ? { ok: true, text: `Przypomnienie poszło na ${row.data.email}.` } : fail('Mail nie wyszedł.')
}

/** Kasuje pliki klienta i podglądy z magazynu. Dane zamówienia zostają. */
export async function deleteOrderFiles(orderNo: string): Promise<ActionResult> {
    await assertLabUser()
    const row = await orderByNo(orderNo)
    if (!row) return fail('Nie znalazłem tego zamówienia.')
    const o = row.data
    if (o.stage !== 'zakonczone' && o.stage !== 'anulowane') return fail('Najpierw zakończ albo anuluj zamówienie.')
    const paths = [...o.lines.flatMap((l) => l.files), ...o.lateFiles, ...o.proofs].map((f) => f.path)
    // Ponowne zamówienie korzysta z tych samych plików, więc nie wolno ich zabrać innemu zamówieniu.
    const others = await findRecords<OrderRecord>('zamowienie', { email: o.email }, 1000)
    const used = new Set(others.map((r) => r.data).filter((x) => x.orderNo !== orderNo && !x.filesDeletedAt)
        .flatMap((x) => [...x.lines.flatMap((l) => l.files), ...x.lateFiles].map((f) => f.path)))
    const free = [...new Set(paths)].filter((p) => !used.has(p))
    if (free.length && !shopDemo()) {
        const { error } = await createAdminClient().storage.from(ORDER_FILE_BUCKET).remove(free)
        if (error) return fail('Magazyn plików odmówił. Spróbuj jeszcze raz.')
    }
    const next = await change(orderNo, (x) => ({ ...x, filesDeletedAt: new Date().toISOString() }))
    return typeof next === 'string' ? fail(next) : { ok: true, text: `Skasowane pliki: ${free.length}.${free.length < paths.length ? ' Reszta należy też do innego zamówienia.' : ''}` }
}

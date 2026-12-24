'use server'

import { revalidatePath } from 'next/cache'
import { randomUUID } from 'node:crypto'
import { createClient } from '@/lib/supabase/server'
import { createPayment, getPaymentStatus, paynowConfigured, type PaynowStatus } from '@/lib/paynow'
import { sendEmail, FROM_CLIENT } from '@/lib/email'
import { escapeHtml, isValidEmail, normalizeEmail } from '@/lib/sanitize'

export type PaymentLink = {
    id: string
    paymentId: string
    redirectUrl: string
    title: string
    clientName: string
    clientEmail: string
    amountGrosze: number
    status: PaynowStatus
    createdAt: string
}

type Result<T> = { ok: true; data: T } | { ok: false; error: string }

async function requireUser() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    return user ? supabase : null
}

/** „452,99” albo „452.99” albo „452” → grosze. */
function parseZl(value: string): number | null {
    const v = value.replace(/\s/g, '').replace(',', '.')
    if (!/^\d+(\.\d{1,2})?$/.test(v)) return null
    return Math.round(Number(v) * 100)
}

export async function createPaymentLink(form: { title: string; amount: string; clientName: string; clientEmail: string }): Promise<Result<PaymentLink>> {
    const supabase = await requireUser()
    if (!supabase) return { ok: false, error: 'Zaloguj się ponownie.' }
    if (!paynowConfigured()) return { ok: false, error: 'Brak kluczy Paynow w zmiennych środowiskowych (PAYNOW_API_KEY, PAYNOW_SIGNATURE_KEY).' }

    const title = form.title.trim().slice(0, 120)
    const clientName = form.clientName.trim().slice(0, 100)
    const email = normalizeEmail(form.clientEmail)
    const amountGrosze = parseZl(form.amount)
    if (!title) return { ok: false, error: 'Wpisz, za co jest płatność (np. numer zamówienia WD-1220-K7QF).' }
    if (!isValidEmail(email)) return { ok: false, error: 'Sprawdź e-mail klienta.' }
    if (amountGrosze === null || amountGrosze < 100) return { ok: false, error: 'Kwota musi być co najmniej 1 zł, np. 212,99.' }

    const [firstName, ...rest] = clientName.split(' ')
    try {
        const p = await createPayment({
            amountGrosze,
            externalId: `${title.replace(/[^\w-]/g, '').slice(0, 40) || 'WUYO'}-${randomUUID().slice(0, 8)}`,
            description: `WUYO: ${title}`,
            buyerEmail: email,
            buyerFirstName: firstName || undefined,
            buyerLastName: rest.join(' ') || undefined,
            continueUrl: 'https://wuyo.pl/platnosc',
        })
        const { data, error } = await supabase.from('ai_generations').insert({
            type: 'quote', // tabela przyjmuje tylko 'content' i 'quote' (migracja 008), rodzaj wpisu mówi kind
            input_data: { kind: 'platnosc', paymentId: p.paymentId, title, clientName, clientEmail: email, amountGrosze, status: p.status },
            output: p.redirectUrl,
        }).select('id, created_at').single()
        if (error || !data) return { ok: false, error: `Link powstał, ale nie zapisał się w panelu. Skopiuj go: ${p.redirectUrl}` }
        revalidatePath('/lab/platnosci')
        return {
            ok: true,
            data: { id: data.id as string, paymentId: p.paymentId, redirectUrl: p.redirectUrl, title, clientName, clientEmail: email, amountGrosze, status: p.status, createdAt: data.created_at as string },
        }
    } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : 'Paynow nie odpowiedział.' }
    }
}

export async function emailPaymentLink(id: string): Promise<Result<null>> {
    const supabase = await requireUser()
    if (!supabase) return { ok: false, error: 'Zaloguj się ponownie.' }
    const { data: row } = await supabase.from('ai_generations').select('input_data, output').eq('id', id).single()
    const d = row?.input_data as { title?: string; clientName?: string; clientEmail?: string; amountGrosze?: number } | undefined
    if (!row || !d?.clientEmail) return { ok: false, error: 'Nie znalazłem tej płatności.' }
    const kwota = `${((d.amountGrosze ?? 0) / 100).toFixed(2).replace('.', ',')} zł`
    const imie = (d.clientName ?? '').split(' ')[0]
    try {
        await sendEmail({
            from: FROM_CLIENT,
            to: d.clientEmail,
            subject: `Link do płatności: ${d.title} (${kwota})`,
            html: `<p>${imie ? `Cześć ${escapeHtml(imie)},` : 'Dzień dobry,'}</p>
<p>plik sprawdzony, wszystko gra. Do zapłaty: <strong>${escapeHtml(kwota)}</strong> (${escapeHtml(d.title ?? '')}).</p>
<p><a href="${escapeHtml(row.output as string)}">Zapłać przez Paynow (BLIK, przelew, karta)</a></p>
<p>Po wpłacie ruszam z realizacją i dam znać, kiedy będzie gotowe. Link jest ważny 7 dni.</p>
<p>Mateusz, WUYO<br/>725 182 053</p>`,
        }, 'platnosc-link')
        return { ok: true, data: null }
    } catch {
        return { ok: false, error: 'Mail nie wyszedł. Skopiuj link i wyślij go SMS-em albo na WhatsAppie.' }
    }
}

export async function refreshPaymentStatus(id: string): Promise<Result<PaynowStatus>> {
    const supabase = await requireUser()
    if (!supabase) return { ok: false, error: 'Zaloguj się ponownie.' }
    const { data: row } = await supabase.from('ai_generations').select('input_data').eq('id', id).single()
    const d = row?.input_data as { paymentId?: string } | undefined
    if (!d?.paymentId) return { ok: false, error: 'Nie znalazłem tej płatności.' }
    try {
        const status = await getPaymentStatus(d.paymentId)
        await supabase.from('ai_generations').update({ input_data: { ...(row!.input_data as object), status } }).eq('id', id)
        revalidatePath('/lab/platnosci')
        return { ok: true, data: status }
    } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : 'Paynow nie odpowiedział.' }
    }
}

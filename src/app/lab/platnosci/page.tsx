import { redirect } from 'next/navigation'
import { CreditCard } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/lab/ui/PageHeader'
import { paynowConfigured, paynowEnv, type PaynowStatus } from '@/lib/paynow'
import { PaymentLinks } from './PaymentLinks'
import type { PaymentLink } from './actions'

export const dynamic = 'force-dynamic'

export default async function PaymentsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return redirect('/lab/login')

    const { data } = await supabase
        .from('ai_generations')
        .select('id, input_data, output, created_at')
        .eq('input_data->>kind', 'platnosc')
        .order('created_at', { ascending: false })
        .limit(30)

    const links: PaymentLink[] = (data ?? []).map((r) => {
        const d = r.input_data as Record<string, unknown>
        return {
            id: r.id as string,
            paymentId: String(d.paymentId ?? ''),
            redirectUrl: r.output as string,
            title: String(d.title ?? ''),
            clientName: String(d.clientName ?? ''),
            clientEmail: String(d.clientEmail ?? ''),
            amountGrosze: Number(d.amountGrosze ?? 0),
            status: (d.status as PaynowStatus) ?? 'NEW',
            createdAt: r.created_at as string,
        }
    })

    return (
        <div className="mx-auto flex max-w-5xl flex-col gap-6">
            <PageHeader
                icon={CreditCard}
                eyebrow="Krok 4 z 7"
                title="Płatności Paynow"
                subtitle="Po sprawdzeniu pliku wpisz kwotę i wyślij klientowi link. BLIK, przelew albo karta, prowizja 0,95%. Opłacone przychodzi mailem i na Telegram."
            />
            {!paynowConfigured() && (
                <p className="lab-card p-4 text-sm text-amber-200">
                    Brak kluczy Paynow. Dodaj w Vercel PAYNOW_API_KEY, PAYNOW_SIGNATURE_KEY i PAYNOW_ENV=production, potem wdróż ponownie.
                </p>
            )}
            {paynowConfigured() && paynowEnv() === 'sandbox' && (
                <p className="lab-card p-4 text-sm text-amber-200">Tryb testowy (sandbox): linki nie pobierają prawdziwych pieniędzy.</p>
            )}
            <PaymentLinks initial={links} />
        </div>
    )
}

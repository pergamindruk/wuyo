import 'server-only'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

/** Trasy API panelu /lab: tylko zalogowany użytkownik. Zwraca odpowiedź 401 albo null, gdy wszystko gra. */
export async function requireLabUser(): Promise<NextResponse | null> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Brak dostępu. Zaloguj się ponownie.' }, { status: 401 })
    return null
}

/**
 * Akcje serwerowe panelu: każda sprawdza logowanie sama. Middleware pilnuje tylko adresów,
 * a akcję da się wywołać z dowolnej strony, jeśli ktoś zna jej identyfikator.
 */
export async function assertLabUser(): Promise<void> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Brak dostępu. Zaloguj się ponownie.')
}

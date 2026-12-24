// Sprzedaż z arkusza „Ewidencja sprzedaży” na komputerze studia. Wysyła ją co 30 minut
// narzedzia/nocna-zmiana/sync_centrum.py do centrum_snapshot (klucz 'sprzedaz'): tylko data, kwota i czy faktura.
import type { createClient } from '@/lib/supabase/server'

type Supa = Awaited<ReturnType<typeof createClient>>

export interface RegisterRow { date: string; grosze: number }
export interface SalesRegister { rows: RegisterRow[]; incomplete: number; changedAt: string }

export function parseRegister(data: unknown): SalesRegister | null {
    const d = data as { wiersze?: unknown; braki?: unknown; zmieniono?: unknown } | null | undefined
    if (!d || !Array.isArray(d.wiersze)) return null
    const rows = (d.wiersze as { data?: unknown; grosze?: unknown }[]).flatMap((w) =>
        typeof w?.data === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(w.data) && typeof w.grosze === 'number' && Number.isFinite(w.grosze)
            ? [{ date: w.data, grosze: w.grosze }]
            : [])
    return { rows, incomplete: Number(d.braki) || 0, changedAt: typeof d.zmieniono === 'string' ? d.zmieniono : '' }
}

/** Arkusz obowiązuje od miesiąca pierwszego wpisu. Wcześniejsze miesiące liczą się z wpłat w bazie. */
export function registerCovers(register: SalesRegister, monthKey: string): boolean {
    if (register.rows.length === 0) return false
    return monthKey >= register.rows.reduce((min, r) => (r.date < min ? r.date : min), register.rows[0].date).slice(0, 7)
}

export async function getRegister(supabase: Supa): Promise<SalesRegister | null> {
    const { data } = await supabase.from('centrum_snapshot').select('data').eq('key', 'sprzedaz').maybeSingle()
    return parseRegister(data?.data)
}

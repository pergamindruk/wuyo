'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import {
    POMYSLY_BUCKET, buildCalendarRows, calendarTopic, isIsoDate, isPomyslLike, isRecord, toPomysl, withStatus,
    type PomyslStatus,
} from '@/lib/lab/pomysly'

type Result = { ok: true; added?: number } | { ok: false; error: string }

const NO_ACCESS: Result = { ok: false, error: 'Brak dostępu. Zaloguj się ponownie.' }
const ID = /^[\w-]{1,64}$/

async function requireUser() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    return user ? supabase : null
}

const listaPath = (dzien: string) => `${dzien}/lista.json`

/** Surowy JSON dnia. Czytany kluczem serwisowym, bo bucket jest prywatny. */
async function readRaw(dzien: string): Promise<unknown> {
    const { data, error } = await createAdminClient().storage.from(POMYSLY_BUCKET).download(listaPath(dzien))
    if (error || !data) return null
    try {
        return JSON.parse(await data.text()) as unknown
    } catch {
        return null
    }
}

async function writeRaw(dzien: string, raw: Record<string, unknown>): Promise<boolean> {
    const { error } = await createAdminClient().storage.from(POMYSLY_BUCKET).upload(
        listaPath(dzien),
        JSON.stringify(raw, null, 2),
        { upsert: true, contentType: 'application/json', cacheControl: '0' },
    )
    if (error) console.error('pomysly writeRaw error:', error)
    return !error
}

function refresh() {
    revalidatePath('/lab/pomysly')
    revalidatePath('/lab/calendar')
}

async function setStatus(dzien: string, id: string, status: PomyslStatus): Promise<Result> {
    if (!(await requireUser())) return NO_ACCESS
    if (!isIsoDate(dzien) || !ID.test(id)) return { ok: false, error: 'Zły dzień albo pomysł.' }
    const next = withStatus(await readRaw(dzien), id, status)
    if (!next) return { ok: false, error: 'Nie ma takiego pomysłu.' }
    if (!(await writeRaw(dzien, next))) return { ok: false, error: 'Nie udało się zapisać.' }
    refresh()
    return { ok: true }
}

/** Pomysł trafia do planu postów jako dwa szkice (Facebook i Instagram), a w liście dnia dostaje status „wybrany”. */
export async function choosePomysl(dzien: string, id: string, date: string): Promise<Result> {
    const supabase = await requireUser()
    if (!supabase) return NO_ACCESS
    if (!isIsoDate(dzien) || !ID.test(id)) return { ok: false, error: 'Zły dzień albo pomysł.' }
    if (!isIsoDate(date)) return { ok: false, error: 'Zła data publikacji.' }

    const raw = await readRaw(dzien)
    const found = isRecord(raw) && Array.isArray(raw.pomysly)
        ? raw.pomysly.find((p) => isPomyslLike(p) && p.id === id)
        : undefined
    if (!isPomyslLike(found)) return { ok: false, error: 'Nie ma takiego pomysłu.' }
    const pomysl = toPomysl(found)

    const { data: existing, error: readError } = await supabase.from('calendar_events')
        .select('platform').eq('date', date).eq('topic', calendarTopic(pomysl))
    if (readError) {
        console.error('choosePomysl read error:', readError)
        return { ok: false, error: 'Nie udało się sprawdzić planu postów.' }
    }
    const taken = new Set((existing ?? []).map((r) => String(r.platform)))
    const rows = buildCalendarRows(pomysl, date, taken)
    if (rows.length === 0 && taken.size === 0) return { ok: false, error: 'Ten pomysł nie ma tekstu posta.' }

    if (rows.length > 0) {
        const { error } = await supabase.from('calendar_events').insert(rows)
        if (error) {
            console.error('choosePomysl insert error:', error)
            return { ok: false, error: 'Nie udało się dodać do planu.' }
        }
    }

    const next = withStatus(raw, id, 'wybrany', date)
    if (!next || !(await writeRaw(dzien, next))) {
        refresh()
        return { ok: false, error: 'Post jest w planie, ale nie udało się zapisać wyboru na liście.' }
    }
    refresh()
    return { ok: true, added: rows.length }
}

export async function rejectPomysl(dzien: string, id: string): Promise<Result> {
    return setStatus(dzien, id, 'odrzucony')
}

export async function restorePomysl(dzien: string, id: string): Promise<Result> {
    return setStatus(dzien, id, 'nowy')
}

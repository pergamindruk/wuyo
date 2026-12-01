// Pomysły dnia: czysta logika (bez Supabase), żeby dało się ją testować.
// Plik `pomysly/<YYYY-MM-DD>/lista.json` tworzy co noc automat na komputerze Mateusza.
// Każde pole poza id, temat i status jest opcjonalne: stare albo niepełne pliki nie mogą wywalić strony.

export const POMYSLY_BUCKET = 'pomysly'
export const DAYS_SHOWN = 14

export type PomyslStatus = 'nowy' | 'wybrany' | 'odrzucony'

export const SUB_SCORES = ['zatrzymanie', 'udostepnienie', 'unikalnosc', 'wykonalnosc', 'dopasowanie'] as const
export type SubScore = (typeof SUB_SCORES)[number]

export const SUB_SCORE_LABEL: Record<SubScore, string> = {
    zatrzymanie: 'Zatrzymanie',
    udostepnienie: 'Udostępnienie',
    unikalnosc: 'Unikalność',
    wykonalnosc: 'Wykonalność',
    dopasowanie: 'Dopasowanie',
}

export type Pomysl = {
    id: string
    temat: string
    status: PomyslStatus
    miejsce?: number
    ocena?: number
    oceny: Partial<Record<SubScore, number>>
    filar?: string
    format?: string
    cel?: string
    cel_cta?: string
    hook?: string
    emocja?: string
    czemu_viral?: string
    inspiracja?: string
    twist?: string
    facebook?: string
    instagram?: string
    scenariusz?: string
    grafiki: string[]
    data_publikacji?: string
}

export type ResearchItem = { co: string; zrodlo?: string; data?: string }

export type ListaDnia = { dzien: string; research: ResearchItem[]; pomysly: Pomysl[] }

export type CalendarRow = {
    topic: string
    platform: 'Facebook' | 'Instagram'
    format: string
    goal: string
    date: string
    status: 'Szkic'
    content: string
    image_url: string | null
}

// ── Sprawdzanie danych ──

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/** YYYY-MM-DD i prawdziwa data kalendarzowa (bez 2026-02-31). Używane też przed wstawieniem do ścieżki. */
export function isIsoDate(v: unknown): v is string {
    if (typeof v !== 'string' || !ISO_DATE.test(v)) return false
    const d = new Date(`${v}T00:00:00Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}

export function isRecord(v: unknown): v is Record<string, unknown> {
    return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function isStatus(v: unknown): v is PomyslStatus {
    return v === 'nowy' || v === 'wybrany' || v === 'odrzucony'
}

const str = (v: unknown): string | undefined => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)
/** Tylko adresy https: grafiki idą do <img> i do kalendarza. */
const httpsUrls = (v: unknown): string[] =>
    Array.isArray(v) ? v.filter((u): u is string => typeof u === 'string' && /^https:\/\/\S+$/.test(u)) : []

/** Minimum, bez którego pomysłu nie da się pokazać ani zapisać. */
export function isPomyslLike(v: unknown): v is Record<string, unknown> & { id: string; temat: string } {
    return isRecord(v) && typeof v.id === 'string' && v.id.length > 0 && typeof v.temat === 'string' && v.temat.trim().length > 0
}

export function toPomysl(v: Record<string, unknown> & { id: string; temat: string }): Pomysl {
    const oceny: Partial<Record<SubScore, number>> = {}
    if (isRecord(v.oceny)) {
        for (const k of SUB_SCORES) {
            const n = num(v.oceny[k])
            if (n !== undefined) oceny[k] = n
        }
    }
    return {
        id: v.id,
        temat: v.temat.trim(),
        status: isStatus(v.status) ? v.status : 'nowy',
        miejsce: num(v.miejsce),
        ocena: num(v.ocena),
        oceny,
        filar: str(v.filar),
        format: str(v.format),
        cel: str(v.cel),
        cel_cta: str(v.cel_cta),
        hook: str(v.hook),
        emocja: str(v.emocja),
        czemu_viral: str(v.czemu_viral),
        inspiracja: str(v.inspiracja),
        twist: str(v.twist),
        facebook: str(v.facebook),
        instagram: str(v.instagram),
        scenariusz: str(v.scenariusz),
        grafiki: httpsUrls(v.grafiki),
        data_publikacji: isIsoDate(v.data_publikacji) ? v.data_publikacji : undefined,
    }
}

/** Surowy JSON z bucketu → lista do widoku. Null, gdy to w ogóle nie jest lista dnia. */
export function parseLista(raw: unknown, fallbackDay: string): ListaDnia | null {
    if (!isRecord(raw)) return null
    const research: ResearchItem[] = Array.isArray(raw.research)
        ? raw.research.flatMap((r): ResearchItem[] => {
            if (!isRecord(r)) return []
            const co = str(r.co)
            return co ? [{ co, zrodlo: str(r.zrodlo), data: str(r.data) }] : []
        })
        : []
    const pomysly = Array.isArray(raw.pomysly) ? raw.pomysly.filter(isPomyslLike).map(toPomysl) : []
    return { dzien: isIsoDate(raw.dzien) ? raw.dzien : fallbackDay, research, pomysly }
}

// ── Kolejność i dni ──

/** Najwyższa ocena pierwsza; przy remisie miejsce z automatu, potem id. */
export function sortPomysly(list: Pomysl[]): Pomysl[] {
    return [...list].sort((a, b) =>
        (b.ocena ?? -1) - (a.ocena ?? -1)
        || (a.miejsce ?? Number.MAX_SAFE_INTEGER) - (b.miejsce ?? Number.MAX_SAFE_INTEGER)
        || a.id.localeCompare(b.id))
}

/** Nazwy folderów z bucketu → dni (najnowszy pierwszy), tylko poprawne daty. */
export function pickDays(names: string[], limit = DAYS_SHOWN): string[] {
    return [...new Set(names.filter(isIsoDate))].sort((a, b) => b.localeCompare(a)).slice(0, limit)
}

const DAY_FMT = new Intl.DateTimeFormat('pl-PL', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' })
const DAY_LONG_FMT = new Intl.DateTimeFormat('pl-PL', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' })

export function formatDay(iso: string, long = false): string {
    if (!isIsoDate(iso)) return iso
    return (long ? DAY_LONG_FMT : DAY_FMT).format(new Date(`${iso}T00:00:00Z`))
}

// ── Do kalendarza ──

/** Notatki po linii „---” w formacie jak `narzedzia/content-tydzien/do_panelu.py`. Panel i cron publikują tylko tekst przed nią. */
export function buildNotes(p: Pomysl): string {
    const notes = ['---']
    if (p.grafiki.length > 1) {
        notes.push('**Slajdy karuzeli (po kolei):**\n' + p.grafiki.map((u, i) => `${i + 1}. ${u}`).join('\n'))
    } else if (p.grafiki.length === 1) {
        notes.push(`**Grafika:** ${p.grafiki[0]}`)
    }
    if (p.hook) {
        notes.push(`**Hook:** ${p.hook}` + (p.emocja ? ` · emocja: ${p.emocja}` : '') + (p.cel_cta ? ` · cel: ${p.cel_cta}` : ''))
    }
    if (p.czemu_viral) notes.push(`**Czemu ktoś to udostępni:** ${p.czemu_viral}`)
    if (p.scenariusz) notes.push('**Scenariusz:**\n' + p.scenariusz)
    if (p.inspiracja) notes.push(`**Inspiracja:** ${p.inspiracja}`)
    if (p.twist) notes.push(`**Dlaczego ten post:** ${p.twist}`)
    return notes.join('\n\n')
}

export function calendarTopic(p: Pomysl): string {
    return p.temat.slice(0, 120)
}

/**
 * Dwa szkice (Facebook i Instagram) do `calendar_events`. Platformy, które już mają wiersz
 * z tą samą datą i tematem, są pomijane. Brakujący tekst jednej platformy bierzemy z drugiej.
 */
export function buildCalendarRows(p: Pomysl, date: string, existingPlatforms: ReadonlySet<string> = new Set()): CalendarRow[] {
    const notes = buildNotes(p)
    const base = {
        topic: calendarTopic(p),
        format: p.format ?? 'Post z grafiką',
        goal: p.cel ?? 'Edukacja',
        date,
        status: 'Szkic' as const,
        image_url: p.grafiki[0] ?? null,
    }
    const texts = { Facebook: p.facebook ?? p.instagram, Instagram: p.instagram ?? p.facebook }
    return (['Facebook', 'Instagram'] as const)
        .filter((platform) => !existingPlatforms.has(platform))
        .flatMap((platform) => {
            const text = texts[platform]
            return text ? [{ ...base, platform, content: `${text.trim()}\n\n${notes}` }] : []
        })
}

/**
 * Zmienia status pomysłu w surowym JSON-ie (reszta pól zostaje bez zmian, automat może dopisywać nowe).
 * Zwraca nowy obiekt albo null, gdy nie ma takiego pomysłu.
 */
export function withStatus(raw: unknown, id: string, status: PomyslStatus, date: string | null = null): Record<string, unknown> | null {
    if (!isRecord(raw) || !Array.isArray(raw.pomysly)) return null
    let found = false
    const pomysly = raw.pomysly.map((p) => {
        if (!isRecord(p) || p.id !== id) return p
        found = true
        return { ...p, status, data_publikacji: status === 'wybrany' ? date : null }
    })
    return found ? { ...raw, pomysly } : null
}

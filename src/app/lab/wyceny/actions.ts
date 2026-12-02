'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { generateWithFallback } from '@/lib/gemini'
import { RULES, VOICE, clean } from '@/lib/lab/ai/context'
import { extractJson } from '@/lib/lab/call-note'
import { formatPln } from '@/lib/lab/receipt'
import { CATALOG, CATALOG_BY_ID, KAT_LABEL, STAWKA_H_GROSZE } from '@/lib/lab/wycena/catalog'
import { calcQuote, type CostMap, type QuoteLine, type QuoteOptions } from '@/lib/lab/wycena/calc'
import { DEFAULT_FILM, filmCost, layoutFilm, type FilmSettings, type PrintSpec } from '@/lib/lab/wycena/film'

type R<T = undefined> = { ok: true; data: T } | { ok: false; error: string }

async function authed() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    return user ? supabase : null
}

export type QuoteDraft = {
    lines: QuoteLine[]
    pytania: string[]
    zalozenia: string[]
    title: string
    intro: string
    cta: string
}

const num = (v: unknown, min: number, max: number, def: number) => {
    const n = typeof v === 'number' ? v : Number(v)
    return Number.isFinite(n) ? Math.min(Math.max(n, min), max) : def
}
const strArr = (v: unknown, max = 6) => (Array.isArray(v) ? v.map((x) => clean(String(x ?? ''))).filter(Boolean).slice(0, max) : [])
const uid = () => Math.random().toString(36).slice(2, 10)

/** Szkic wyceny z briefu. AI dobiera pozycje z katalogu (po id) i godziny dla pozycji własnych. Kwoty liczy kod. */
export async function draftFromBrief(brief: string): Promise<R<QuoteDraft>> {
    if (!(await authed())) return { ok: false, error: 'Brak dostępu.' }
    const text = brief.trim().slice(0, 6000)
    if (text.length < 10) return { ok: false, error: 'Wklej brief albo notatkę z rozmowy.' }

    const katalog = CATALOG.map((c) => `${c.id} | ${KAT_LABEL[c.kat]} | ${c.nazwa} | ${c.jednostka} | ${c.godziny} h`).join('\n')
    const prompt = `${VOICE}\n\n${RULES}

Jesteś asystentem wycen studia WUYO. Na podstawie briefu złóż listę pozycji.
NIE podajesz żadnych kwot. Cenę policzy system z cennika.

KATALOG (id | kategoria | nazwa | jednostka | szacowany czas):
${katalog}

ZASADY:
- Używaj pozycji z katalogu po "id". Ilość = liczba sztuk/nakładów/miesięcy.
- Odzież: wybierz wariant wg ilości (1–4 szt. / od 5 / od 20). Przy własnym projekcie nadruku dodaj "p-znakowanie".
- Druk bez gotowego projektu: dodaj też pozycję projektu. Nakłady druku dobieraj do najbliższego z katalogu.
- Czego nie ma w katalogu: pozycja własna {"wlasna": "nazwa", "godziny": szacunek godzin pracy, "ilosc": 1}. Godziny realnie, z zapasem na poprawki.
- Nie dopisuj rzeczy, o które klient nie prosi. Brakujące informacje wypisz w "pytania" (maks. 5, krótko, prostym językiem).
- "zalozenia": co przyjąłeś przy niejasnościach (maks. 5).
- title: krótki tytuł oferty. intro: 2–3 zdania od sytuacji klienta, bez powitania, bez ceny, bez terminu. cta: 2 zdania: odpisz albo zadzwoń, potem umowa i zaliczka 50%.

BRIEF:
${text}

Zwróć TYLKO JSON:
{"pozycje":[{"id":"logo","ilosc":1},{"wlasna":"...","godziny":4,"ilosc":1}],"pytania":["..."],"zalozenia":["..."],"title":"...","intro":"...","cta":"..."}`

    let raw: string
    try {
        raw = await generateWithFallback('quote', prompt)
    } catch {
        return { ok: false, error: 'AI nie odpowiedziało. Spróbuj jeszcze raz.' }
    }
    const d = extractJson(raw) as Record<string, unknown> | null
    if (!d || !Array.isArray(d.pozycje)) return { ok: false, error: 'AI zwróciło coś nieczytelnego. Spróbuj jeszcze raz.' }

    const lines: QuoteLine[] = []
    for (const p of (d.pozycje as Record<string, unknown>[]).slice(0, 30)) {
        if (!p || typeof p !== 'object') continue
        const ilosc = Math.round(num(p.ilosc, 1, 10_000, 1) * 100) / 100
        const c = typeof p.id === 'string' ? CATALOG_BY_ID.get(p.id) : undefined
        if (c) {
            lines.push({ uid: uid(), catalogId: c.id, kat: c.kat, nazwa: c.nazwa, jednostka: c.jednostka, ilosc, cenaGrosze: c.cenaGrosze, godziny: c.godziny, koszt: c.koszt, kosztWlasnyGrosze: 0 })
        } else if (typeof p.wlasna === 'string' && p.wlasna.trim()) {
            const godziny = Math.round(num(p.godziny, 0.5, 80, 2) * 2) / 2
            lines.push({ uid: uid(), catalogId: null, kat: 'godziny', nazwa: clean(p.wlasna).slice(0, 120), jednostka: 'szt.', ilosc, cenaGrosze: Math.round(godziny * STAWKA_H_GROSZE), godziny, kosztWlasnyGrosze: 0 })
        }
    }
    if (lines.length === 0) return { ok: false, error: 'AI nie dobrało żadnej pozycji. Dopisz więcej szczegółów w briefie.' }

    return {
        ok: true,
        data: {
            lines,
            pytania: strArr(d.pytania, 5),
            zalozenia: strArr(d.zalozenia, 5),
            title: clean(String(d.title ?? '')).slice(0, 140),
            intro: clean(String(d.intro ?? '')),
            cta: clean(String(d.cta ?? '')),
        },
    }
}

/** Tekst maila do klienta: maks. 3 akapity, kwota z kalkulatora, bez terminu. */
export async function draftEmail(input: { clientName: string; title: string; lines: { nazwa: string; ilosc: number; jednostka: string }[]; klientGrosze: number; brief: string }): Promise<R<string>> {
    if (!(await authed())) return { ok: false, error: 'Brak dostępu.' }
    const kwota = formatPln(input.klientGrosze)
    const prompt = `${VOICE}\n\n${RULES}

Napisz krótkiego maila do klienta z wyceną. Maks. 3 akapity, bez nagłówków i list punktowanych, bez podpisu (podpis doda program).
Na "Ty" albo bezosobowo. Bez korporacyjnego żargonu, bez słów "kompleksowy", "dedykowany", "profesjonalny".
Kwota do podania DOKŁADNIE tak: ${kwota} brutto (cena końcowa). Nie podawaj innych kwot.
Nie obiecuj terminu. Na końcu: oferta PDF w załączniku, jeśli pasuje, odpisz, a wyślę umowę i dane do zaliczki 50%.

KLIENT: ${input.clientName || 'brak imienia (zacznij od "Dzień dobry")'}
TEMAT: ${input.title}
ZAKRES: ${input.lines.map((l) => `${l.nazwa} × ${l.ilosc} ${l.jednostka}`).join('; ')}
BRIEF: ${input.brief.slice(0, 2000) || 'brak'}

Zwróć sam tekst maila.`
    try {
        const raw = await generateWithFallback('content', prompt)
        const out = clean(raw).replace(/^```\w*|```$/g, '').trim()
        const zl = String(Math.floor(input.klientGrosze / 100))
        if (!out.replace(/\D/g, '').includes(zl)) {
            // Kwota musi się zgadzać z kalkulatorem. Jak AI ją zgubiło, dopisz wprost.
            return { ok: true, data: `${out}\n\nCena końcowa brutto: ${kwota}.` }
        }
        return { ok: true, data: out }
    } catch {
        return { ok: false, error: 'AI nie napisało maila. Spróbuj jeszcze raz.' }
    }
}

export type SavedQuote = {
    title: string
    clientName: string
    clientCompany: string
    brief: string
    leadId: string | null
    lines: QuoteLine[]
    options: QuoteOptions
    intro: string
    cta: string
    /** Nadruki DTF do rozkładu na rolce (starsze zapisy ich nie mają). */
    prints?: PrintSpec[]
    film?: FilmSettings
}

/** Zapis wyceny. Wynik liczy serwer od nowa z aktualnych kosztów. */
export async function saveQuote(q: SavedQuote): Promise<R<number>> {
    const supabase = await authed()
    if (!supabase) return { ok: false, error: 'Brak dostępu.' }
    if (q.lines.length === 0) return { ok: false, error: 'Wycena nie ma pozycji.' }
    const costs = await loadCosts(supabase)
    const film = { ...DEFAULT_FILM, ...q.film }
    const layout = layoutFilm((q.prints ?? []).slice(0, 50), film)
    const result = calcQuote(q.lines, costs, q.options, filmCost(layout.dlugoscCm, film, costs).kosztGrosze)
    const { error } = await supabase.from('ai_generations').insert({
        type: 'quote',
        input_data: { kind: 'wycena', leadId: q.leadId, title: q.title, clientName: q.clientName, klientGrosze: result.klientGrosze },
        output: JSON.stringify({ ...q, result }),
    })
    if (error) return { ok: false, error: 'Nie udało się zapisać wyceny.' }
    revalidatePath('/lab/wyceny')
    return { ok: true, data: result.klientGrosze }
}

export async function saveCost(key: string, costGrosze: number): Promise<R> {
    const supabase = await authed()
    if (!supabase) return { ok: false, error: 'Brak dostępu.' }
    const v = Math.round(costGrosze)
    if (!Number.isFinite(v) || v < 0 || v > 10_000_000) return { ok: false, error: 'Zła kwota.' }
    const { error } = await supabase.from('quote_costs').update({ cost_grosze: v, updated_at: new Date().toISOString() }).eq('key', key)
    if (error) return { ok: false, error: 'Nie udało się zapisać kosztu.' }
    revalidatePath('/lab/wyceny')
    return { ok: true, data: undefined }
}

async function loadCosts(supabase: Awaited<ReturnType<typeof createClient>>): Promise<CostMap> {
    const { data } = await supabase.from('quote_costs').select('key, cost_grosze')
    return Object.fromEntries((data ?? []).map((r) => [r.key as string, (r.cost_grosze as number) ?? 0]))
}

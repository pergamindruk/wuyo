/**
 * Rachunek / protokół z formularza, bez AI: dane wpisane = dane na dokumencie.
 * W bazie (finances.markdown_content) zapisujemy je jako blok ```rachunek-json, żeby stare
 * dokumenty w markdownie dalej się wyświetlały, a nowe miały stały, porządny układ.
 */

export type ReceiptKind = 'dn' | 'dzielo' | 'protokol'

export type ReceiptData = {
    kind: ReceiptKind
    number: string
    place: string
    issueDate: string
    saleDate: string
    seller: string[]
    buyer: string[]
    items: { name: string; unit: string; qty: number; amountGrosze: number }[]
    advanceGrosze: number
    totalGrosze: number
    payment: string
    dueDays: number
    notes: string
    /** 'firma' = wystawiony przez JDG (od 15.12.2026). Brak pola = stary dokument z działalności nierejestrowanej. */
    regime?: 'dn' | 'firma'
    /** Towar według specyfikacji klienta (koszulka, wizytówki): dopisek o braku prawa odstąpienia. Nie dla samej usługi projektowej. */
    personalized?: boolean
}

/** Dzień startu firmy (CEIDG). Dokumenty wystawione wcześniej idą do archiwum działalności nierejestrowanej. */
export const FIRM_START = '2026-12-15'

import { COMPANY } from '@/lib/company'

/** Dane sprzedawcy z CEIDG (stałe miejsce wykonywania działalności: Nosówka 290, gm. Boguchwała). */
export const SELLER = [COMPANY.name, COMPANY.street, COMPANY.postal, `NIP ${COMPANY.nip}`, `REGON ${COMPANY.regon}`]

/** Nazwy dokumentów firmy (od 15.12.2026). Sprzedawca zwolniony z VAT nie wystawia „rachunku” (od 2014 r.). */
export const KIND_LABEL: Record<ReceiptKind, string> = {
    dn: 'Potwierdzenie sprzedaży',
    dzielo: 'Potwierdzenie sprzedaży do umowy o dzieło',
    protokol: 'Protokół odbioru',
}

/** Nazwy ze starych dokumentów działalności nierejestrowanej (archiwum, do 14.12.2026). */
const ARCHIVE_LABEL: Record<ReceiptKind, string> = {
    dn: 'Rachunek',
    dzielo: 'Rachunek do umowy o dzieło',
    protokol: 'Protokół odbioru',
}

export function docLabel(d: Pick<ReceiptData, 'kind' | 'regime'>): string {
    return (d.regime === 'firma' ? KIND_LABEL : ARCHIVE_LABEL)[d.kind]
}

/** Dopiski na dokumentach z działalności nierejestrowanej (archiwum, do 14.12.2026). */
const LEGAL_DN: Record<ReceiptKind, string[]> = {
    dn: [
        'Sprzedawca prowadzi działalność nierejestrowaną w rozumieniu art. 5 ust. 1 ustawy z dnia 6 marca 2018 r. Prawo przedsiębiorców.',
        'Sprzedawca korzysta ze zwolnienia z podatku od towarów i usług na podstawie art. 113 ust. 1 ustawy o VAT.',
    ],
    dzielo: [
        'Rachunek wystawiony do umowy o dzieło. Z chwilą zapłaty wynagrodzenia autorskie prawa majątkowe do dzieła przechodzą na Zamawiającego w zakresie określonym w umowie.',
    ],
    protokol: [
        'Zamawiający potwierdza odbiór wykonanej usługi / dzieła bez zastrzeżeń, chyba że wskazano je w uwagach.',
    ],
}

/** Ust. 9 (start działalności w trakcie roku) dotyczy tylko 2026 r. Od 2027 r. podstawą jest sam ust. 1. */
const VAT_113 = 'Sprzedawca zwolniony z VAT, art. 113 ust. 1 i 9 ustawy o VAT.'
const VAT_113_PO_ROKU_STARTU = 'Sprzedawca zwolniony z VAT, art. 113 ust. 1 ustawy o VAT.'

/** Dopiski na dokumentach firmy (od 15.12.2026). */
const LEGAL_FIRMA: Record<ReceiptKind, string[]> = {
    dn: [VAT_113],
    dzielo: ['Dokument wystawiony do umowy o dzieło. Z chwilą zapłaty wynagrodzenia autorskie prawa majątkowe do dzieła przechodzą na Zamawiającego w zakresie określonym w umowie.', VAT_113],
    protokol: LEGAL_DN.protokol,
}

/** Art. 38 ust. 1 pkt 3 (od 2023 r. art. 38 dzieli się na ustępy). Dotyczy tylko towaru, nie usługi projektowej. */
const NO_WITHDRAWAL = `Produkt wykonany według specyfikacji klienta, prawo odstąpienia od umowy nie przysługuje (art. 38 ust. 1 pkt 3 ustawy o prawach konsumenta). Reklamacje: ${COMPANY.email}, tel. ${COMPANY.phone}.`

export function legalLines(d: ReceiptData): string[] {
    const base = (d.regime === 'firma' ? LEGAL_FIRMA : LEGAL_DN)[d.kind]
    const lines = d.regime === 'firma' && d.issueDate >= '2027-01-01' ? base.map((l) => (l === VAT_113 ? VAT_113_PO_ROKU_STARTU : l)) : base
    return d.regime === 'firma' && d.personalized && d.kind !== 'protokol' ? [...lines, NO_WITHDRAWAL] : lines
}

const RECEIPT_TAG = 'rachunek-json'

export function serializeReceipt(d: ReceiptData): string {
    return '```' + RECEIPT_TAG + '\n' + JSON.stringify(d) + '\n```'
}

export function parseReceipt(markdown: string | null | undefined): ReceiptData | null {
    const m = (markdown ?? '').match(new RegExp('^```' + RECEIPT_TAG + '\\n([\\s\\S]*)\\n```$'))
    if (!m) return null
    try {
        return JSON.parse(m[1]) as ReceiptData
    } catch {
        return null
    }
}

export function formatPln(grosze: number): string {
    return (grosze / 100).toLocaleString('pl-PL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' zł'
}

export function formatDatePl(iso: string): string {
    const [y, m, d] = iso.split('-')
    return y && m && d ? `${d}.${m}.${y}` : iso
}

// ── Kwota słownie ────────────────────────────────────────────────────────────

const ONES = ['', 'jeden', 'dwa', 'trzy', 'cztery', 'pięć', 'sześć', 'siedem', 'osiem', 'dziewięć']
const TEENS = ['dziesięć', 'jedenaście', 'dwanaście', 'trzynaście', 'czternaście', 'piętnaście', 'szesnaście', 'siedemnaście', 'osiemnaście', 'dziewiętnaście']
const TENS = ['', '', 'dwadzieścia', 'trzydzieści', 'czterdzieści', 'pięćdziesiąt', 'sześćdziesiąt', 'siedemdziesiąt', 'osiemdziesiąt', 'dziewięćdziesiąt']
const HUNDREDS = ['', 'sto', 'dwieście', 'trzysta', 'czterysta', 'pięćset', 'sześćset', 'siedemset', 'osiemset', 'dziewięćset']

function form(n: number, one: string, few: string, many: string) {
    if (n === 1) return one
    const d = n % 10, h = n % 100
    return d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many
}

function triple(n: number): string {
    const h = Math.floor(n / 100), t = Math.floor((n % 100) / 10), o = n % 10
    const parts = [HUNDREDS[h]]
    if (t === 1) parts.push(TEENS[o])
    else parts.push(TENS[t], ONES[o])
    return parts.filter(Boolean).join(' ')
}

/** 1234.56 zł -> „jeden tysiąc dwieście trzydzieści cztery złote 56/100” */
export function amountInWords(grosze: number): string {
    const zl = Math.floor(Math.abs(grosze) / 100)
    const gr = Math.abs(grosze) % 100
    if (zl === 0) return `zero złotych ${String(gr).padStart(2, '0')}/100`
    const groups: [number, string, string, string][] = [
        [Math.floor(zl / 1_000_000) % 1000, 'milion', 'miliony', 'milionów'],
        [Math.floor(zl / 1000) % 1000, 'tysiąc', 'tysiące', 'tysięcy'],
    ]
    const words: string[] = []
    for (const [n, one, few, many] of groups) {
        if (n) words.push(`${triple(n)} ${form(n, one, few, many)}`)
    }
    const rest = zl % 1000
    if (rest) words.push(triple(rest))
    return `${words.join(' ')} ${form(zl, 'złoty', 'złote', 'złotych')} ${String(gr).padStart(2, '0')}/100`
}

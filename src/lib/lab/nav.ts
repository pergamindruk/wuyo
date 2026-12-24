// Układ panelu /lab w jednym miejscu: menu, zakładki na górze strony i paleta poleceń.
// Sekcja = pozycja w menu, `tabs` = strony wewnątrz niej (przebudowa 24.12.2026).

import {
    BarChart3, Bot, Calculator, Calendar, CreditCard, FileSignature, FileText, FolderOpen, Hourglass, Inbox, Kanban,
    LayoutGrid, Mail, MapPinned, Phone, Radar, SearchCheck, Send, Shield, ShoppingBag, Sparkles, Sticker, Sun, TrendingUp, Users,
    Wallet, Wand2, type LucideIcon,
} from 'lucide-react'

export type LabPage = { href: string; label: string; icon: LucideIcon; hint?: string }
export type LabSection = LabPage & { tabs?: LabPage[] }

export const LAB_SECTIONS: LabSection[] = [
    { href: '/lab', label: 'Dziś', icon: Sun },
    {
        href: '/lab/lejek', label: 'Klienci i zlecenia', icon: Users,
        tabs: [
            { href: '/lab/lejek', label: 'Zlecenia', icon: Kanban },
            { href: '/lab/crm', label: 'Zapytania', icon: Inbox },
            { href: '/lab/klienci', label: 'Klienci', icon: Users },
            { href: '/lab/projects', label: 'Podgląd dla klienta', icon: Hourglass },
        ],
    },
    {
        href: '/lab/wyceny', label: 'Wyceny i oferty', icon: Calculator,
        tabs: [
            { href: '/lab/wyceny', label: 'Wycena', icon: Calculator },
            { href: '/lab/oferty', label: 'Brief i oferta', icon: FileSignature },
        ],
    },
    {
        href: '/lab/finances', label: 'Finanse i dokumenty', icon: FileText,
        tabs: [
            { href: '/lab/finances', label: 'Dokumenty', icon: FileText },
            { href: '/lab/doradca', label: 'Koszty i terminy', icon: Wallet },
        ],
    },
    {
        href: '/lab/zamowienia', label: 'Sklep', icon: ShoppingBag,
        tabs: [
            { href: '/lab/zamowienia', label: 'Zamówienia', icon: ShoppingBag },
            { href: '/lab/platnosci', label: 'Płatności', icon: CreditCard },
        ],
    },
    {
        href: '/lab/analytics', label: 'Statystyki i SEO', icon: BarChart3,
        tabs: [
            { href: '/lab/analytics', label: 'Ruch na stronie', icon: BarChart3 },
            { href: '/lab/seo', label: 'SEO', icon: SearchCheck },
        ],
    },
]

export const TOOLS_PAGE: LabPage = { href: '/lab/narzedzia', label: 'Pozostałe narzędzia', icon: LayoutGrid }

/** Rzadziej używane: działają jak wcześniej, tylko nie zajmują miejsca w menu. */
export const LAB_TOOLS: { label: string; items: LabPage[] }[] = [
    {
        label: 'Produkcja',
        items: [
            { href: '/lab/stickers', label: 'Naklejki A4', icon: Sticker, hint: 'Grafika, obwódka, arkusz do druku i plik do plotera' },
        ],
    },
    {
        label: 'Posty',
        items: [
            { href: '/lab/pomysly', label: 'Pomysły dnia', icon: Sparkles, hint: 'Gotowe posty z grafikami do wyboru' },
            { href: '/lab/calendar', label: 'Plan postów', icon: Calendar, hint: 'Kalendarz i szkice' },
            { href: '/lab/post', label: 'Generator postów', icon: Wand2, hint: 'Temat, tekst i okładka' },
            { href: '/lab/publikuj', label: 'Publikuj', icon: Send, hint: 'Wysyłka na Facebooka i Instagram' },
        ],
    },
    {
        label: 'Szukanie klientów',
        items: [
            { href: '/lab/telefony', label: 'Kolejka telefonów', icon: Phone, hint: 'Firmy do obdzwonienia i wyniki rozmów' },
            { href: '/lab/maile', label: 'Maile Harveya', icon: Mail, hint: 'Maile czekające na Twoją zgodę' },
            { href: '/lab/szukaj-firm', label: 'Szukaj firm', icon: MapPinned, hint: 'Firmy z Google Maps po branży i mieście' },
            { href: '/lab/asystent', label: 'Asystent sprzedaży', icon: Sparkles, hint: 'Podpowiada następny ruch przy zleceniu' },
            { href: '/lab/sprzedaz', label: 'Sprzedaż w liczbach', icon: TrendingUp, hint: 'Skuteczność rozmów i ofert' },
        ],
    },
    {
        label: 'Automaty i zaplecze',
        items: [
            { href: '/lab/ai-studio', label: 'AI Studio', icon: Bot, hint: 'Odpowiedzi do klientów i teksty' },
            { href: '/lab/centrum', label: 'Centrum Dowodzenia', icon: Radar, hint: 'Stan automatów na komputerze' },
            { href: '/lab/centrum/pliki', label: 'Raporty i pliki', icon: FolderOpen, hint: 'Pliki z nocnej zmiany' },
            { href: '/lab/audit-log', label: 'Dziennik zmian', icon: Shield, hint: 'Kto i co zmienił w panelu' },
        ],
    },
]

const matches = (pathname: string, href: string) => pathname === href || (href !== '/lab' && pathname.startsWith(`${href}/`))

/** Sekcja, w której jest otwarta strona. Rzadsze narzędzia świecą jako „Pozostałe narzędzia”. */
export function activeSection(pathname: string): LabPage | undefined {
    const section = LAB_SECTIONS.find((s) => matches(pathname, s.href) || s.tabs?.some((t) => matches(pathname, t.href)))
    if (section) return section
    const tool = matches(pathname, TOOLS_PAGE.href) || LAB_TOOLS.some((g) => g.items.some((i) => matches(pathname, i.href)))
    return tool ? TOOLS_PAGE : undefined
}

/** Zakładki nad treścią, puste gdy sekcja ma jedną stronę. */
export function sectionTabs(pathname: string): { tabs: LabPage[]; active?: string } {
    const tabs = LAB_SECTIONS.find((s) => s.tabs?.some((t) => matches(pathname, t.href)))?.tabs ?? []
    return { tabs, active: tabs.find((t) => matches(pathname, t.href))?.href }
}

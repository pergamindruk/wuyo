// Oferta na stronie głównej i na /cennik. Kwoty brutto w groszach (sprzedawca zwolniony z VAT),
// zgodne z CENNIK.md część 3C. Druk (wizytówki, vouchery, naklejki…) czytamy z print-products.ts,
// żeby ceny nie rozjechały się z konfiguratorem na /druk.

import { PRINT_PRODUCTS, SOFT_TOUCH, priceFor, type PrintProductData } from "@/data/print-products";

/** Od kiedy obowiązuje cennik. Zmieniasz ceny: popraw datę tutaj i w LAST_CHANGED w app/sitemap.ts. */
export const PRICE_LIST_FROM = { pl: "25 grudnia 2026", en: "25 December 2026" };

const NBSP = "\u00a0";

/** 249900 → „2 499 zł” (twarde spacje, żeby kwota nie łamała się na dwie linie). */
export function formatPln(grosze: number): string {
    const zl = Math.round(grosze / 100);
    return `${String(zl).replace(/\B(?=(\d{3})+$)/g, NBSP)}${NBSP}zł`;
}

export const VAT_NOTE = "Wszystkie podane kwoty to ceny ostateczne (sprzedawca zwolniony z VAT).";

export const DELIVERY_FACTS = [
    "Od 1 sztuki bez minimum",
    "Darmowy podgląd przed drukiem",
    "Odbiór w Rzeszowie (po umówieniu) lub wysyłka",
    "Termin po uzgodnieniu zakresu prac",
];

// ─── Odzież ────────────────────────────────────────────────────────────────

export type ApparelTier = { name: string; spec: string; prices: [number, number, number] };

/** Progi: 1 szt. / od 5 szt. / od 20 szt. */
export const APPAREL_TIER_LABELS = ["1 szt.", "od 5 szt.", "od 20 szt."] as const;

export const APPAREL_TIERS: ApparelTier[] = [
    { name: "Koszulka", spec: "100% bawełna, 200 g/m²", prices: [9900, 8000, 6000] },
    { name: "Bluza z kapturem", spec: "320 g/m², miękka w środku", prices: [24900, 21000, 17000] },
];

export const APPAREL_EXTRAS = [
    { name: "Personalizacja (imię albo numer)", price: "+19 zł/szt." },
    { name: "Napisy flex/flock", price: "od 49 zł" },
    { name: "Haft (od 5 szt.)", price: "od 59 zł" },
];

/** Nadruk na odzieży klienta (model B). */
export const OWN_GARMENT = {
    small: 5900, // do A5
    large: 8900, // cały przód
    // Bez osobnej opłaty przygotowawczej: konkurencja jej nie bierze (badanie 18.12.2026),
    // a próba i ustawienie prasy są już w cenie 59/89 zł.
};

export const OWN_GARMENT_CLAUSE = [
    "Nadruk na Twojej odzieży robię od 1 sztuki. Przed przyjęciem proszę o zdjęcie metki ze składem i miejsca, gdzie ma być nadruk.",
    "Próba i ustawienie prasy pod Twój materiał są w cenie. Nie ma osobnej opłaty przygotowawczej, także przy jednej sztuce.",
    "Mogę odmówić nadruku na materiałach wysokiego ryzyka: impregnowanych, z powłoką silikonową lub wodoodporną, z nietypowymi domieszkami syntetyków, a także gdy szwy, zamki lub nity wypadają w polu nadruku. Odmowa nic nie kosztuje.",
    "Jeśli materiał budzi moje wątpliwości, mówię to przed startem i proponuję próbę na zapasowej sztuce albo w mało widocznym miejscu. Przy seriach zalecam 1 sztukę zapasową. Jeśli mimo mojego ostrzeżenia chcesz nadruk na takim materiale, robię go na Twoje ryzyko i za uzgodnioną cenę.",
    "Odpowiadam za błędy po mojej stronie, np. krzywo położony wzór albo złe ustawienie prasy: wtedy poprawiam nadruk albo oddaję wartość zniszczonej rzeczy. Nie odpowiadam za skutki właściwości samej tkaniny, o których uprzedziłem i na które się zgodziłeś (przebarwienie, skurcz, słabsza przyczepność na nieznanym materiale).",
];

export const OWN_GARMENT_CONFIRM =
    "Przed odbiorem ubrań wysyłam krótką wiadomość na WhatsApp albo e-mail z tymi zasadami. Wystarczy odpisać „OK”.";

// ─── Druk ──────────────────────────────────────────────────────────────────

function product(id: string): PrintProductData {
    const p = PRINT_PRODUCTS.find((x) => x.id === id);
    if (!p) throw new Error(`Brak produktu druku: ${id}`);
    return p;
}

export type PrintRow = { name: string; qty: string; fileOnly: number; withDesign: number };

/** Wiersze tabeli „Mam gotowy plik” / „Potrzebuję projektu” (grosze). */
export function printRows(): PrintRow[] {
    const ids = ["wizytowki", "vouchery", "naklejki", "ulotki", "magnesy", "koperty"];
    return ids.flatMap((id) => {
        const p = product(id);
        const row = (name: string, finish?: string) =>
            p.variants
                .filter((v) => v.priceNum > 0)
                .map((v) => ({
                    name,
                    qty: v.qty,
                    fileOnly: priceFor(p, v, false, finish) * 100,
                    withDesign: priceFor(p, v, true, finish) * 100,
                }));
        // Soft-touch ma własne ceny, więc dostaje osobne wiersze.
        if (!p.finishes) return row(p.name);
        return [...row(`${p.name}, laminat mat albo błysk`), ...row(`${p.name}, laminat ${SOFT_TOUCH}`, SOFT_TOUCH)];
    });
}

function variantPrices(id: string, index = 0) {
    const p = product(id);
    const v = p.variants[index];
    return { qty: v.qty, fileOnly: priceFor(p, v, false) * 100, withDesign: priceFor(p, v, true) * 100 };
}

export const BUSINESS_CARDS = variantPrices("wizytowki"); // 50 szt.: 99 / 298
/** Pakiet: 100 szt. mat albo błysk z projektem, 299 zł. */
export const BUSINESS_CARDS_100 = variantPrices("wizytowki", 1);
export const VOUCHERS = variantPrices("vouchery"); // 50 szt.: 139 / 359
export const STICKERS = variantPrices("naklejki"); // 50 szt.: 119 / 279

// ─── Pakiety łączone ──────────────────────────────────────────────────────

export type ComboPackage = {
    id: string;
    name: string;
    forWho: string;
    items: string[];
    price: number;
    /** Suma tych samych pozycji kupowanych osobno (grosze). */
    separately: number;
    bridge?: boolean;
};

export const COMBO_PACKAGES: ComboPackage[] = [
    {
        id: "start-punktu",
        name: "Start Punktu / Salonu",
        forWho: "Otwierasz salon, gabinet albo punkt usługowy.",
        items: ["100 wizytówek z projektem i drukiem", "50 voucherów podarunkowych w tym samym stylu", "Pliki produkcyjne zostają u Ciebie"],
        price: 57900,
        separately: BUSINESS_CARDS_100.withDesign + VOUCHERS.withDesign, // 299 + 359
    },
    {
        id: "ekipa-w-terenie",
        name: "Ekipa w Terenie",
        forWho: "Ekipa jeździ do klientów i ma wyglądać jak jedna firma.",
        items: ["5 koszulek 200 g/m² z Twoim logo", "100 wizytówek z projektem i drukiem", "Podgląd nadruku przed realizacją"],
        price: 62900,
        separately: 5 * APPAREL_TIERS[0].prices[1] + BUSINESS_CARDS_100.withDesign, // 5 × 80 + 299
    },
    {
        id: "firma-w-sieci",
        name: "Firma w Sieci",
        forWho: "Chcesz, żeby klient znalazł Cię w Google i miał wizytówkę w ręku.",
        items: ["Strona One-Page (domena i serwer na pierwszy rok w cenie)", "100 wizytówek z projektem i drukiem", "Kod QR na wizytówce prowadzący do strony"],
        price: 289900,
        separately: 269900 + BUSINESS_CARDS_100.withDesign, // strona 2 699 + 299
        bridge: true,
    },
];

// ─── Grafika ───────────────────────────────────────────────────────────────

/** Menu restauracyjne (decyzja właściciela 25.12.2026). Jedno źródło dla /druk, /cennik i czatu, kwoty w groszach. */
export const MENU_PRICES = { design: 34900, withPrint: 49900 };

export const DESIGN_ROWS = [
    { name: "Logo i podstawowa identyfikacja", note: "3 kierunki do wyboru, pliki do druku i internetu", price: "od 1 299 zł" },
    { name: "Projekt ulotki", price: "od 239 zł" },
    { name: "Projekt menu A4", note: `sam projekt; projekt z drukiem od ${formatPln(MENU_PRICES.withPrint)}`, price: formatPln(MENU_PRICES.design) },
    { name: "Projekt plakatu", price: "439 zł" },
    { name: "Projekt baneru do 3 m²", note: "sam projekt i plik do dowolnej drukarni, większe formaty 489–809 zł", price: "od 439 zł" },
    { name: "Projekt roll-upu", note: "sam projekt i plik do druku", price: "409 zł" },
    { name: "Skład baneru z Twoich materiałów", note: "gdy masz logo, zdjęcia i gotowe teksty", price: "od 329 zł" },
    { name: "Grafiki do sieci i mediów społecznościowych", note: "pojedyncza grafika 189 zł, 4 grafiki 649 zł", price: "od 189 zł" },
    { name: "Wektoryzacja / poprawka pliku", note: "przerysowanie starego logo do wektora, przygotowanie pliku do druku", price: "od 149 zł" },
];

export const HOURLY_RATE = "169 zł";

// ─── Strony WWW ────────────────────────────────────────────────────────────

export const WEBSITES = [
    { name: "Strona One-Page", price: "od 2 699 zł", note: "Jedna przewijana strona: oferta, realizacje, kontakt. Domena i serwer na pierwszy rok w cenie." },
    { name: "Strona firmowa (do 5 podstron)", price: "3 999 zł", note: "Osobne podstrony usług, pod Google i telefon. Next.js albo WordPress." },
];

/** Po pierwszym roku: bez abonamentu (abonamenty opieki wycofane 21.12.2026). */
export const AFTER_FIRST_YEAR = [
    {
        name: "Domena i serwer",
        price: "po kosztach operatora",
        note: "Przedłużam je za Ciebie albo przepisuję na Ciebie. Płacisz według stawek wybranego operatora, bez mojej marży.",
    },
    {
        name: "Drobne zmiany",
        price: "wycena przed pracą",
        note: "Nowe godziny, numer, zdjęcie albo cennik. Kwotę podaję przed startem, bez stałej opłaty co miesiąc.",
    },
];

// ─── FAQ cennika ───────────────────────────────────────────────────────────

export const PRICING_FAQ = [
    {
        q: "Ile trwa realizacja?",
        a: "Termin potwierdzam po uzgodnieniu zakresu prac. Konkretną datę podaję przy zamówieniu, bo zależy od projektu, nakładu i kolejki.",
    },
    {
        q: "Jak dostarczyć plik albo pomysł?",
        a: "Na WhatsApp albo mailem. Gotowy plik najlepiej jako PDF, wektor albo duży PNG. Bez pliku wystarczy szkic albo dwa zdania opisu.",
    },
    {
        q: "Gdzie odebrać zamówienie?",
        a: "Pracownia jest za Rzeszowem, a gotowe zamówienia przywożę do Rzeszowa, odbiór umawiamy w wiadomości. Mogę też wysłać kurierem albo do paczkomatu.",
    },
    {
        q: "Jak wygląda płatność i dokument sprzedaży?",
        a: "Ceny są cenami brutto, sprzedawca zwolniony z VAT. Płacisz przelewem: przy drobnych zamówieniach całość przed realizacją, przy większych 50% zaliczki na start i resztę przy odbiorze. Osoba prywatna dostaje potwierdzenie sprzedaży, firma fakturę bez VAT.",
    },
];

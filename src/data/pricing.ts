import { CARD } from "@/data/price-tokens";
import { NEXT_PRINT_DISCOUNT_FROM_GROSZE, NEXT_PRINT_DISCOUNT_PERCENT } from "@/lib/shop/config";
// Widełki cenowe pojedynczych usług. Pakiety jednorazowe (Marka Mini, Marka Start,
// Firma w Internecie, Pełny Start) i abonamenty opieki (Opieka Strony, Widoczność i Opieka,
// Stały Opiekun) wycofane 21.12.2026: każdą usługę wyceniamy osobno, bez abonamentu.
// Źródło: CENNIK.md w katalogu głównym repo — to jedyny obowiązujący cennik.
// Kwoty brutto, czyli do zapłaty (CENNIK.md, część 3C).
// Nie zmieniaj kwot bez równoległej zmiany w CENNIK.md.

export interface PriceRangeGroup {
    title: string;
    note: string;
    items: { name: string; price: string }[];
}

// ─── Widełki cenowe (widok publiczny) ──────────────────────────────────────────
// Klient widzi tylko zakresy. Pełny cennik pozycja po pozycji siedzi w CENNIK.md
// w katalogu głównym repo i służy wyłącznie do wyceny konkretnego zlecenia.

export const priceRanges: PriceRangeGroup[] = [
    {
        title: "Projekt graficzny",
        note: "Sam projekt. Druk liczony osobno. Masz gotowe logo, zdjęcia i teksty? To skład, a nie projekt, więc taniej.",
        items: [
            { name: "Logo i identyfikacja wizualna", price: "1 299 – 1 699 zł" },
            { name: "Materiały do druku (wizytówka, ulotka, plakat, menu)", price: "199 – 599 zł" },
            { name: "Projekt reklamy zewnętrznej (baner, roll-up, szyld)", price: "409 – 809 zł" },
            { name: "Skład baneru z kompletnych materiałów", price: "od 329 zł" },
            { name: "Opakowania i etykiety", price: "od 229 zł" },
            { name: "Grafiki do mediów społecznościowych", price: "119 – 1 669 zł" },
            { name: "Skład z Twoich gotowych materiałów", price: "od 249 zł" },
        ],
    },
    {
        title: "Druk i papeteria",
        note: `Sam druk z gotowego pliku. Z projektem: wizytówki od ${CARD.d50} zł (100 szt. ${CARD.d100} zł), ulotki od 519 zł, naklejki od 279 zł. Przy zamówieniu od ${NEXT_PRINT_DISCOUNT_FROM_GROSZE / 100} zł każdy kolejny produkt druku jest ${NEXT_PRINT_DISCOUNT_PERCENT}% taniej, poza pakietami.`,
        items: [
            { name: "Wizytówki laminowane, sam druk (50–1000 szt.)", price: `${CARD.f50} – ${CARD.s1000} zł` },
            { name: "Ulotki A5, sam druk (50–300 szt.)", price: "149 – 449 zł" },
            { name: "Naklejki i etykiety, sam druk (50–200 szt.)", price: "119 – 289 zł" },
            { name: "Vouchery, magnesy, koperty", price: "89 – 469 zł" },
            { name: "Plakaty", price: "od 39 zł / szt." },
        ],
    },
    {
        title: "Odzież z nadrukiem",
        note: "DTF, pełny kolor, bez minimum. Od jednej sztuki.",
        items: [
            { name: "Koszulki", price: "60 – 99 zł / szt." },
            { name: "Bluzy", price: "170 – 249 zł / szt." },
            { name: "Nadruk na Twojej odzieży", price: "od 59 zł" },
        ],
    },
    {
        title: "Strony internetowe",
        note: "Next.js, SEO lokalne, dopracowana wersja mobilna. Domena i serwer na pierwszy rok w cenie. Po roku przedłużenie domeny i serwera po kosztach, drobne zmiany wyceniam osobno. Bez abonamentu.",
        items: [
            { name: "Strona jednostronicowa (one-page)", price: "od 2 699 zł" },
            { name: "Strona firmowa do 5 podstron", price: "3 999 zł" },
            { name: "Sklep internetowy", price: "od 8 489 zł" },
        ],
    },
];

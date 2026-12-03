// Dane cennika — sekcja pakietów (jednorazowo + abonament).
// Źródło: CENNIK.md w katalogu głównym repo — to jedyny obowiązujący cennik.
// Kwoty brutto, czyli do zapłaty (CENNIK.md, część 3C).
// Nie zmieniaj kwot bez równoległej zmiany w CENNIK.md.

export interface PricingCardData {
    eyebrow: string;
    name: string;
    tagline: string;
    price: string;
    priceSuffix: string;
    /** Ile to samo kosztuje kupowane osobno, np. "2 616 zł". Opcjonalne. */
    listPrice?: string;
    /** Różnica na korzyść klienta, np. "777 zł". Renderowana obok listPrice. */
    saving?: string;
    features: string[];
    delivery: string;
    cta: string;
    highlighted: boolean;
    badge?: string;
}

export interface PricingGroupData {
    id: string;
    tabLabel: string;
    heading: string;
    subheading: string;
    cards: PricingCardData[];
}

export const sectionHeader = {
    eyebrow: "Cennik",
    title: "Przejrzysty cennik. Wiesz, ile zapłacisz, zanim zadzwonisz.",
    subtitle:
        "Marka, strona i stała opieka dla firm z Rzeszowa i okolic. Ceny znasz od początku, bez ukrytych kosztów i dopłat po drodze.",
};

// Linijka à la carte — kwoty wyróżnione w komponencie.
export const aLaCarte = {
    siteFrom: "2 449 zł",
    logoFrom: "1 099 zł",
};

export const perks = [
    { title: "Jawne ceny", desc: "Wiesz, ile zapłacisz, zanim w ogóle zadzwonisz." },
    { title: "Strona robiona indywidualnie", desc: "Nie składana z gotowego szablonu." },
    { title: "Lokalnie w Rzeszowie", desc: "Możliwe spotkanie na żywo, nie tylko mailem." },
    { title: "Stała opieka po wdrożeniu", desc: "Nie zostajesz sam ze stroną." },
];

export const pricingFaqs = [
    {
        q: "Jak wygląda płatność?",
        a: "Zaliczka na start, reszta po akceptacji projektu. Abonament płacisz z góry za dany miesiąc.",
    },
    {
        q: "Czyje są prawa do projektu?",
        a: "Po opłaceniu przekazuję pełne prawa majątkowe i pliki źródłowe. Projekt jest Twój.",
    },
    {
        q: "Ile poprawek jest w cenie?",
        a: "Dopracowujemy wybrany kierunek, aż zaakceptujesz projekt. Zmiana koncepcji po jej akceptacji albo rozszerzenie ustalonego zakresu wymaga osobnej wyceny.",
    },
    {
        q: "Chcę tylko stronę albo tylko logo. Da się?",
        a: "Tak. Strona indywidualna od 2 449 zł, logo od 1 099 zł. Napisz po wycenę.",
    },
    {
        q: "Czy mogę zrezygnować z abonamentu?",
        a: "Tak, w każdej chwili z miesięcznym wyprzedzeniem. Bez zobowiązań na rok.",
    },
];

export const finalCta = {
    title: "Nie wiesz, który pakiet pasuje do Twojej firmy?",
    text: "Napisz w dwóch zdaniach, czym się zajmujesz. Odpiszę, który pakiet Ci pasuje, i podam wycenę. Bez zobowiązań.",
    button: "Napisz po wycenę",
};

export const pricingGroups: PricingGroupData[] = [
    {
        id: "jednorazowo",
        tabLabel: "Jednorazowo",
        heading: "Wystartuj z marką i stroną",
        subheading: "Jednorazowy projekt pod klucz. Płacisz raz, zostaje na lata.",
        cards: [
            {
                eyebrow: "Testujesz pomysł, chcesz zacząć tanio",
                name: "Marka Mini",
                tagline:
                    "Najmniejszy krok, żeby przestać działać bez logo i wizytówki w ręce.",
                price: "1 349 zł",
                priceSuffix: "jednorazowo",
                listPrice: "1 538 zł",
                saving: "189 zł",
                features: [
                    "Dokładny brief na starcie, żeby pierwsza koncepcja logo trafiła od razu. Do tego 2 zapasowe kierunki",
                    "Logo w 3 wersjach: pozioma, pionowa, mono",
                    "100 wizytówek: projekt dwustronny i druk",
                    "Pełne prawa do projektu i pliki źródłowe",
                ],
                delivery: "Czas realizacji: 5–7 dni roboczych",
                cta: "Zacznij od mini",
                highlighted: false,
            },
            {
                eyebrow: "Nowe firmy, rzemiosło, usługi lokalne",
                name: "Marka Start",
                tagline:
                    "Wszystko, czego nowa firma potrzebuje, żeby od pierwszego dnia wyglądać poważnie.",
                price: "1 839 zł",
                priceSuffix: "jednorazowo",
                listPrice: "2 616 zł",
                saving: "777 zł",
                features: [
                    "Dokładny brief na starcie, żeby pierwsza koncepcja logo trafiła od razu. Do tego 2 zapasowe kierunki",
                    "Logo w 3 wersjach: pozioma, pionowa, mono",
                    "Mini księga znaku: kolory, fonty, zasady użycia",
                    "150 wizytówek: projekt dwustronny i druk",
                    "Stopka mailowa gotowa do wklejenia",
                    "Pełne prawa do projektu i pliki źródłowe",
                ],
                delivery: "Czas realizacji: 7–10 dni roboczych",
                cta: "Zacznij od marki",
                highlighted: false,
            },
            {
                eyebrow: "Budowlanka, usługi, gabinety, warsztaty",
                name: "Firma w Internecie",
                tagline:
                    "Strona, która przynosi zapytania, a nie tylko ładnie wygląda.",
                price: "4 299 zł",
                priceSuffix: "jednorazowo",
                listPrice: "6 544 zł",
                saving: "2 245 zł",
                features: [
                    "Wszystko z pakietu Marka Start",
                    "Strona do 5 podstron, pisana od zera, bez szablonu",
                    "Domena i hosting na pierwszy rok w cenie",
                    "Formularz kontaktowy + mapa dojazdu",
                    "Dopracowana wersja mobilna",
                    "Podstawowe ustawienia pod Google na Rzeszów i okolice",
                    "Szkolenie: jak samemu zmienić treść na stronie",
                    "Pierwszy miesiąc opieki nad stroną w cenie",
                ],
                delivery: "Czas realizacji: 7–21 dni",
                cta: "Chcę taką stronę",
                highlighted: true,
                badge: "Najczęściej wybierany",
            },
            {
                eyebrow: "Firmy, które chcą być znalezione od razu",
                name: "Pełny Start",
                tagline:
                    "Marka, strona i widoczność w Google. Cały start pod klucz.",
                price: "7 259 zł",
                priceSuffix: "jednorazowo",
                listPrice: "10 200 zł",
                saving: "2 941 zł",
                features: [
                    "Wszystko z pakietu Firma w Internecie",
                    "Wizytówki 300 szt. zamiast 150 + ulotka A5",
                    "Szablony grafik pod social media",
                    "Wizytówka Google: założenie i pełne ustawienie",
                    "Plan na opinie: jak je zbierać i jak na nie odpowiadać",
                    "3 miesiące pełnej widoczności: prowadzenie Google, opinie, 5–6 grafik miesięcznie, raport",
                    "Priorytetowy czas realizacji",
                ],
                delivery: "Czas realizacji: 14–21 dni",
                cta: "Wystartuj kompleksowo",
                highlighted: false,
            },
        ],
    },
    {
        id: "abonament",
        tabLabel: "Abonament miesięczny",
        heading: "Stała opieka, żebyś nie został sam po wdrożeniu",
        subheading:
            "Wybierasz raz, działa co miesiąc. Rezygnacja w każdej chwili z miesięcznym wyprzedzeniem.",
        cards: [
            {
                eyebrow: "Masz już stronę i chcesz mieć spokój",
                name: "Opieka Strony",
                tagline:
                    "Twoja strona po prostu działa, a Ty nie musisz o niej myśleć.",
                price: "249 zł",
                priceSuffix: "/ miesiąc",
                features: [
                    "Strona działa non stop (serwer w cenie)",
                    "Pilnuję adresu strony, żeby nie wygasł",
                    "Robię kopie zapasowe. Jak coś padnie, przywracam",
                    "Chronię przed włamaniem i sprawdzam, czy strona żyje",
                    "1 h drobnych zmian w miesiącu (np. nowe godziny, numer)",
                ],
                delivery: "Odpisuję do 48h",
                cta: "Zadbaj o stronę",
                highlighted: false,
            },
            {
                eyebrow: "Chcesz, żeby klienci Cię znajdowali i dzwonili",
                name: "Widoczność i Opieka",
                tagline:
                    "Strona pod opieką + jesteś widoczny w Google, gdy ktoś szuka takiej firmy jak Twoja.",
                price: "849 zł",
                priceSuffix: "/ miesiąc",
                features: [
                    "Wszystko z Opieki Strony (strona działa i jest chroniona)",
                    "Prowadzę Twoją wizytówkę w Google i na Mapach",
                    "Pomagam zbierać opinie i odpowiadam na recenzje za Ciebie",
                    "5–6 gotowych grafik / postów miesięcznie",
                    "Co miesiąc krótko: co zrobiłem i co to dało",
                ],
                delivery: "Odpisuję do 48h",
                cta: "Chcę być widoczny",
                highlighted: true,
                badge: "Najczęściej wybierany",
            },
            {
                eyebrow: "Potrzebujesz grafiki co tydzień, nie co pół roku",
                name: "Stały Opiekun",
                tagline:
                    "Masz grafika i marketing na stałe, bez zatrudniania kogokolwiek i bez czekania w kolejce.",
                price: "1 589 zł",
                priceSuffix: "/ miesiąc",
                features: [
                    "Wszystko z Widoczności i Opieki",
                    "Grafika bez limitu pozycji: posty, banery, ulotki, oferty",
                    "Prowadzę Twoje media społecznościowe, a nie tylko projektuję",
                    "Jesteś pierwszy w kolejce: Twoje rzeczy robię najpierw",
                    "Co miesiąc rozmawiamy: co działa, co zmieniamy",
                ],
                delivery: "Odpisuję do 48h, priorytet",
                cta: "Zacznij abonament",
                highlighted: false,
            },
        ],
    },
];

// Płaska lista + helper do prefillu formularza kontaktowego (?pakiet=NAZWA).
export const allPricingCards: PricingCardData[] = pricingGroups.flatMap((g) => g.cards);

export function findPricingCard(name: string): PricingCardData | undefined {
    return allPricingCards.find((c) => c.name === name);
}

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
            { name: "Logo i identyfikacja wizualna", price: "1 099 – 1 839 zł" },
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
        note: "Sam druk z gotowego pliku. Z projektem: wizytówki od 369 zł, ulotki od 519 zł, naklejki od 279 zł. Zamawiasz 2 lub więcej produktów? Każdy kolejny jest 15% taniej.",
        items: [
            { name: "Wizytówki, sam druk (50–300 szt.)", price: "129 – 369 zł" },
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
        note: "Next.js, SEO lokalne, dopracowana wersja mobilna. Domena i hosting na pierwszy rok w cenie. Zakres, liczba podstron i funkcje są ustalane w ofercie; nowe podstrony i funkcje wyceniamy osobno.",
        items: [
            { name: "Strona jednostronicowa (one-page)", price: "od 2 449 zł" },
            { name: "Strona firmowa do 5 podstron", price: "3 679 zł" },
            { name: "Sklep internetowy", price: "od 8 489 zł" },
            { name: "Stała opieka miesięczna", price: "249 – 1 589 zł / mc" },
        ],
    },
];

// Katalog sklepu /sklep. Kwoty w groszach, brutto, czyli tyle, ile płaci klient (CENNIK.md, część 3B i 3C).
// Druk bierze ceny z @/data/print-products, odzież z @/data/offer, żeby sklep nie rozjechał się z resztą strony.
// Bez marek i modeli odzieży (decyzja właściciela): podajemy tylko skład i gramaturę.

import { APPAREL_TIERS, COMBO_PACKAGES, OWN_GARMENT } from "@/data/offer";
import { CARD } from "@/data/price-tokens";
import { PRINT_PRODUCTS, designFeeFor, printPriceFor } from "@/data/print-products";

export type ShopCategoryId = "bluzy" | "koszulki" | "druk" | "vouchery";

export type ShopCategory = {
    id: ShopCategoryId;
    label: string;
    heading: string;
    intro: string;
    seoTitle: string;
    seoDescription: string;
};

export const SHOP_CATEGORIES: ShopCategory[] = [
    {
        id: "bluzy",
        label: "Bluzy",
        heading: "Bluzy z Twoim nadrukiem",
        intro: "Gruba bluza z kapturem, 320 g/m². Jedna sztuka na prezent albo dwadzieścia dla ekipy, cena za sztukę spada od 5 sztuk.",
        seoTitle: "Bluzy z własnym nadrukiem, od 1 sztuki",
        seoDescription: "Bluza z kapturem 320 g/m² z Twoim nadrukiem: 249 zł, od 5 sztuk 210 zł, od 20 sztuk 170 zł. Wgraj wzór i zobacz go na bluzie.",
    },
    {
        id: "koszulki",
        label: "Koszulki",
        heading: "Koszulki z Twoim nadrukiem",
        intro: "Koszulka 200 g/m² ze 100% bawełny, nadruk w pełnym kolorze. Liczba kolorów we wzorze nie zmienia ceny.",
        seoTitle: "Koszulki z własnym nadrukiem, od 1 sztuki",
        seoDescription: "Koszulka 200 g/m², 100% bawełna, z Twoim nadrukiem: 99 zł, od 5 sztuk 80 zł, od 20 sztuk 60 zł. Rozmiary od XS do 5XL.",
    },
    {
        id: "druk",
        label: "Druk",
        heading: "Druk dla firmy",
        intro: "Wizytówki, ulotki, naklejki i plakaty w małych nakładach. Każdy plik oglądam przed drukiem ja, a nie automat.",
        seoTitle: "Druk dla firm: wizytówki, ulotki, naklejki",
        seoDescription: `Wizytówki z laminatem od ${CARD.f50} zł, naklejki od 119 zł, ulotki A5 od 149 zł. Małe nakłady od 50 sztuk, z projektem albo z Twojego pliku.`,
    },
    {
        id: "vouchery",
        label: "Vouchery",
        heading: "Vouchery i koperty",
        intro: "Bon, który wygląda jak prezent. Laminowany voucher i pasująca koperta z nadrukiem dla salonu, gabinetu albo pracowni.",
        seoTitle: "Vouchery podarunkowe dla firm, druk od 50 sztuk",
        seoDescription: "Laminowane vouchery od 139 zł za 50 sztuk i koperty z nadrukiem od 89 zł. Z Twojego pliku albo z projektem.",
    },
];

export function getCategory(id: string): ShopCategory | undefined {
    return SHOP_CATEGORIES.find((c) => c.id === id);
}

// ─── Opcje odzieży ─────────────────────────────────────────────────────────

/** Kolory: przed startem sprawdź w hurtowni, czy Twoje modele są w każdym z nich. */
export const GARMENT_COLORS = [
    { id: "czarny", label: "Czarny", hex: "#1a1a19", light: false },
    { id: "grafit", label: "Grafit", hex: "#56585d", light: false },
    { id: "granatowy", label: "Granatowy", hex: "#1c2a52", light: false },
    { id: "bialy", label: "Biały", hex: "#f3f3f1", light: true },
    { id: "ecru", label: "Ecru", hex: "#e6dcc6", light: true },
] as const;

export type GarmentColorId = (typeof GARMENT_COLORS)[number]["id"];

export function garmentColor(id: string | undefined) {
    return GARMENT_COLORS.find((c) => c.id === id);
}

export const PLACEMENTS = [
    { id: "przod", label: "Przód", hint: "duży wzór na środku" },
    { id: "piers", label: "Lewa pierś", hint: "małe logo" },
    { id: "plecy", label: "Plecy", hint: "duży wzór" },
] as const;

export type PlacementId = (typeof PLACEMENTS)[number]["id"];

/** Wymiary orientacyjne na płasko, w cm: a = szerokość pod pachami, b = długość od ramienia. */
export type SizeRow = { size: string; a: number; b: number };

export const SIZE_TABLES: Record<"koszulka" | "bluza", SizeRow[]> = {
    koszulka: [
        { size: "XS", a: 43, b: 68 }, { size: "S", a: 47, b: 70 }, { size: "M", a: 51, b: 72 },
        { size: "L", a: 55, b: 74 }, { size: "XL", a: 59, b: 76 }, { size: "XXL", a: 64, b: 78 },
    ],
    bluza: [
        { size: "S", a: 52, b: 71 }, { size: "M", a: 56, b: 73 }, { size: "L", a: 60, b: 75 },
        { size: "XL", a: 64, b: 77 }, { size: "XXL", a: 69, b: 79 },
    ],
};

// ─── Produkty ──────────────────────────────────────────────────────────────

export type GalleryImage = {
    src: string;
    alt: string;
    label: string;
    /** Zdjęcie na tle (wypełnia kafel), a nie wycięty przedmiot. */
    cover?: boolean;
};

export type PriceTier = { from: number; unit: number };
export type PrintVariantOption = {
    id: string;
    price: number;
    designFee: number;
    /** Wykończenia droższe niż standard (grosze). */
    byFinish?: Partial<Record<string, { price: number; designFee: number }>>;
    /** Pakiet z projektem przy standardowym laminacie: bez rabatu na kolejny druk. */
    isPackage?: boolean;
};

/** Cena druku i projektu przy wybranym wykończeniu. */
export function variantAt(v: PrintVariantOption, finish?: string): { price: number; designFee: number } {
    return (finish ? v.byFinish?.[finish] : undefined) ?? v;
}
export type PrintExtra = { id: string; label: string; hint: string; percent: number };
export type UnitFormat = { id: string; label: string; unit: number };

type ProductBase = {
    id: string;
    slug: string;
    name: string;
    /** Krótka nazwa do koszyka i maila. */
    shortName: string;
    categories: ShopCategoryId[];
    kicker: string;
    badge?: string;
    /** Opis na kaflu. */
    short: string;
    image: string;
    imageAlt: string;
    gallery: GalleryImage[];
    ticks: string[];
    description: string[];
    specs: [string, string][];
    care?: string[];
    seoTitle: string;
    seoDescription: string;
    related: string[];
};

export type ApparelProduct = ProductBase & {
    kind: "apparel";
    garment: "koszulka" | "bluza";
    tiers: PriceTier[];
    colors: GarmentColorId[];
    sizes: string[];
};
export type OwnGarmentProduct = ProductBase & { kind: "own-garment"; areas: UnitFormat[] };
export type PrintShopProduct = ProductBase & {
    kind: "print";
    variants: PrintVariantOption[];
    finishes?: readonly string[];
    extras?: PrintExtra[];
};
export type UnitProduct = ProductBase & { kind: "unit"; formats: UnitFormat[]; designFee: number | null; maxQuantity: number };
export type BundleProduct = ProductBase & {
    kind: "bundle";
    price: number;
    separately: number;
    pieces: number;
    colors: GarmentColorId[];
    sizes: string[];
};
export type QuoteProduct = ProductBase & { kind: "quote"; priceNote: string; whatsapp: string };

export type ShopProduct = ApparelProduct | OwnGarmentProduct | PrintShopProduct | UnitProduct | BundleProduct | QuoteProduct;

const TIER_FROM = [1, 5, 20] as const;

function apparelTiers(name: string): PriceTier[] {
    const row = APPAREL_TIERS.find((t) => t.name === name);
    if (!row) throw new Error(`Brak progów cenowych: ${name}`);
    return row.prices.map((unit, i) => ({ from: TIER_FROM[i], unit }));
}

function printVariants(id: string): PrintVariantOption[] {
    const p = PRINT_PRODUCTS.find((x) => x.id === id);
    if (!p) throw new Error(`Brak produktu druku: ${id}`);
    return p.variants
        .filter((v) => v.priceNum > 0)
        .map((v) => ({
            id: v.qty,
            price: v.priceNum * 100,
            designFee: designFeeFor(p, v) * 100,
            ...(v.isPackage ? { isPackage: true } : {}),
            ...(v.byFinish
                ? {
                      byFinish: Object.fromEntries(
                          Object.keys(v.byFinish).map((f) => [f, { price: printPriceFor(v, f) * 100, designFee: designFeeFor(p, v, f) * 100 }])
                      ),
                  }
                : {}),
        }));
}

const finishesOf = (id: string) => PRINT_PRODUCTS.find((p) => p.id === id)?.finishes;

function posterFormats(): UnitFormat[] {
    return printVariants("plakaty").map((v) => ({ id: v.id, label: v.id, unit: v.price }));
}

const crew = COMBO_PACKAGES.find((p) => p.id === "ekipa-w-terenie");
if (!crew) throw new Error("Brak zestawu Ekipa w Terenie w offer.ts");

const CARE = [
    "Pierz na lewej stronie, w 30°C.",
    "Bez wybielacza i bez suszarki bębnowej.",
    "Prasuj na lewej stronie, nigdy po samym nadruku.",
    "Pierwsze pranie najwcześniej dobę po odebraniu.",
];

const FILE_SPEC: [string, string] = ["Plik", "PDF, PNG, JPG albo TIFF, do 25 MB"];
const APPAREL_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL"];

export const SHOP_PRODUCTS: ShopProduct[] = [
    {
        kind: "apparel",
        id: "bluza",
        slug: "bluza-z-nadrukiem",
        name: "Bluza Premium 320 g/m²",
        shortName: "Bluza Premium 320 g/m²",
        categories: ["bluzy"],
        kicker: "Bluza z kapturem",
        badge: "Od 1 sztuki",
        short: "Gruba bluza z kapturem i miękkim środkiem. Twój wzór w pełnym kolorze.",
        image: "/sklep/bluza.webp",
        imageAlt: "Czarna bluza z kapturem z napisem Twój nadruk",
        garment: "bluza",
        tiers: apparelTiers("Bluza z kapturem"),
        colors: ["czarny", "grafit", "granatowy", "ecru"],
        sizes: ["S", "M", "L", "XL", "XXL"],
        gallery: [
            { src: "/sklep/bluza-zblizenie-nadruk.webp", alt: "Zbliżenie nadruku na czarnej bluzie", label: "Nadruk", cover: true },
            { src: "/sklep/bluza-zblizenie-kaptur.webp", alt: "Kaptur czarnej bluzy", label: "Kaptur", cover: true },
            { src: "/sklep/bluza-zblizenie-kieszen.webp", alt: "Kieszeń, ściągacz i mankiet bluzy", label: "Kieszeń", cover: true },
            { src: "/realizacje/bluza-czystagablota.webp", alt: "Zielona bluza z logo Czysta Gablota, realizacja WUYO", label: "Realizacja", cover: true },
        ],
        ticks: ["Nadruk w pełnym kolorze", "320 g/m², miękka w środku", "Podgląd przed drukiem"],
        description: [
            "Bluza, którą nosi się od października do kwietnia. Ma 320 g/m², więc trzyma kształt i nie prześwituje, a środek jest miękki.",
            "Wgraj logo, zdjęcie albo napis i od razu zobacz go na bluzie. Przed drukiem sprawdzam plik i wysyłam Ci podgląd do akceptacji.",
        ],
        specs: [
            ["Materiał", "65% bawełna, 35% poliester"],
            ["Gramatura", "320 g/m²"],
            ["Krój", "klasyczny, unisex, z kapturem i kieszenią"],
            ["Rozmiary", "S do XXL"],
            ["Nadruk", "DTF w pełnym kolorze, jedno miejsce w cenie, drugie +25 zł za sztukę"],
            FILE_SPEC,
        ],
        care: CARE,
        seoTitle: "Bluza z własnym nadrukiem 320 g/m²",
        seoDescription: "Bluza z kapturem 320 g/m² z Twoim nadrukiem. 249 zł za sztukę, od 5 sztuk 210 zł, od 20 sztuk 170 zł. Wgraj wzór i zobacz go na bluzie.",
        related: ["koszulka", "wlasna-odziez", "zestaw-ekipa"],
    },
    {
        kind: "apparel",
        id: "koszulka",
        slug: "koszulka-z-nadrukiem",
        name: "Koszulka Heavy 200 g/m²",
        shortName: "Koszulka Heavy 200 g/m²",
        categories: ["koszulki"],
        kicker: "Koszulka",
        badge: "Od 1 sztuki",
        short: "Gęsta bawełna, która po praniu dalej wygląda jak koszulka. Nadruk w cenie.",
        image: "/sklep/koszulka.webp",
        imageAlt: "Czarna koszulka z napisem Twój nadruk",
        garment: "koszulka",
        tiers: apparelTiers("Koszulka"),
        colors: ["czarny", "bialy", "grafit", "granatowy", "ecru"],
        sizes: APPAREL_SIZES,
        gallery: [
            { src: "/sklep/koszulka-zblizenie-nadruk.webp", alt: "Zbliżenie nadruku na czarnej koszulce", label: "Nadruk", cover: true },
            { src: "/sklep/koszulka-zblizenie-dekolt.webp", alt: "Dekolt koszulki ze ściągaczem", label: "Dekolt", cover: true },
            { src: "/realizacje/blog-nadruk-na-koszulki-dtf-czy-sitodruk.webp", alt: "Koszulka z kolorowym nadrukiem przy prasie", label: "Prasa", cover: true },
            { src: "/realizacje/cg-tshirt.webp", alt: "Zielona koszulka i metka Czysta Gablota, realizacja WUYO", label: "Realizacja", cover: true },
        ],
        ticks: ["100% bawełna, 200 g/m²", "Rozmiary XS do 5XL", "Podgląd przed drukiem"],
        description: [
            "Koszulka 200 g/m² ze 100% bawełny. Cienkie koszulki po kilku praniach rozciągają się i tracą kształt, ta zostaje taka, jaka była.",
            "Wgraj logo, zdjęcie albo napis i zobacz go na koszulce. Liczba kolorów we wzorze nie zmienia ceny.",
        ],
        specs: [
            ["Materiał", "100% bawełna"],
            ["Gramatura", "200 g/m²"],
            ["Krój", "klasyczny, unisex"],
            ["Rozmiary", "XS do 5XL"],
            ["Nadruk", "DTF w pełnym kolorze, jedno miejsce w cenie, drugie +25 zł za sztukę"],
            FILE_SPEC,
        ],
        care: CARE,
        seoTitle: "Koszulka z własnym nadrukiem 200 g/m²",
        seoDescription: "Koszulka 200 g/m², 100% bawełna, z Twoim nadrukiem w pełnym kolorze. 99 zł, od 5 sztuk 80 zł, od 20 sztuk 60 zł. Rozmiary XS do 5XL.",
        related: ["bluza", "wlasna-odziez", "zestaw-ekipa"],
    },
    {
        kind: "quote",
        id: "polo-haft",
        slug: "polo-z-haftem",
        name: "Polo firmowe z haftem",
        shortName: "Polo firmowe z haftem",
        categories: ["koszulki"],
        kicker: "Odzież firmowa",
        badge: "Od 5 sztuk",
        short: "Koszulka polo z wyszytym logo. Do biura, na recepcję i na targi.",
        image: "/sklep/polo.webp",
        imageAlt: "Czarna koszulka polo z wyhaftowanym logo i szpulką złotej nici",
        priceNote: "Cena do uzgodnienia",
        whatsapp: "Dzień dobry, proszę o wycenę polo z haftem. Liczba sztuk: , rozmiary: , kolor: ",
        gallery: [],
        ticks: ["Haft trzyma się latami", "Od 5 sztuk", "Cena do uzgodnienia"],
        description: [
            "Haft to wzór wyszyty nicią. Wygląda elegancko i znosi częste pranie, dlatego dobrze pasuje do polówek, czapek i odzieży roboczej.",
            "Cena zależy od wielkości logo i liczby sztuk, więc każde zamówienie wyceniam osobno. Wyślij logo, a odpiszę z ceną za sztukę.",
        ],
        specs: [
            ["Znakowanie", "haft komputerowy"],
            ["Najmniejsze zamówienie", "5 sztuk"],
            ["Najlepsze miejsce", "lewa pierś, małe logo"],
            ["Cena haftu", "do uzgodnienia, zależy od wielkości logo i liczby sztuk"],
        ],
        seoTitle: "Polo firmowe z haftem logo, od 5 sztuk",
        seoDescription: "Koszulki polo z wyszytym logo firmy, od 5 sztuk. Cena do uzgodnienia. Wyślij logo, odpiszę z ceną.",
        related: ["koszulka", "zestaw-ekipa", "wlasna-odziez"],
    },
    {
        kind: "print",
        id: "wizytowki",
        slug: "wizytowki",
        name: "Wizytówki z laminatem",
        shortName: "Wizytówki z laminatem",
        categories: ["druk"],
        kicker: "Druk firmowy",
        badge: "Od 50 sztuk",
        short: "Laminowane dwustronnie: błysk, mat albo aksamitny soft-touch.",
        image: "/sklep/wizytowki.webp",
        imageAlt: "Czarno-żółte wizytówki z logo i kodem QR",
        variants: printVariants("wizytowki"),
        finishes: finishesOf("wizytowki"),
        gallery: [
            { src: "/sklep/wizytowki-wzory.webp", alt: "Trzy wzory wizytówek WUYO", label: "Wzory" },
            { src: "/realizacje/memorial-wizytowki-hq.webp", alt: "Projekt wizytówek Memorial", label: "Memorial", cover: true },
            { src: "/realizacje/kribus-wizytowka-mockup.webp", alt: "Projekt wizytówek Kribus Studio", label: "Kribus", cover: true },
        ],
        ticks: ["Laminat w cenie", "Druk dwustronny", "Od 50 sztuk"],
        description: [
            "Wizytówka, która nie zagina się w portfelu po dwóch dniach. Laminat mat albo błysk jest w cenie, za soft-touch dopłacasz.",
            "Masz gotowy plik? Sprawdzę go przed drukiem. Nie masz? Zaznacz projekt, a zaprojektuję wizytówkę od zera.",
        ],
        specs: [
            ["Format", "85 × 55 mm"],
            ["Laminat", "dwustronny: błysk albo mat w cenie, soft-touch za dopłatą"],
            ["Druk", "dwustronny, pełny kolor"],
            FILE_SPEC,
        ],
        seoTitle: "Wizytówki z laminatem od 50 sztuk",
        seoDescription: "Wizytówki dwustronne z laminatem błysk, mat albo soft-touch. 50 sztuk 99 zł, 100 sztuk 139 zł. Z Twojego pliku albo z projektem.",
        related: ["ulotki", "naklejki", "vouchery"],
    },
    {
        kind: "print",
        id: "vouchery",
        slug: "vouchery",
        name: "Vouchery podarunkowe",
        shortName: "Vouchery podarunkowe",
        categories: ["vouchery", "druk"],
        kicker: "Vouchery i bony",
        badge: "Od 50 sztuk",
        short: "Laminowany bon dla salonu, gabinetu albo pracowni. Wygląda jak prezent.",
        image: "/sklep/vouchery.webp",
        imageAlt: "Czarny voucher w czarno-żółtej kopercie",
        variants: printVariants("vouchery"),
        gallery: [{ src: "/sklep/vouchery-para.webp", alt: "Dwa vouchery z miejscem na kwotę", label: "Vouchery" }],
        ticks: ["Laminat w cenie", "Miejsce na kwotę i datę", "Pasujące koperty"],
        description: [
            "Bon ma wyglądać jak prezent, a nie jak paragon z kasy. Na życzenie zostawiam puste pole na kwotę, imię albo datę ważności, dodaję perforację i numery.",
            "Do kompletu możesz wziąć koperty z nadrukiem w tym samym stylu.",
        ],
        specs: [
            ["Wykończenie", "laminat"],
            ["Format", "dowolny, np. DL albo A6"],
            ["Najmniejsze zamówienie", "50 sztuk"],
            FILE_SPEC,
        ],
        seoTitle: "Vouchery podarunkowe dla firm od 50 sztuk",
        seoDescription: "Laminowane vouchery i bony podarunkowe dla salonów i gabinetów. 50 sztuk 139 zł, 100 sztuk 229 zł. Z pliku albo z projektem.",
        related: ["koperty", "wizytowki", "ulotki"],
    },
    {
        kind: "print",
        id: "naklejki",
        slug: "naklejki",
        name: "Naklejki cięte po obrysie",
        shortName: "Naklejki cięte po obrysie",
        categories: ["druk"],
        kicker: "Naklejki i etykiety",
        badge: "Od 50 sztuk",
        short: "Naklejka w kształcie Twojego wzoru. Na produkt, laptop, auto albo paczkę.",
        image: "/sklep/naklejki.webp",
        imageAlt: "Naklejki wycięte po kształcie wzoru",
        variants: printVariants("naklejki"),
        extras: [
            { id: "wodoodporna", label: "Folia wodoodporna", hint: "na butelkę, kask, rower", percent: 25 },
            { id: "laminat", label: "Laminat", hint: "chroni przed ścieraniem", percent: 20 },
        ],
        gallery: [
            { src: "/sklep/naklejki-arkusz.webp", alt: "Zestaw ośmiu naklejek w różnych kształtach", label: "Kształty" },
            { src: "/realizacje/naklejka_Admar_Mockup.webp", alt: "Okrągła naklejka Admar, projekt WUYO", label: "Realizacja", cover: true },
        ],
        ticks: ["Cięcie po kształcie", "Druk foto w pełnym kolorze", "Od 50 sztuk"],
        description: [
            "Drukuję i wycinam u siebie, dlatego naklejka może mieć dowolny kształt: logo, postać, okrąg albo prostokąt.",
            "Na zewnątrz i na rzeczy, które mają kontakt z wodą, weź folię wodoodporną. Do pudełek i kopert wystarczy zwykła.",
        ],
        specs: [
            ["Cięcie", "po obrysie wzoru"],
            ["Wielkość", "ustalamy przed drukiem, najczęściej 4 do 6 cm"],
            ["Dopłaty", "folia wodoodporna +25%, laminat +20%"],
            FILE_SPEC,
        ],
        seoTitle: "Naklejki cięte po obrysie od 50 sztuk",
        seoDescription: "Naklejki z logo wycinane po kształcie. 50 sztuk 119 zł, 100 sztuk 189 zł, 200 sztuk 289 zł. Folia wodoodporna i laminat na życzenie.",
        related: ["arkusz-naklejek", "magnesy", "wizytowki"],
    },
    {
        kind: "print",
        id: "ulotki",
        slug: "ulotki-a5",
        name: "Ulotki A5 dwustronne",
        shortName: "Ulotki A5",
        categories: ["druk"],
        kicker: "Druk firmowy",
        short: "Dwie strony w pełnym kolorze. Mały nakład, więc nic nie zalega w szafie.",
        image: "/sklep/ulotki.webp",
        imageAlt: "Trzy ulotki z logo w czarnym i żółtym kolorze",
        variants: printVariants("ulotki"),
        gallery: [
            { src: "/realizacje/kribus-ulotka-a5-mockup.webp", alt: "Ulotka A5 Kribus Studio", label: "Kribus", cover: true },
            { src: "/realizacje/gama-ulotki-hq.webp", alt: "Ulotki Gama Ubezpieczenia", label: "Gama", cover: true },
        ],
        ticks: ["Druk dwustronny", "Pełny kolor", "Od 50 sztuk"],
        description: [
            "Ulotka na otwarcie, na ladę albo do paczki. Zamawiasz tyle, ile naprawdę rozdasz.",
            "Jeśli nie masz projektu, zaznacz tę opcję. Napiszę krótki tekst razem z Tobą i ułożę go tak, żeby dało się go przeczytać w kilka sekund.",
        ],
        specs: [
            ["Format", "A5, 148 × 210 mm"],
            ["Papier", "kreda 130 g/m²"],
            ["Druk", "dwustronny, pełny kolor"],
            ["Najmniejsze zamówienie", "50 sztuk"],
            FILE_SPEC,
        ],
        seoTitle: "Ulotki A5 dwustronne od 50 sztuk",
        seoDescription: "Ulotki A5 w pełnym kolorze, dwustronne. 50 sztuk 149 zł, 100 sztuk 239 zł, 300 sztuk 449 zł. Z pliku albo z projektem.",
        related: ["wizytowki", "plakaty", "vouchery"],
    },
    {
        kind: "bundle",
        id: "zestaw-ekipa",
        slug: "zestaw-ekipa-w-terenie",
        name: "Zestaw Ekipa w Terenie",
        shortName: "Zestaw Ekipa w Terenie",
        categories: ["koszulki", "druk"],
        kicker: "Zestaw dla firmy",
        badge: "90 zł taniej niż osobno",
        short: "5 koszulek z logo i 100 wizytówek z projektem. Ekipa wygląda jak jedna firma.",
        image: "/sklep/zestaw-ekipa.webp",
        imageAlt: "Trzy czarne koszulki z logo i wizytówki",
        price: crew.price,
        separately: crew.separately,
        pieces: 5,
        colors: ["czarny", "bialy", "grafit", "granatowy"],
        sizes: APPAREL_SIZES,
        gallery: [{ src: "/pakiety/ekipa.webp", alt: "Koszulki, czapki i wizytówki z logo firmy", label: "Pomysł", cover: true }],
        ticks: ["5 koszulek 200 g/m²", "100 wizytówek", "Projekt wizytówki w cenie"],
        description: [
            "Dla ekipy, która jeździ do klientów. Pięć koszulek z Twoim logo i sto laminowanych wizytówek, które zaprojektuję w tym samym stylu.",
            "Potrzebujesz więcej koszulek? Dołóż je osobno, od 5 sztuk kosztują 80 zł za sztukę.",
        ],
        specs: [
            ["Koszulki", "5 sztuk, 100% bawełna, 200 g/m², jedno miejsce nadruku"],
            ["Wizytówki", "100 sztuk, dwustronne, z laminatem"],
            ["Projekt", "projekt wizytówki w cenie"],
            ["Osobno", "699 zł, w zestawie 629 zł"],
        ],
        care: CARE,
        seoTitle: "Zestaw dla ekipy: 5 koszulek i 100 wizytówek",
        seoDescription: "Zestaw Ekipa w Terenie: 5 koszulek z logo i 100 wizytówek z projektem za 629 zł. Osobno 699 zł.",
        related: ["koszulka", "bluza", "wizytowki"],
    },
    {
        kind: "own-garment",
        id: "wlasna-odziez",
        slug: "nadruk-na-wlasnej-odziezy",
        name: "Nadruk na Twojej odzieży",
        shortName: "Nadruk na Twojej odzieży",
        categories: ["koszulki", "bluzy"],
        kicker: "Masz już ubrania",
        badge: "Od 1 sztuki",
        short: "Przekazujesz swoją koszulkę, bluzę albo torbę, a ja wprasowuję wzór.",
        image: "/sklep/wlasna-odziez.webp",
        imageAlt: "Grafitowa bluza i koszulka ecru z nadrukiem",
        areas: [
            { id: "a5", label: "Mały wzór, do A5", unit: OWN_GARMENT.small },
            { id: "przod", label: "Duży wzór, cały przód", unit: OWN_GARMENT.large },
        ],
        gallery: [
            { src: "/realizacje/blog-nadruk-na-koszulki-dtf-czy-sitodruk.webp", alt: "Koszulka z nadrukiem przy prasie", label: "Prasa", cover: true },
        ],
        ticks: ["Bez opłaty za przygotowanie", "Koszulki, bluzy, torby", "Od 1 sztuki"],
        description: [
            "Masz już koszulki, bluzy albo torby? Przekaż je w Rzeszowie po umówieniu albo wyślij kurierem. Nadruk wprasuję u siebie.",
            "Zanim przyjmę ubrania, poproszę o zdjęcie metki ze składem i miejsca nadruku. Jeśli materiał się nie nadaje, powiem to od razu i oddam pieniądze.",
        ],
        specs: [
            ["Mały wzór", "do formatu A5, 59 zł za sztukę"],
            ["Duży wzór", "cały przód albo plecy, 89 zł za sztukę"],
            ["Czego nie wezmę", "materiałów impregnowanych, wodoodpornych i takich, gdzie szew wypada pod wzorem"],
            FILE_SPEC,
        ],
        care: CARE,
        seoTitle: "Nadruk na własnej odzieży od 1 sztuki",
        seoDescription: "Nadruk na Twojej koszulce, bluzie albo torbie. Mały wzór 59 zł, cały przód 89 zł za sztukę. Bez minimum i bez opłaty za przygotowanie.",
        related: ["koszulka", "bluza", "naklejki"],
    },
    {
        kind: "print",
        id: "koperty",
        slug: "koperty-z-nadrukiem",
        name: "Koperty z nadrukiem",
        shortName: "Koperty z nadrukiem",
        categories: ["vouchery", "druk"],
        kicker: "Do voucherów i listów",
        short: "Koperta z Twoim logo. Voucher w takiej kopercie od razu jest prezentem.",
        image: "/sklep/vouchery.webp",
        imageAlt: "Czarna koperta z żółtym środkiem i voucherem",
        variants: printVariants("koperty"),
        gallery: [],
        ticks: ["Od 25 sztuk", "Logo i adres", "Pasują do voucherów"],
        description: ["Koperty z Twoim logo i adresem. Najczęściej zamawiane razem z voucherami, żeby klient dostał gotowy zestaw."],
        specs: [["Najmniejsze zamówienie", "25 sztuk"], ["Format", "dopasowany do voucherów, potwierdzę przed drukiem"], FILE_SPEC],
        seoTitle: "Koperty z nadrukiem od 25 sztuk",
        seoDescription: "Koperty z logo firmy, dopasowane do voucherów. 25 sztuk 89 zł, 50 sztuk 149 zł.",
        related: ["vouchery", "wizytowki", "ulotki"],
    },
    {
        kind: "print",
        id: "magnesy",
        slug: "magnesy-reklamowe",
        name: "Magnesy reklamowe",
        shortName: "Magnesy reklamowe",
        categories: ["druk"],
        kicker: "Druk firmowy",
        short: "Wizytówka, która zostaje na lodówce. Dobra dla hydraulika, pizzerii i serwisu.",
        image: "/sklep/magnesy.webp",
        imageAlt: "Czarny magnes z napisem Twoje logo",
        variants: printVariants("magnesy"),
        gallery: [],
        ticks: ["Format wizytówki", "Laminat w cenie", "Od 50 sztuk"],
        description: ["Magnes wisi na lodówce latami, a numer telefonu jest pod ręką, kiedy coś się zepsuje. Format wizytówki, z laminatem."],
        specs: [["Format", "jak wizytówka"], ["Wykończenie", "laminat"], ["Najmniejsze zamówienie", "50 sztuk"], FILE_SPEC],
        seoTitle: "Magnesy reklamowe z logo od 50 sztuk",
        seoDescription: "Magnesy reklamowe na lodówkę w formacie wizytówki, z laminatem. 50 sztuk 289 zł, 100 sztuk 469 zł.",
        related: ["naklejki", "wizytowki", "ulotki"],
    },
    {
        kind: "unit",
        id: "plakaty",
        slug: "plakaty",
        name: "Plakaty A4 i A3",
        shortName: "Plakat",
        categories: ["druk"],
        kicker: "Druk na sztuki",
        badge: "Od 1 sztuki",
        short: "Jeden plakat na ścianę albo kilka na witrynę. Bez minimalnego nakładu.",
        image: "/sklep/plakaty.webp",
        imageAlt: "Ulotka i plakat w czarno-żółtym stylu",
        formats: posterFormats(),
        designFee: (PRINT_PRODUCTS.find((p) => p.id === "plakaty")?.designFee ?? 0) * 100,
        maxQuantity: 9,
        gallery: [],
        ticks: ["Od 1 sztuki", "A4 albo A3", "Pełny kolor"],
        description: ["Plakat do lokalu, na wydarzenie albo na ścianę w domu. Potrzebujesz 10 sztuk albo więcej? Napisz, policzę to taniej."],
        specs: [["Format", "A4 albo A3"], ["Druk", "pełny kolor"], ["Od 10 sztuk", "wycena indywidualna"], FILE_SPEC],
        seoTitle: "Plakaty A4 i A3 od 1 sztuki",
        seoDescription: "Druk plakatów A4 za 39 zł i A3 za 49 zł, od 1 sztuki. Z Twojego pliku albo z projektem.",
        related: ["ulotki", "naklejki", "wizytowki"],
    },
    {
        kind: "unit",
        id: "arkusz-naklejek",
        slug: "arkusz-naklejek",
        name: "Arkusz naklejek A3+",
        shortName: "Arkusz naklejek A3+",
        categories: ["druk"],
        kicker: "Naklejki i etykiety",
        badge: "Od 1 arkusza",
        short: "Pełny arkusz różnych wzorów. Dla klasy, dziecka albo na próbę przed serią.",
        image: "/sklep/naklejki-arkusz.webp",
        imageAlt: "Osiem naklejek z różnymi wzorami",
        formats: [{ id: "A3+", label: "Arkusz A3+", unit: 6900 }],
        designFee: null,
        maxQuantity: 9,
        gallery: [{ src: "/sklep/naklejki.webp", alt: "Naklejki wycięte po kształcie wzoru", label: "Cięcie" }],
        ticks: ["Różne wzory na arkuszu", "Cięcie po obrysie", "Od 1 arkusza"],
        description: ["Ułożę na arkuszu tyle Twoich wzorów, ile się zmieści, i wytnę każdy po kształcie. Wzory mogą być różne."],
        specs: [["Arkusz", "A3+, zapełniony Twoimi wzorami"], ["Cięcie", "po obrysie"], FILE_SPEC],
        seoTitle: "Arkusz naklejek A3+ z własnymi wzorami",
        seoDescription: "Pełny arkusz A3+ naklejek z Twoimi wzorami, wyciętych po kształcie. 69 zł za arkusz, od 1 sztuki.",
        related: ["naklejki", "magnesy", "plakaty"],
    },
];

export function getProduct(id: string): ShopProduct | undefined {
    return SHOP_PRODUCTS.find((p) => p.id === id);
}

export function getProductBySlug(slug: string): ShopProduct | undefined {
    return SHOP_PRODUCTS.find((p) => p.slug === slug);
}

export function productsIn(category: ShopCategoryId): ShopProduct[] {
    return SHOP_PRODUCTS.filter((p) => p.categories.includes(category));
}

// Produkty druku z konfiguratora na /druk. Jedno źródło dla widoku i dla
// /api/order: serwer liczy cenę pozycji stąd, a nie z tego, co przysłała
// przeglądarka. Kwoty brutto w złotych (do zapłaty), z CENNIK.md CZĘŚĆ 3B/3C.
//
// designFee = dopłata za projekt przy danym nakładzie. Wariant nadpisuje ją tak,
// żeby suma równała się kwocie „z projektem” z CZĘŚCI 3B. Domyślna wartość
// produktu: cena projektu z CZĘŚCI 1.2 w brutto (3C).

import { NEXT_PRINT_DISCOUNT_FROM_GROSZE, NEXT_PRINT_DISCOUNT_PERCENT } from "@/lib/shop/config";

/** Cena druku i projektu przy wykończeniu droższym niż standardowe. */
export type FinishPrice = { priceNum: number; designFee: number };

export type PrintVariant = {
    qty: string;
    price: string;
    priceNum: number;
    designFee?: number;
    /** Wykończenia z inną ceną niż `priceNum`. Reszta kosztuje tyle, co standard. */
    byFinish?: Partial<Record<string, FinishPrice>>;
    /** Z projektem i standardowym laminatem to pakiet w niższej cenie: rabat na kolejny druk go nie obejmuje. */
    isPackage?: boolean;
};

export type PrintProductData = {
    id: string;
    name: string;
    note: string;
    designFee: number;
    variants: PrintVariant[];
    /** Wykończenia do wyboru. Pierwsze jest domyślne, droższe mają cenę w `byFinish`. */
    finishes?: readonly string[];
    /** Płatne wykończenia do zamówienia (rogi, złocenie). Widoczne dopiero przy FINISHING_AVAILABLE. */
    extras?: readonly PrintExtraId[];
};

// ─── Zaokrąglone rogi i złocenie ───
// Ceny ustalone 25.12.2026, ale sprzęt z dotacji nie jest jeszcze kupiony, a usług bez sprzętu nie pokazujemy
// jako dostępnych. Po uruchomieniu sprzętu wystarczy zmienić na true: opcje pojawią się naraz
// w konfiguratorze na /druk, w koszyku, na /cennik, na /wizytowki-laminowane, w kalkulatorze i w czacie.
export const FINISHING_AVAILABLE: boolean = false;

export type PrintExtraId = "rogi" | "zlocenie";

export const PRINT_EXTRAS: { id: PrintExtraId; label: string; priceLabel: string }[] = [
    { id: "rogi", label: "Zaokrąglone rogi", priceLabel: "+29 zł do zamówienia" },
    { id: "zlocenie", label: "Złocenie albo srebrzenie jednej strony", priceLabel: "+149 zł przy 50–100 szt., +199 zł przy 200–500 szt." },
];

/** Dopłata w złotych przy danym nakładzie. null = tego wykończenia przy tym nakładzie nie ma w cenniku. */
export function extraPrice(id: PrintExtraId, qty: string): number | null {
    if (id === "rogi") return 29;
    const pieces = parseInt(qty, 10);
    if (pieces <= 100) return 149;
    return pieces <= 500 ? 199 : null;
}

export const LAMINATE_FINISHES = ["błysk", "mat", "soft-touch"] as const;

export const SOFT_TOUCH = "soft-touch";

/** Projekt wizytówki: jeden projekt, dwie rundy poprawek. */
export const CARD_DESIGN_FEE = 199;

const softTouch = (priceNum: number) => ({ [SOFT_TOUCH]: { priceNum, designFee: CARD_DESIGN_FEE } });

export const PRINT_PRODUCTS: PrintProductData[] = [
    {
        // Decyzja właściciela 25.12.2026: tylko laminowane dwustronnie, bez obietnicy gramatury.
        // 100 szt. mat/błysk z projektem to pakiet 299 zł (139 + 160).
        id: "wizytowki", name: "Wizytówki", note: "85×55 mm, laminowane dwustronnie", designFee: CARD_DESIGN_FEE,
        finishes: LAMINATE_FINISHES,
        extras: ["rogi", "zlocenie"],
        variants: [
            { qty: "50 szt.", price: "99 zł", priceNum: 99, byFinish: softTouch(129) },
            { qty: "100 szt.", price: "139 zł", priceNum: 139, designFee: 160, isPackage: true, byFinish: softTouch(179) },
            { qty: "200 szt.", price: "189 zł", priceNum: 189, byFinish: softTouch(249) },
            { qty: "500 szt.", price: "289 zł", priceNum: 289, byFinish: softTouch(379) },
            { qty: "1000 szt.", price: "429 zł", priceNum: 429, byFinish: softTouch(569) },
        ],
    },
    {
        id: "ulotki", name: "Ulotki A5", note: "dwustronne, pełny kolor", designFee: 369,
        variants: [
            { qty: "50 szt.", price: "149 zł", priceNum: 149, designFee: 370 },
            { qty: "100 szt.", price: "239 zł", priceNum: 239, designFee: 320 },
            { qty: "150 szt.", price: "299 zł", priceNum: 299, designFee: 370 },
            { qty: "300 szt.", price: "449 zł", priceNum: 449, designFee: 280 },
        ],
    },
    {
        id: "vouchery", name: "Vouchery / bony", note: "z laminatem", designFee: 229,
        variants: [
            { qty: "50 szt.", price: "139 zł", priceNum: 139, designFee: 220 },
            { qty: "100 szt.", price: "229 zł", priceNum: 229, designFee: 220 },
        ],
    },
    {
        id: "naklejki", name: "Naklejki i etykiety", note: "", designFee: 199,
        variants: [
            { qty: "50 szt.", price: "119 zł", priceNum: 119, designFee: 160 },
            { qty: "100 szt.", price: "189 zł", priceNum: 189, designFee: 160 },
            { qty: "200 szt.", price: "289 zł", priceNum: 289, designFee: 190 },
        ],
    },
    {
        id: "plakaty", name: "Plakaty", note: "", designFee: 439,
        variants: [
            { qty: "A4", price: "od 39 zł/szt.", priceNum: 39 },
            { qty: "A3", price: "od 49 zł/szt.", priceNum: 49 },
            { qty: "10+ szt.", price: "wycena indywidualna", priceNum: 0 },
        ],
    },
    {
        id: "magnesy", name: "Magnesy reklamowe", note: "z laminatem, format wizytówki", designFee: 169,
        variants: [
            { qty: "50 szt.", price: "289 zł", priceNum: 289, designFee: 160 },
            { qty: "100 szt.", price: "469 zł", priceNum: 469, designFee: 160 },
        ],
    },
    {
        id: "koperty", name: "Koperty z nadrukiem", note: "", designFee: 139,
        variants: [
            { qty: "25 szt.", price: "89 zł", priceNum: 89, designFee: 140 },
            { qty: "50 szt.", price: "149 zł", priceNum: 149, designFee: 140 },
        ],
    },
];

const finishPrice = (variant: PrintVariant | null, finish?: string) => (finish ? variant?.byFinish?.[finish] : undefined);

/** Sam druk przy wybranym wykończeniu. */
export function printPriceFor(variant: PrintVariant, finish?: string): number {
    return finishPrice(variant, finish)?.priceNum ?? variant.priceNum;
}

export function designFeeFor(product: PrintProductData, variant: PrintVariant | null, finish?: string): number {
    return finishPrice(variant, finish)?.designFee ?? variant?.designFee ?? product.designFee;
}

/** Cena pozycji: wariant + ewentualnie projekt. 0 = wycena indywidualna. */
export function priceFor(product: PrintProductData, variant: PrintVariant, withDesign: boolean, finish?: string): number {
    if (variant.priceNum === 0) return 0;
    return printPriceFor(variant, finish) + (withDesign ? designFeeFor(product, variant, finish) : 0);
}

/** Wykończenia, które da się teraz zamówić przy tym nakładzie. */
export function availableExtras(product: PrintProductData, variant: PrintVariant | null): { id: PrintExtraId; label: string; price: number }[] {
    if (!FINISHING_AVAILABLE || !variant || variant.priceNum === 0) return [];
    return PRINT_EXTRAS.flatMap((e) => {
        const price = product.extras?.includes(e.id) ? extraPrice(e.id, variant.qty) : null;
        return price === null ? [] : [{ id: e.id, label: e.label, price }];
    });
}

/** Pakiet, czyli 100 wizytówek mat albo błysk z projektem. Soft-touch ma zwykłą cenę druku i projektu. */
export function isPackageLine(variant: PrintVariant, withDesign: boolean, finish?: string): boolean {
    return withDesign && variant.isPackage === true && !finishPrice(variant, finish);
}

/**
 * Rabat w groszach: najdroższy druk w pełnej cenie, każdy kolejny o 15% taniej, projekt bez rabatu.
 * Działa od 199 zł wartości zamówienia przed rabatem. Pakiet liczy się do tej wartości, ale sam rabatu
 * nie dostaje i nie uruchamia go dla innych pozycji.
 * Ta sama zasada co w sklepie (lib/shop/pricing.ts) i w regulaminie. Używa jej podgląd w koszyku i /api/order.
 */
export function nextPrintDiscountGrosze(lines: { priceNum: number; designNum: number; isPackage?: boolean }[]): number {
    if (lines.reduce((sum, l) => sum + l.priceNum, 0) * 100 < NEXT_PRINT_DISCOUNT_FROM_GROSZE) return 0;
    return lines
        .filter((l) => l.priceNum > 0 && !l.isPackage)
        .map((l) => (l.priceNum - l.designNum) * 100)
        .sort((a, b) => b - a)
        .slice(1)
        .reduce((sum, goods) => sum + Math.round((goods * NEXT_PRINT_DISCOUNT_PERCENT) / 100), 0);
}

export type PricedLine = {
    productId: string;
    productName: string;
    qty: string;
    withDesign: boolean;
    /** Wybrany laminat, tylko dla produktów z `finishes`. */
    finish?: string;
    /** Nazwy wybranych dodatków, gdy są w ofercie. */
    extras?: string[];
    priceNum: number;
    /** Część ceny za projekt (0 bez projektu albo przy wycenie indywidualnej). */
    designNum: number;
    /** Pakiet z projektem, bez rabatu na kolejny druk. */
    isPackage?: boolean;
};

/**
 * Pozycja koszyka z przeglądarki → pozycja z ceną z serwera.
 * null, gdy produktu albo wariantu nie ma w ofercie.
 */
export function pricedLine(raw: unknown): PricedLine | null {
    if (!raw || typeof raw !== "object") return null;
    const r = raw as Record<string, unknown>;
    const product = PRINT_PRODUCTS.find((p) => p.id === r.productId);
    if (!product) return null;
    const variant = product.variants.find((v) => v.qty === r.qty);
    if (!variant) return null;
    const withDesign = r.withDesign === true;
    // Koszyk zapisany przed wprowadzeniem wyboru nie ma wykończenia: wtedy domyślne.
    const finish = product.finishes?.find((f) => f === r.finish) ?? product.finishes?.[0];
    const wanted = Array.isArray(r.extras) ? r.extras : [];
    const extras = availableExtras(product, variant).filter((e) => wanted.includes(e.id));
    return {
        productId: product.id,
        productName: product.name,
        qty: variant.qty,
        withDesign,
        ...(finish ? { finish } : {}),
        ...(extras.length ? { extras: extras.map((e) => e.label) } : {}),
        priceNum: priceFor(product, variant, withDesign, finish) + extras.reduce((s, e) => s + e.price, 0),
        designNum: withDesign && variant.priceNum > 0 ? designFeeFor(product, variant, finish) : 0,
        ...(isPackageLine(variant, withDesign, finish) ? { isPackage: true } : {}),
    };
}

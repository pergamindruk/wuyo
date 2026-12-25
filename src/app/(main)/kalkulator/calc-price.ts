// Wyliczenie kalkulatora z /kalkulator i /en/price-calculator. Osobno od widoku,
// żeby test pilnował zgodności z cennikiem. Kwoty brutto, do zapłaty (CENNIK.md, 3C).
// Druk i odzież liczymy z tych samych danych co /cennik i /druk, więc wynik jest dokładny.

import { APPAREL_TIERS, OWN_GARMENT } from "@/data/offer";
import { CARD_DESIGN_FEE, PRINT_PRODUCTS, availableExtras, priceFor, type PrintProductData, type PrintVariant } from "@/data/print-products";

export type ServiceKey = "logo" | "www" | "druk" | "odziez" | "social";
export type TimelineKey = "standard" | "express";
/** Id z PRINT_PRODUCTS albo baner, który jest tylko projektem. */
export type DrukType = "wizytowki" | "ulotki" | "vouchery" | "naklejki" | "plakaty" | "magnesy" | "koperty" | "banner";
/** Druk z pliku klienta, projekt z drukiem albo sam projekt. */
export type DrukMode = "file" | "design" | "designOnly";
export type ApparelType = "koszulka" | "bluza" | "ownSmall" | "ownLarge";

export interface Selection {
    service: ServiceKey | null;
    logoType: "wordmark" | "monogram" | "combo" | null;
    brandbook: boolean;
    wwwType: "onepage" | "multipage" | "shop" | null;
    wwwPages: "1-5" | "5+" | null;
    drukType: DrukType | null;
    drukQty: string | null;
    drukFinish: string | null;
    drukMode: DrukMode;
    drukExtras: string[];
    apparelType: ApparelType | null;
    apparelQty: number;
    socialPosts: "4" | "8" | "12+" | null;
    timeline: TimelineKey;
}

export const APPAREL_QTY_MAX = 300;

type Range = [number, number];
/** exact = kwota z cennika. Inaczej: widełki, a przy równych kwotach „od”. */
export type Estimate = { low: number; high: number; exact: boolean };

const exact = (price: number): Estimate => ({ low: price, high: price, exact: true });
const about = ([low, high]: Range): Estimate => ({ low, high, exact: false });

// Dolna kwota = cena „od” z cennika, górna = większy zakres.
const LOGO: Record<NonNullable<Selection["logoType"]>, Range> = {
    wordmark: [1299, 1729],
    monogram: [1299, 1969],
    combo: [1299, 2709],
};
const BRANDBOOK: Range = [400, 1230];
const WWW: Record<"onepage" | "large" | "shop", Range> = {
    onepage: [2699, 3699],
    large: [7259, 11079],
    shop: [8489, 14769],
};
/** Strona do 5 podstron ma w cenniku jedną cenę. */
const WWW_SMALL = 3999;
/** Sam projekt, bez druku u mnie. */
const DESIGN_ONLY: Partial<Record<DrukType, Estimate>> = {
    wizytowki: exact(CARD_DESIGN_FEE),
    ulotki: about([239, 409]),
    plakaty: exact(439),
    banner: about([409, 809]),
};
const SOCIAL: Record<NonNullable<Selection["socialPosts"]>, Estimate> = {
    "4": exact(649),
    "8": exact(1169),
    "12+": about([1669, 1669]),
};

/** CENNIK.md, zasady: ekspres +30% do całości. */
const EXPRESS = 1.3;
const doKoncowki9 = (kwota: number) => Math.ceil((kwota + 1) / 10 - 1e-9) * 10 - 1;

export function printProduct(type: DrukType | null): PrintProductData | null {
    return PRINT_PRODUCTS.find((p) => p.id === type) ?? null;
}

/** Nakłady z ceną. Pozycje „wycena indywidualna” odpadają. */
export function printVariants(type: DrukType | null): PrintVariant[] {
    return printProduct(type)?.variants.filter((v) => v.priceNum > 0) ?? [];
}

/** Które tryby mają cenę w cenniku: baner to sam projekt, a sam projekt podaję tylko tam, gdzie jest w cenniku. */
export function drukModes(type: DrukType): DrukMode[] {
    if (type === "banner") return ["designOnly"];
    return DESIGN_ONLY[type] ? ["file", "design", "designOnly"] : ["file", "design"];
}

/** Cena jednej sztuki odzieży w złotych. Próg liczy się z liczby sztuk, tak jak na /cennik. */
export function apparelUnit(type: ApparelType, qty: number): number {
    if (type === "ownSmall") return OWN_GARMENT.small / 100;
    if (type === "ownLarge") return OWN_GARMENT.large / 100;
    const tier = APPAREL_TIERS[type === "koszulka" ? 0 : 1].prices;
    return tier[qty >= 20 ? 2 : qty >= 5 ? 1 : 0] / 100;
}

function drukPrice(s: Selection): Estimate | null {
    if (!s.drukType) return null;
    if (s.drukMode === "designOnly" || s.drukType === "banner") return DESIGN_ONLY[s.drukType] ?? null;
    const product = printProduct(s.drukType);
    const variant = printVariants(s.drukType).find((v) => v.qty === s.drukQty);
    if (!product || !variant) return null;
    const finish = product.finishes?.find((f) => f === s.drukFinish) ?? product.finishes?.[0];
    const extras = availableExtras(product, variant).filter((e) => s.drukExtras.includes(e.id)).reduce((sum, e) => sum + e.price, 0);
    const price = priceFor(product, variant, s.drukMode === "design", finish) + extras;
    // Plakat ma w cenniku „od … za sztukę”, więc kwota nie jest dokładna.
    return variant.price.startsWith("od") ? about([price, price]) : exact(price);
}

function base(s: Selection): Estimate | null {
    switch (s.service) {
        case "logo": {
            if (!s.logoType) return null;
            const [low, high] = LOGO[s.logoType];
            return about(s.brandbook ? [low + BRANDBOOK[0], high + BRANDBOOK[1]] : [low, high]);
        }
        case "www":
            if (!s.wwwType) return null;
            if (s.wwwType === "multipage") return s.wwwPages === null ? null : s.wwwPages === "1-5" ? exact(WWW_SMALL) : about(WWW.large);
            return about(WWW[s.wwwType]);
        case "druk":
            return drukPrice(s);
        case "odziez": {
            const n = s.apparelQty;
            if (!s.apparelType || !Number.isInteger(n) || n < 1 || n > APPAREL_QTY_MAX) return null;
            return exact(apparelUnit(s.apparelType, n) * n);
        }
        case "social":
            return s.socialPosts ? SOCIAL[s.socialPosts] : null;
        default:
            return null;
    }
}

export function calcPrice(s: Selection): Estimate | null {
    const e = base(s);
    if (!e || s.timeline === "standard") return e;
    // Ekspres zawsze potwierdza właściciel, więc wynik jest orientacyjny.
    return { low: doKoncowki9(e.low * EXPRESS), high: doKoncowki9(e.high * EXPRESS), exact: false };
}

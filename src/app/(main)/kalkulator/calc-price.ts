// Wyliczenie kalkulatora z /kalkulator i /en/price-calculator. Osobno od widoku,
// żeby test pilnował zgodności z cennikiem. Kwoty brutto, do zapłaty (CENNIK.md, 3C).

import { PRINT_PRODUCTS, priceFor } from "@/data/print-products";

export type ServiceKey = "logo" | "www" | "druk" | "social";
export type TimelineKey = "standard" | "express";
export type DrukType = "wizytowka" | "ulotka" | "plakat" | "banner";

export interface Selection {
    service: ServiceKey | null;
    logoType: "wordmark" | "monogram" | "combo" | null;
    brandbook: boolean;
    wwwType: "onepage" | "multipage" | "shop" | null;
    wwwPages: "1-5" | "5+" | null;
    drukType: DrukType | null;
    drukPrint: boolean;
    socialPosts: "4" | "8" | "12+" | null;
    timeline: TimelineKey;
}

type Range = [number, number];

/** Banery i roll-upy to sam projekt, resztę drukuję u siebie. */
export const PRINTED_IN_HOUSE: Record<DrukType, boolean> = { wizytowka: true, ulotka: true, plakat: true, banner: false };

// Dolna kwota = cena „od” z cennika, górna = większy zakres. Równe kwoty widok pokazuje jako „od”.
const LOGO: Record<NonNullable<Selection["logoType"]>, Range> = {
    wordmark: [1299, 1729],
    monogram: [1299, 1969],
    combo: [1299, 2709],
};
const BRANDBOOK: Range = [400, 1230];
const WWW = {
    onepage: [2699, 3699],
    small: [3999, 6769],
    large: [7259, 11079],
    shop: [8489, 14769],
} satisfies Record<string, Range>;
const DESIGN: Record<DrukType, Range> = {
    wizytowka: [199, 199],
    ulotka: [239, 409],
    plakat: [439, 439],
    banner: [409, 809],
};
const SOCIAL: Record<NonNullable<Selection["socialPosts"]>, Range> = {
    "4": [649, 649],
    "8": [1169, 1169],
    "12+": [1669, 1669],
};
const PRINT_ID: Partial<Record<DrukType, string>> = { wizytowka: "wizytowki", ulotka: "ulotki", plakat: "plakaty" };

/** CENNIK.md, zasady: ekspres +30% do całości. */
const EXPRESS = 1.3;
const doKoncowki9 = (kwota: number) => Math.ceil((kwota + 1) / 10 - 1e-9) * 10 - 1;

/** Projekt z drukiem: od najmniejszego do największego nakładu z konfiguratora na /druk. */
function withPrint(type: DrukType): Range {
    const product = PRINT_PRODUCTS.find((p) => p.id === PRINT_ID[type]);
    const prices = product?.variants.flatMap((v) => (product.finishes ?? [undefined]).map((f) => priceFor(product, v, true, f))).filter((p) => p > 0) ?? [];
    // Plakat ma cenę za sztukę, więc górnej granicy nie da się podać: samo „od”.
    if (prices.length === 0) return DESIGN[type];
    return type === "plakat" ? [Math.min(...prices), Math.min(...prices)] : [Math.min(...prices), Math.max(...prices)];
}

function base(s: Selection): Range | null {
    switch (s.service) {
        case "logo": {
            if (!s.logoType) return null;
            const [low, high] = LOGO[s.logoType];
            return s.brandbook ? [low + BRANDBOOK[0], high + BRANDBOOK[1]] : [low, high];
        }
        case "www":
            if (!s.wwwType) return null;
            if (s.wwwType === "multipage") return s.wwwPages === "1-5" ? WWW.small : WWW.large;
            return s.wwwType === "shop" ? WWW.shop : WWW.onepage;
        case "druk":
            if (!s.drukType) return null;
            return s.drukPrint && PRINTED_IN_HOUSE[s.drukType] ? withPrint(s.drukType) : DESIGN[s.drukType];
        case "social":
            return s.socialPosts ? SOCIAL[s.socialPosts] : null;
        default:
            return null;
    }
}

export function calcPrice(s: Selection): Range | null {
    const range = base(s);
    if (!range) return null;
    if (s.timeline === "standard") return range;
    return [doKoncowki9(range[0] * EXPRESS), doKoncowki9(range[1] * EXPRESS)];
}

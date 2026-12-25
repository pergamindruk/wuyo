// Ceny wizytówek, zestawów i dostawy do wstawiania w teksty: strony, wpisy, FAQ, schema i czat.
// Kwoty liczą się z print-products.ts, offer.ts i print-order.ts, więc tekst nie ma własnej kopii ceny.
// W kodzie: `${CARD.f100} zł`. We wpisach .mdx: {{cena:f100}} zł. Pilnuje tego src/__tests__/price-consistency.test.ts.

import { COMBO_PACKAGES } from "@/data/offer";
import { CARD_DESIGN_FEE, PRINT_PRODUCTS, SOFT_TOUCH, priceFor } from "@/data/print-products";
import { deliveryPriceGrosze } from "@/lib/print-order";

function card(pieces: number, withDesign: boolean, finish = "mat"): number {
    const product = PRINT_PRODUCTS.find((p) => p.id === "wizytowki");
    const variant = product?.variants.find((v) => v.qty === `${pieces} szt.`);
    if (!product || !variant) throw new Error(`Brak ceny wizytówek: ${pieces} szt.`);
    return priceFor(product, variant, withDesign, finish);
}

/** f = z gotowego pliku, d = z projektem, s = soft-touch z pliku, fee = sam projekt. Liczba to nakład, kwoty w złotych. */
export const CARD = {
    f50: card(50, false), f100: card(100, false), f200: card(200, false), f500: card(500, false), f1000: card(1000, false),
    d50: card(50, true), d100: card(100, true), d200: card(200, true), d500: card(500, true), d1000: card(1000, true),
    s50: card(50, false, SOFT_TOUCH), s100: card(100, false, SOFT_TOUCH), s200: card(200, false, SOFT_TOUCH),
    s500: card(500, false, SOFT_TOUCH), s1000: card(1000, false, SOFT_TOUCH),
    fee: CARD_DESIGN_FEE,
} as const;

const combo = (id: string) => (COMBO_PACKAGES.find((c) => c.id === id)?.price ?? NaN) / 100;

const TOKENS: Record<string, number> = {
    ...CARD,
    "zestaw-start": combo("start-punktu"),
    "zestaw-ekipa": combo("ekipa-w-terenie"),
    paczkomat: (deliveryPriceGrosze("paczkomat") ?? NaN) / 100,
    kurier: (deliveryPriceGrosze("kurier") ?? NaN) / 100,
};

function format(n: number, locale: "pl" | "en"): string {
    const [zl, gr] = (Number.isInteger(n) ? String(n) : n.toFixed(2)).split(".");
    const grouped = zl.replace(/\B(?=(\d{3})+$)/g, locale === "pl" ? " " : ",");
    return gr ? `${grouped}${locale === "pl" ? "," : "."}${gr}` : grouped;
}

/** Zamienia {{cena:f100}} na kwotę. Można dodawać: {{cena:d50+1699}}. Nieznany klucz przerywa budowanie strony. */
export function fillPrices(text: string, locale: "pl" | "en" = "pl"): string {
    return text.replace(/\{\{cena:([^}]+)\}\}/g, (_, expr: string) => {
        const sum = expr.split("+").reduce((acc, part) => acc + (/^\d+$/.test(part) ? Number(part) : (TOKENS[part] ?? NaN)), 0);
        if (Number.isNaN(sum)) throw new Error(`Nieznana cena w tekście: ${expr}`);
        return format(sum, locale);
    });
}

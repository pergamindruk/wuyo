import { COMBO_PACKAGES } from "@/data/offer";
import { describe, expect, it } from "vitest";
import { PRINT_PRODUCTS, priceFor, pricedLine } from "@/data/print-products";

// Decyzja właściciela z 25.12.2026: wizytówki tylko laminowane dwustronnie.
const cards = PRINT_PRODUCTS.find((p) => p.id === "wizytowki")!;
const prices = (withDesign: boolean, finish: string) => cards.variants.map((v) => priceFor(cards, v, withDesign, finish));

describe("cennik wizytówek", () => {
    it("ma nakłady 50, 100, 200, 500 i 1000 sztuk", () => {
        expect(cards.variants.map((v) => v.qty)).toEqual(["50 szt.", "100 szt.", "200 szt.", "500 szt.", "1000 szt."]);
    });

    it.each(["mat", "błysk"])("laminat %s: sam druk i z projektem", (finish) => {
        expect(prices(false, finish)).toEqual([99, 139, 189, 289, 429]);
        expect(prices(true, finish)).toEqual([298, 299, 388, 488, 628]);
    });

    it("soft-touch jest droższy, a projekt kosztuje 199 zł", () => {
        expect(prices(false, "soft-touch")).toEqual([129, 179, 249, 379, 569]);
        expect(prices(true, "soft-touch")).toEqual([328, 378, 448, 578, 768]);
    });

    it("serwer liczy pozycję z koszyka według laminatu", () => {
        expect(pricedLine({ productId: "wizytowki", qty: "200 szt.", withDesign: true, finish: "soft-touch" })).toMatchObject({ priceNum: 448, designNum: 199 });
    });

    it("stary nakład spoza cennika odpada", () => {
        expect(pricedLine({ productId: "wizytowki", qty: "150 szt.", withDesign: false })).toBeNull();
    });
});

describe("zestawy", () => {
    it("każdy zestaw jest tańszy niż te same pozycje osobno", () => {
        expect(COMBO_PACKAGES.map((c) => [c.price / 100, c.separately / 100])).toEqual([[579, 658], [629, 699], [2899, 2998]]);
        for (const c of COMBO_PACKAGES) expect(c.price).toBeLessThan(c.separately);
    });
});

import { COMBO_PACKAGES } from "@/data/offer";
import { describe, expect, it } from "vitest";
import { FINISHING_AVAILABLE, PRINT_PRODUCTS, extraPrice, nextPrintDiscountGrosze, priceFor, pricedLine } from "@/data/print-products";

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

describe("rabat na kolejny druk", () => {
    const line = (priceNum: number, designNum = 0) => ({ priceNum, designNum });

    it("najdroższy druk w pełnej cenie, reszta 15% taniej, projekt bez rabatu", () => {
        expect(nextPrintDiscountGrosze([line(139)])).toBe(0);
        // wizytówki 189 + projekt 199, vouchery 229: rabat tylko od 189 zł druku
        expect(nextPrintDiscountGrosze([line(388, 199), line(229)])).toBe(2835);
        expect(nextPrintDiscountGrosze([line(0), line(99)])).toBe(0);
    });

    it("działa dopiero od 199 zł zamówienia przed rabatem", () => {
        expect(nextPrintDiscountGrosze([line(99), line(99)])).toBe(0); // 198 zł
        expect(nextPrintDiscountGrosze([line(100), line(99)])).toBe(1485); // równo 199 zł
    });

    it("pakiet nie dostaje rabatu i go nie uruchamia", () => {
        const at = (productId: string, qty: string, withDesign: boolean, finish?: string) => pricedLine({ productId, qty, withDesign, finish })!;
        const pack = at("wizytowki", "100 szt.", true, "mat");
        expect(pack.isPackage).toBe(true);
        expect(nextPrintDiscountGrosze([pack, at("vouchery", "100 szt.", false)])).toBe(0);
        // Druk 119 i 139 zł obok pakietu: tańszy z nich ma rabat
        expect(nextPrintDiscountGrosze([pack, at("naklejki", "50 szt.", false), at("vouchery", "50 szt.", false)])).toBe(1785);
        for (const l of [at("wizytowki", "100 szt.", false, "mat"), at("wizytowki", "100 szt.", true, "soft-touch"), at("wizytowki", "200 szt.", true, "mat")]) expect(l.isPackage).toBeUndefined();
    });
});

describe("rogi i złocenie", () => {
    it("ceny dopłat według nakładu", () => {
        expect(["50 szt.", "100 szt.", "200 szt.", "500 szt.", "1000 szt."].map((q) => extraPrice("zlocenie", q))).toEqual([149, 149, 199, 199, null]);
        expect(extraPrice("rogi", "50 szt.")).toBe(29);
    });

    it("bez sprzętu serwer nie przyjmuje dodatków, więc nie da się ich zamówić", () => {
        const priced = pricedLine({ productId: "wizytowki", qty: "50 szt.", withDesign: false, extras: ["rogi", "zlocenie"] });
        expect(priced?.priceNum).toBe(FINISHING_AVAILABLE ? 99 + 29 + 149 : 99);
    });
});

import { describe, expect, it } from "vitest";
import { apparelUnit, calcPrice, drukModes, printVariants, type DrukType, type Selection } from "@/app/(main)/kalkulator/calc-price";
import { APPAREL_TIERS, OWN_GARMENT, printRows } from "@/data/offer";

const base: Selection = {
    service: null, logoType: null, brandbook: false, wwwType: null, wwwPages: null,
    drukType: null, drukQty: null, drukFinish: null, drukMode: "file", drukExtras: [],
    apparelType: null, apparelQty: 1, socialPosts: null, timeline: "standard",
};
const calc = (s: Partial<Selection>) => calcPrice({ ...base, ...s });
const cards = (s: Partial<Selection>) => calc({ service: "druk", drukType: "wizytowki", ...s });

describe("kalkulator = cennik (CENNIK.md, 3C)", () => {
    it.each([
        ["logo", { service: "logo", logoType: "wordmark" }, 1299, false],
        ["logo z księgą", { service: "logo", logoType: "combo", brandbook: true }, 1699, false],
        ["one-page", { service: "www", wwwType: "onepage" }, 2699, false],
        ["do 5 podstron", { service: "www", wwwType: "multipage", wwwPages: "1-5" }, 3999, true],
        ["sklep", { service: "www", wwwType: "shop" }, 8489, false],
        ["ulotki z projektem", { service: "druk", drukType: "ulotki", drukQty: "50 szt.", drukMode: "design" }, 519, true],
        ["4 grafiki", { service: "social", socialPosts: "4" }, 649, true],
        ["plakat A4 z pliku", { service: "druk", drukType: "plakaty", drukQty: "A4" }, 39, false],
    ] as [string, Partial<Selection>, number, boolean][])("%s od właściwej kwoty", (_n, s, price, isExact) => {
        expect(calc(s)).toMatchObject({ low: price, exact: isExact });
    });

    it("wizytówki: każda kwota jest dokładna i taka jak w tabeli cennika", () => {
        for (const finish of ["mat", "soft-touch"]) {
            for (const v of printVariants("wizytowki")) {
                const row = printRows().find((r) => r.qty === v.qty && r.name.startsWith("Wizytówki") && r.name.includes(finish))!;
                expect(cards({ drukQty: v.qty, drukFinish: finish })).toEqual({ low: row.fileOnly / 100, high: row.fileOnly / 100, exact: true });
                expect(cards({ drukQty: v.qty, drukFinish: finish, drukMode: "design" })?.low).toBe(row.withDesign / 100);
            }
        }
    });

    it("odzież: próg z liczby sztuk, kwoty z cennika", () => {
        const tee = (n: number) => calc({ service: "odziez", apparelType: "koszulka", apparelQty: n });
        expect([1, 4, 5, 19, 20].map((n) => tee(n)?.low)).toEqual([99, 396, 400, 1520, 1200]);
        expect(tee(5)?.exact).toBe(true);
        expect(apparelUnit("bluza", 20) * 100).toBe(APPAREL_TIERS[1].prices[2]);
        expect(calc({ service: "odziez", apparelType: "ownSmall", apparelQty: 3 })?.low).toBe((OWN_GARMENT.small / 100) * 3);
        for (const n of [0, 301, 1.5, NaN]) expect(tee(n)).toBeNull();
    });

    it("bez wybranego nakładu nie ma kwoty", () => {
        expect(cards({})).toBeNull();
        expect(cards({ drukQty: "150 szt." })).toBeNull();
    });

    it("baner to sam projekt", () => {
        expect(drukModes("banner")).toEqual(["designOnly"]);
        expect(calc({ service: "druk", drukType: "banner", drukMode: "designOnly" })).toEqual({ low: 409, high: 809, exact: false });
    });

    it("ekspres dolicza 30%, kończy się na 9 i jest orientacyjny", () => {
        expect(calc({ service: "logo", logoType: "wordmark", timeline: "express" })?.low).toBe(1689);
        expect(cards({ drukQty: "50 szt.", timeline: "express" })).toEqual({ low: 129, high: 129, exact: false });
    });

    it("każdy produkt druku ma cenę w każdym swoim trybie", () => {
        const types: DrukType[] = ["wizytowki", "ulotki", "vouchery", "naklejki", "plakaty", "magnesy", "koperty", "banner"];
        for (const drukType of types)
            for (const drukMode of drukModes(drukType)) {
                const e = calc({ service: "druk", drukType, drukMode, drukQty: printVariants(drukType)[0]?.qty ?? null })!;
                expect(e.low).toBeGreaterThan(0);
                expect(e.low).toBeLessThanOrEqual(e.high);
            }
    });
});

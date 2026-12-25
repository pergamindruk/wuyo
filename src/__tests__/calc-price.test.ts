import { describe, expect, it } from "vitest";
import { calcPrice, type Selection } from "@/app/(main)/kalkulator/calc-price";

const base: Selection = {
    service: null, logoType: null, brandbook: false, wwwType: null, wwwPages: null,
    drukType: null, drukPrint: false, socialPosts: null, timeline: "standard",
};
const low = (s: Partial<Selection>) => calcPrice({ ...base, ...s })?.[0];

describe("kalkulator = cennik (CENNIK.md, 3C)", () => {
    it.each([
        ["logo", { service: "logo", logoType: "wordmark" }, 1299],
        ["logo z mini księgą", { service: "logo", logoType: "combo", brandbook: true }, 1699],
        ["one-page", { service: "www", wwwType: "onepage" }, 2699],
        ["do 5 podstron", { service: "www", wwwType: "multipage", wwwPages: "1-5" }, 3999],
        ["sklep", { service: "www", wwwType: "shop" }, 8489],
        ["wizytówki z drukiem", { service: "druk", drukType: "wizytowka", drukPrint: true }, 298],
        ["ulotki z drukiem", { service: "druk", drukType: "ulotka", drukPrint: true }, 519],
        ["4 grafiki", { service: "social", socialPosts: "4" }, 649],
    ] as [string, Partial<Selection>, number][])("%s od właściwej kwoty", (_n, s, price) => {
        expect(low(s)).toBe(price);
    });

    it("baner to sam projekt, druk nic nie dolicza", () => {
        expect(calcPrice({ ...base, service: "druk", drukType: "banner", drukPrint: true })).toEqual([409, 809]);
    });

    it("ekspres dolicza 30% i kończy się na 9", () => {
        expect(low({ service: "logo", logoType: "wordmark", timeline: "express" })).toBe(1689);
    });

    it("dolna kwota nigdy nie przekracza górnej", () => {
        for (const drukType of ["wizytowka", "ulotka", "plakat", "banner"] as const)
            for (const drukPrint of [true, false]) {
                const [a, b] = calcPrice({ ...base, service: "druk", drukType, drukPrint })!;
                expect(a).toBeLessThanOrEqual(b);
            }
    });
});

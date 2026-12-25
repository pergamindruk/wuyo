import { describe, expect, it } from "vitest";
import { CHAT_SYSTEM_PROMPT, SHOW_PRICES } from "@/lib/chat-prompt";
import { APPAREL_TIERS, COMBO_PACKAGES, DESIGN_ROWS, formatPln, printRows } from "@/data/offer";

// Czat ma podawać te same ceny co /cennik (jedno źródło: src/data/offer.ts).
describe("ceny w czacie zgodne z cennikiem", () => {
    it("czat podaje ceny", () => {
        expect(SHOW_PRICES).toBe(true);
    });

    it("każdy wiersz tabeli druku jest w prompcie z tą samą ceną", () => {
        for (const r of printRows()) {
            expect(CHAT_SYSTEM_PROMPT).toContain(
                `- ${r.name}, ${r.qty}: z gotowego pliku ${formatPln(r.fileOnly)}, z projektem ${formatPln(r.withDesign)}`,
            );
        }
    });

    it("odzież, projekty i zestawy mają ceny z cennika", () => {
        for (const t of APPAREL_TIERS) for (const p of t.prices) expect(CHAT_SYSTEM_PROMPT).toContain(formatPln(p));
        for (const d of DESIGN_ROWS) expect(CHAT_SYSTEM_PROMPT).toContain(`- ${d.name}: ${d.price}`);
        for (const c of COMBO_PACKAGES) expect(CHAT_SYSTEM_PROMPT).toContain(`- ${c.name}: ${formatPln(c.price)}`);
    });

    it("wizytówki: kwoty z decyzji 25.12.2026", () => {
        const cards = printRows().filter((r) => r.name.startsWith("Wizytówki"));
        expect(cards.filter((r) => !r.name.includes("soft-touch")).map((r) => r.fileOnly / 100)).toEqual([99, 139, 189, 289, 429]);
        expect(cards.filter((r) => r.name.includes("soft-touch")).map((r) => r.fileOnly / 100)).toEqual([129, 179, 249, 379, 569]);
    });

    it("dostawa, menu z drukiem i jedyny rabat z cennika", () => {
        for (const s of ["Paczkomat InPost: 16,99 zł", "Kurier: 20,99 zł", "Paczkomat 20,99 zł, kurier 25,99 zł", "15% taniej"]) expect(CHAT_SYSTEM_PROMPT).toContain(s);
        expect(CHAT_SYSTEM_PROMPT).toContain(`Menu restauracyjne, projekt z drukiem: od ${formatPln(49900)}`);
        expect(CHAT_SYSTEM_PROMPT).toMatch(/„na jutro”/);
    });

    it("bez starych cen wizytówek i gramatury 300 g", () => {
        expect(CHAT_SYSTEM_PROMPT).not.toContain("300 g");
        expect(CHAT_SYSTEM_PROMPT).not.toMatch(/Wizytówki od 129|od 369 zł/);
        expect(CHAT_SYSTEM_PROMPT).not.toContain("${");
    });
});

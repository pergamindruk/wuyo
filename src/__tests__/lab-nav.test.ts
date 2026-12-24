import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { LAB_SECTIONS, LAB_TOOLS, TOOLS_PAGE, activeSection, sectionTabs } from "@/lib/lab/nav";

const LAB = path.join(process.cwd(), "src/app/lab");
const all = [...LAB_SECTIONS.flatMap((s) => [s, ...(s.tabs ?? [])]), TOOLS_PAGE, ...LAB_TOOLS.flatMap((g) => g.items)];

describe("menu /lab", () => {
    it.each([...new Set(all.map((p) => p.href))])("%s ma swoją stronę", (href) => {
        expect(fs.existsSync(path.join(LAB, href.replace("/lab", ""), "page.tsx"))).toBe(true);
    });

    it("każda strona panelu jest osiągalna z menu", () => {
        const hidden = new Set(["login", "nowe-haslo", "dzis", "social-dashboard"]);
        const pages = fs.readdirSync(LAB, { withFileTypes: true })
            .filter((d) => d.isDirectory() && !hidden.has(d.name) && fs.existsSync(path.join(LAB, d.name, "page.tsx")))
            .map((d) => `/lab/${d.name}`);
        expect(pages.filter((p) => !all.some((x) => x.href === p))).toEqual([]);
    });

    it("podświetla właściwą sekcję i zakładkę", () => {
        expect(activeSection("/lab")?.label).toBe("Dziś");
        expect(activeSection("/lab/klienci/abc")?.label).toBe("Klienci i zlecenia");
        expect(activeSection("/lab/centrum/pliki")?.href).toBe(TOOLS_PAGE.href);
        expect(sectionTabs("/lab/klienci/abc").active).toBe("/lab/klienci");
        expect(sectionTabs("/lab").tabs).toEqual([]);
    });
});

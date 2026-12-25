import { describe, expect, it } from "vitest";
import { formatPln, APPAREL_TIERS, DESIGN_ROWS } from "@/data/offer";
import { PRINT_PRODUCTS } from "@/data/print-products";
import { projectService, projects } from "@/lib/projects";

const from = (id: string) => `${PRINT_PRODUCTS.find((p) => p.id === id)!.variants[0].priceNum} zł`;

describe("realizacje", () => {
    it("każda karta ma link do usługi, ceny zgadzają się z cennikiem", () => {
        for (const p of projects) for (const l of ["pl", "en"] as const) expect(projectService(p.id, l), p.title).toBeTruthy();
        expect(projectService(2, "pl")?.label).toContain(from("wizytowki"));
        expect(projectService(1, "pl")?.label).toContain(from("naklejki"));
        expect(projectService(6, "pl")?.label.replace(/\s/g, " ")).toContain(formatPln(APPAREL_TIERS[0].prices[0]).replace(/\s/g, " "));
        expect(DESIGN_ROWS.find((r) => r.name.startsWith("Projekt baneru"))?.price).toBe(projectService(13, "pl")?.label.replace("Projekt baneru ", ""));
    });
});

import { describe, expect, it } from "vitest";
import { META_LIMIT, metaDescription } from "@/lib/meta-description";
import { getAllPosts } from "@/lib/blog";

describe("metaDescription", () => {
    it("krótki tekst zostaje bez zmian", () => expect(metaDescription("Krótko.")).toBe("Krótko."));
    it("zostawia pełne zdania", () => {
        const a = `${"a".repeat(80)}.`;
        expect(metaDescription(`${a} ${"B".repeat(90)}.`)).toBe(a);
    });
    it("za długie zdanie tnie na słowie", () => {
        const out = metaDescription("słowo ".repeat(60));
        expect(out.length).toBeLessThanOrEqual(META_LIMIT);
        expect(out).toMatch(/słowo…$/);
    });
    it("każdy wpis mieści się w limicie", () => {
        for (const p of getAllPosts()) expect(metaDescription(p.seoDescription ?? p.excerpt).length, p.slug).toBeLessThanOrEqual(META_LIMIT);
    });
});

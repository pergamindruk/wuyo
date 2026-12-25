import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { getAllPosts } from "@/lib/blog";

const entries = sitemap();
const byUrl = new Map(entries.map((e) => [e.url.replace("https://wuyo.pl", "") || "/", e]));

describe("mapa strony", () => {
    it("strony stałe mają datę zmiany treści, nie datę wdrożenia", () => {
        for (const path of ["/", "/druk", "/kontakt", "/en/printing", "/regulamin"]) expect(byUrl.get(path)?.lastModified, path).toBeInstanceOf(Date);
        const now = Date.now();
        for (const e of entries) if (e.lastModified) expect(new Date(e.lastModified).getTime(), e.url).toBeLessThanOrEqual(now);
        expect(new Date(byUrl.get("/en/portfolio")!.lastModified!).toISOString().slice(0, 10)).toBe("2026-11-10");
    });

    it("strony tylko po polsku nie udają, że mają wersję angielską", () => {
        for (const path of ["/kontakt", "/banery-rzeszow", "/poprawa-logo-z-canvy"]) expect(byUrl.get(path)?.alternates).toBeUndefined();
    });

    it("każdy wpis z mapy jest na liście bloga", () => {
        const slugs = new Set(getAllPosts().map((p) => `/blog/${p.slug}`));
        for (const path of byUrl.keys()) if (path.startsWith("/blog/")) expect(slugs.has(path), path).toBe(true);
        expect(slugs.has("/blog/torby-bawelniane-z-nadrukiem")).toBe(true);
    });
});

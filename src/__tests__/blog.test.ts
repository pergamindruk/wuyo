import { describe, it, expect } from "vitest";
import { extractFaq, getAllPosts, getPost, getRelatedPosts } from "@/lib/blog";

describe("extractFaq", () => {
    it("wyciąga pary pytanie/odpowiedź z sekcji FAQ", () => {
        const faq = extractFaq(
            "## Wstęp\n\nTekst.\n\n## FAQ\n\n**Ile to kosztuje?**\n\nOd 99 zł.\n\n**Jak długo trwa?**\n\n1–3 dni robocze.\n"
        );
        expect(faq).toEqual([
            { question: "Ile to kosztuje?", answer: "Od 99 zł." },
            { question: "Jak długo trwa?", answer: "1–3 dni robocze." },
        ]);
    });

    it("czyści markdown z odpowiedzi (linki, pogrubienia)", () => {
        const faq = extractFaq("## FAQ\n\n**Gdzie oferta?**\n\nNa stronie [druk w Rzeszowie](/druk-rzeszow) — **konkretnie**.\n");
        expect(faq[0].answer).toBe("Na stronie druk w Rzeszowie — konkretnie.");
    });

    it("zatrzymuje się na kolejnym nagłówku H2", () => {
        const faq = extractFaq("## FAQ\n\n**Pytanie?**\n\nOdpowiedź.\n\n## Kontakt\n\n**To nie jest pytanie**\n\nTekst.\n");
        expect(faq).toHaveLength(1);
    });

    it("przyjmuje nagłówek „Najczęstsze pytania” i odpowiedź zaraz pod pytaniem", () => {
        const faq = extractFaq(
            "## Najczęstsze pytania\n\n**Czy wystarczy Facebook?**\nNa początek może wystarczyć.\n\n**Czy zmienię coś sam?**\nTak, w WordPressie.\n"
        );
        expect(faq).toEqual([
            { question: "Czy wystarczy Facebook?", answer: "Na początek może wystarczyć." },
            { question: "Czy zmienię coś sam?", answer: "Tak, w WordPressie." },
        ]);
    });

    it("przyjmuje pytania jako nagłówki H3", () => {
        const faq = extractFaq(
            "## FAQ\n\n### Czy domena będzie moja?\n\nTak, rejestruję ją na Twoją firmę.\n\n### Co jest w cenie?\n\nProjekt i serwer.\n\n## Kontakt\n\nTekst.\n"
        );
        expect(faq).toEqual([
            { question: "Czy domena będzie moja?", answer: "Tak, rejestruję ją na Twoją firmę." },
            { question: "Co jest w cenie?", answer: "Projekt i serwer." },
        ]);
    });

    it("zwraca pustą tablicę gdy artykuł nie ma sekcji FAQ", () => {
        expect(extractFaq("## Wstęp\n\nTekst bez FAQ.\n")).toEqual([]);
    });
});

describe("artykuły na blogu", () => {
    it("każdy wpis z sekcją FAQ daje poprawne dane strukturalne", () => {
        const withFaq = getAllPosts()
            .map((meta) => ({ slug: meta.slug, faq: extractFaq(getPost(meta.slug).content) }))
            .filter((post) => post.faq.length > 0);

        expect(withFaq.length).toBeGreaterThan(0);
        const slugs = withFaq.map((post) => post.slug);
        expect(slugs).toContain("strona-internetowa-dla-malej-firmy");
        expect(slugs).toContain("tania-strona-internetowa-na-co-uwazac");
        for (const post of withFaq) {
            for (const item of post.faq) {
                expect(item.question, post.slug).toMatch(/\?$/);
                expect(item.answer.length, post.slug).toBeGreaterThan(20);
                expect(item.answer, post.slug).not.toContain("**");
            }
        }
    });
});

describe("getImageSize", () => {
    it("czyta prawdziwe wymiary z pliku WebP", async () => {
        const { getImageSize } = await import("@/lib/blog");
        expect(getImageSize("/realizacje/memorial-wizytowka-mockup.webp")).toEqual({ width: 1600, height: 1138 });
        expect(getImageSize("/realizacje/projekt-etykiet.webp")).toEqual({ width: 864, height: 1184 });
        expect(getImageSize("/realizacje/cg-tshirt.webp")).toEqual({ width: 2100, height: 1400 });
    });

    it("zwraca undefined dla nieistniejącego pliku", async () => {
        const { getImageSize } = await import("@/lib/blog");
        expect(getImageSize("/realizacje/nie-ma-takiego-pliku.webp")).toBeUndefined();
    });

    it("każdy wpis ze zdjęciem ma poprawne wymiary i alt", () => {
        const withImage = getAllPosts().map((m) => getPost(m.slug)).filter((p) => p.image);
        expect(withImage.length).toBeGreaterThan(0);
        for (const post of withImage) {
            expect(post.imageSize, post.slug).toBeDefined();
            expect(post.imageSize!.width, post.slug).toBeGreaterThan(100);
            expect(post.imageAlt, post.slug).toBeTruthy();
        }
    });
});

describe("getRelatedPosts", () => {
    it("nie proponuje wpisu, który właśnie czytamy", () => {
        for (const post of getAllPosts()) {
            const related = getRelatedPosts(post.slug);
            expect(related.map((r) => r.slug), post.slug).not.toContain(post.slug);
        }
        // Przechodzi przez wszystkie wpisy; przy rosnącym blogu i równoległych testach 5 s to za mało.
    }, 30_000);

    it("każdy wpis dostaje trzy propozycje", () => {
        for (const post of getAllPosts()) {
            expect(getRelatedPosts(post.slug).length, post.slug).toBe(3);
        }
    });

    it("najpierw sięga po wpisy z tej samej kategorii", () => {
        const posts = getAllPosts();
        for (const post of posts) {
            const sameCategory = posts.filter((p) => p.category === post.category && p.slug !== post.slug);
            if (sameCategory.length === 0) continue;
            const first = getRelatedPosts(post.slug)[0];
            expect(first.category, post.slug).toBe(post.category);
        }
    });
});

describe("spójność wpisów", () => {
    it("każdy wpis ma linki do innych artykułów — żadnych sierot", () => {
        const posts = getAllPosts().map((m) => getPost(m.slug));
        const inbound = new Map(posts.map((p) => [p.slug, 0]));
        for (const post of posts) {
            const links = new Set([...post.content.matchAll(/\]\((\/blog\/[a-z0-9-]+)\)/g)].map((m) => m[1].split("/").pop()!));
            expect(links.size, `${post.slug} nie linkuje do innych wpisów`).toBeGreaterThan(0);
            for (const target of links) {
                expect(inbound.has(target), `${post.slug} linkuje do nieistniejącego ${target}`).toBe(true);
                inbound.set(target, (inbound.get(target) ?? 0) + 1);
            }
        }
        for (const [slug, count] of inbound) {
            expect(count, `${slug} nie ma żadnego linku przychodzącego`).toBeGreaterThan(0);
        }
    });
});

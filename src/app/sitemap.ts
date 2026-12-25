import { SHOP_CATEGORIES, SHOP_PRODUCTS } from "@/data/shop/products";
import { DELIVERY_INFO_PATH, RETURNS_PATH, SALES_TERMS_PATH, SHOP_HOME, SHOP_LAUNCHED, TEAM_PATH, TERMS_PATH, WITHDRAWAL_PATH, categoryPath, productPath } from "@/lib/shop/config";
import { MetadataRoute } from "next";
import { getAllPosts, getBlogPairs } from "@/lib/blog";
import { ROUTES, type RouteKey } from "@/lib/i18n";

const BASE = "https://wuyo.pl";
const abs = (p: string) => `${BASE}${p === "/" ? "" : p}`;

/**
 * Priorytety wg mapy intencji (wuyo-poprawki.md, 4.5): usługi 1.0/0.9, cennik 0.9,
 * strony lokalne 0.8, blog 0.7. Angielska wersja niżej, bo główny rynek to Polska.
 */
const PL_PRIORITY: Record<RouteKey, number> = {
    home: 1,
    logo: 0.9,
    websites: 0.9,
    print: 0.9,
    apparel: 1,
    pricing: 0.9,
    portfolio: 0.8,
    designerRzeszow: 0.8,
    websitesRzeszow: 0.8,
    printRzeszow: 0.8,
    blog: 0.7,
    about: 0.6,
    calculator: 0.6,
    privacy: 0.2,
};

/**
 * Dzień ostatniej prawdziwej zmiany treści, z historii git. Zmieniasz teksty albo ceny
 * na stronie: popraw datę. Zmiana kodu albo wyglądu się nie liczy. Nigdy data wdrożenia.
 * Strony spoza listy idą bez lastmod.
 */
const LAST_CHANGED: Record<string, string> = {
    "/": "2026-12-25",
    "/logo": "2026-12-25",
    "/strony-www": "2026-12-25",
    "/druk": "2026-12-25",
    "/odziez": "2026-12-25",
    "/cennik": "2026-12-25",
    "/kalkulator": "2026-12-25",
    "/realizacje": "2026-12-25",
    "/o-mnie": "2026-12-25",
    "/grafik-rzeszow": "2026-12-25",
    "/strony-internetowe-rzeszow": "2026-12-25",
    "/druk-rzeszow": "2026-12-25",
    "/kontakt": "2026-12-25",
    "/wizytowki-laminowane": "2026-12-25",
    "/banery-rzeszow": "2026-12-25",
    "/poprawa-logo-z-canvy": "2026-12-25",
    "/regulamin": "2026-12-25",
    "/polityka-prywatnosci": "2026-12-24",
    "/en": "2026-12-25",
    "/en/logo-design": "2026-12-25",
    "/en/printing": "2026-12-25",
    "/en/apparel-printing": "2026-12-25",
    "/en/pricing": "2026-12-25",
    "/en/price-calculator": "2026-12-25",
    "/en/graphic-designer-rzeszow": "2026-12-25",
    "/en/printing-rzeszow": "2026-12-25",
    "/en/websites": "2026-12-24",
    "/en/web-design-rzeszow": "2026-12-24",
    "/en/about": "2026-12-24",
    "/en/privacy-policy": "2026-12-24",
    "/en/portfolio": "2026-11-10",
};
const lastChanged = (path: string) => (LAST_CHANGED[path] ? { lastModified: new Date(LAST_CHANGED[path]) } : {});

/**
 * Strony świadomie tylko po polsku, więc bez hreflang: kontakt ma na stronach /en własny
 * formularz (#kontakt), wizytówki są na /en/printing, a banery i poprawa logo z Canvy odpowiadają na polskie frazy.
 */
const PL_ONLY: { path: string; priority: number }[] = [
    { path: "/kontakt", priority: 0.7 },
    { path: "/wizytowki-laminowane", priority: 0.9 },
    { path: "/banery-rzeszow", priority: 0.8 },
    { path: "/poprawa-logo-z-canvy", priority: 0.8 },
    { path: SALES_TERMS_PATH, priority: 0.2 },
];

// hreflang w mapie strony, a nie tylko w <head>: Google dostaje pary PL/EN
// także dla adresów, których jeszcze nie odwiedził.
function languages(pl: string, en: string) {
    return { languages: { "pl-PL": abs(pl), en: abs(en), "x-default": abs(pl) } };
}

// Sklep trafia do mapy dopiero po starcie (NEXT_PUBLIC_SHOP_LAUNCHED). Koszyk i zamówienie mają noindex.
function shopEntries(): MetadataRoute.Sitemap {
    if (!SHOP_LAUNCHED) return [];
    const paths: [string, number][] = [
        [SHOP_HOME, 0.9],
        [TEAM_PATH, 0.8],
        ...SHOP_CATEGORIES.map((c): [string, number] => [categoryPath(c.id), 0.8]),
        ...SHOP_PRODUCTS.map((p): [string, number] => [productPath(p.slug), 0.8]),
        [DELIVERY_INFO_PATH, 0.3],
        [RETURNS_PATH, 0.3],
        [WITHDRAWAL_PATH, 0.2],
        [TERMS_PATH, 0.2],
    ];
    return paths.map(([path, priority]) => ({ url: abs(path), changeFrequency: "monthly" as const, priority }));
}

export default function sitemap(): MetadataRoute.Sitemap {
    // Wszystkie artykuły pochodzą z plików MDX. Nie dopisuj wpisów ręcznie.
    // Strony stałe biorą datę z LAST_CHANGED, wpisy z frontmattera.
    const plPosts = getAllPosts();
    const enPosts = getAllPosts("en");
    const pairs = getBlogPairs(); // slug PL -> slug EN

    const newestPl = plPosts[0] ? new Date(plPosts[0].dateModified ?? plPosts[0].date) : undefined;
    const newestEn = enPosts[0] ? new Date(enPosts[0].dateModified ?? enPosts[0].date) : undefined;

    const staticEntries: MetadataRoute.Sitemap = (Object.keys(ROUTES) as RouteKey[]).flatMap((key) => {
        const r = ROUTES[key];
        const alt = languages(r.pl, r.en);
        const isBlog = key === "blog";
        return [
            {
                url: abs(r.pl),
                ...(isBlog && newestPl ? { lastModified: newestPl } : lastChanged(r.pl)),
                changeFrequency: (key === "home" || isBlog ? "weekly" : "monthly") as "weekly" | "monthly",
                priority: PL_PRIORITY[key],
                alternates: alt,
            },
            {
                url: abs(r.en),
                ...(isBlog && newestEn ? { lastModified: newestEn } : lastChanged(r.en)),
                changeFrequency: "monthly" as const,
                priority: key === "home" ? 0.5 : 0.4,
                alternates: alt,
            },
        ];
    });

    const plOnly: MetadataRoute.Sitemap = PL_ONLY.map((p) => ({
        url: abs(p.path),
        ...lastChanged(p.path),
        changeFrequency: "monthly" as const,
        priority: p.priority,
    }));

    const enBySlug = new Map(enPosts.map((p) => [p.slug, p]));
    const blogPl: MetadataRoute.Sitemap = plPosts.map((p) => {
        const enSlug = pairs[p.slug];
        return {
            url: abs(`/blog/${p.slug}`),
            lastModified: new Date(p.dateModified ?? p.date),
            changeFrequency: "monthly" as const,
            priority: 0.7,
            ...(enSlug && enBySlug.has(enSlug) ? { alternates: languages(`/blog/${p.slug}`, `/en/blog/${enSlug}`) } : {}),
        };
    });
    const blogEn: MetadataRoute.Sitemap = enPosts.map((p) => ({
        url: abs(`/en/blog/${p.slug}`),
        lastModified: new Date(p.dateModified ?? p.date),
        changeFrequency: "monthly" as const,
        priority: 0.3,
        ...(p.translationOf ? { alternates: languages(`/blog/${p.translationOf}`, `/en/blog/${p.slug}`) } : {}),
    }));

    // /audyt świadomie poza mapą (2 odsłony przez pół roku); strona działa pod swoim adresem.
    return [...staticEntries, ...shopEntries(), ...plOnly, ...blogPl, ...blogEn];
}

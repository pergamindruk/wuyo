/**
 * BreadcrumbList do danych strukturalnych. Pierwszy element to zawsze strona główna.
 * Użycie: <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["Cennik", "/cennik"]])) }} />
 */
export function breadcrumbSchema(items: [name: string, path: string][], locale: "pl" | "en" = "pl") {
    const all: [string, string][] = [[locale === "en" ? "Home" : "Strona główna", locale === "en" ? "/en" : "/"], ...items];
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: all.map(([name, path], i) => ({
            "@type": "ListItem",
            position: i + 1,
            name,
            item: `https://wuyo.pl${path === "/" ? "" : path}`,
        })),
    };
}

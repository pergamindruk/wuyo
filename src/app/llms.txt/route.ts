import { CARD } from "@/data/price-tokens";
import { getAllPosts } from "@/lib/blog";
import { staticGoogleReviews } from "@/data/google-reviews-static";

// Krótki opis firmy dla asystentów AI (ChatGPT, Perplexity, Claude). Jako route, bo *.txt
// jest w .gitignore. Ceny tylko te, które już są na stronach usług.
const LLMS_TXT = `# WUYO Dobra Grafa

> Studio graficzne Mateusza Machosia z Rzeszowa. Logo, identyfikacja wizualna, strony internetowe na Next.js, druk wizytówek i ulotek, nadruk na odzieży. Dla małych i średnich firm z Rzeszowa, Podkarpacia i całej Polski.

Kontakt: kontakt@wuyo.pl, +48 725 182 053. Pracownia za Rzeszowem, spotkania i odbiór w Rzeszowie po umówieniu. Ocena w Google: ${staticGoogleReviews.rating.toFixed(1).replace(".", ",")} (liczba opinii: ${staticGoogleReviews.total}).

## Usługi

- [Projektowanie logo](https://wuyo.pl/logo): logo od 1 299 zł, logo z mini księgą znaku 1 699 zł, 3 koncepcje, pliki i prawa autorskie w cenie.
- [Strony internetowe](https://wuyo.pl/strony-www): one-page od 2 699 zł, strona do 5 podstron 3 999 zł, sklep od 8 489 zł. Ceny to kwoty do zapłaty.
- [Druk](https://wuyo.pl/druk): wizytówki laminowane 50 szt. z gotowego pliku od ${CARD.f50} zł, 100 szt. z projektem ${CARD.d100} zł, wysyłka w całej Polsce.
- [Odzież z nadrukiem](https://wuyo.pl/odziez): DTF od 1 sztuki, personalizacja, haft.
- [Kalkulator cen](https://wuyo.pl/kalkulator)
- [Wizytówki laminowane](https://wuyo.pl/wizytowki-laminowane)

## Lokalnie, Rzeszów

- [Grafik Rzeszów](https://wuyo.pl/grafik-rzeszow)
- [Banery reklamowe Rzeszów](https://wuyo.pl/banery-rzeszow)
- [Strony internetowe Rzeszów](https://wuyo.pl/strony-internetowe-rzeszow)
- [Druk Rzeszów](https://wuyo.pl/druk-rzeszow)

## Więcej

- [Realizacje](https://wuyo.pl/realizacje)
- [O mnie](https://wuyo.pl/o-mnie)
- [Blog: ceny i porady o grafice, stronach i druku](https://wuyo.pl/blog)
`;

export const dynamic = "force-static";

// Lista wpisów z plików .mdx, pogrupowana po kategorii. Nowy wpis trafia tu sam przy wdrożeniu.
function blogSection(): string {
    const byCategory = new Map<string, string[]>();
    for (const post of getAllPosts("pl")) {
        const category = post.category || "Inne";
        const line = `- [${post.title}](https://wuyo.pl/blog/${post.slug}): ${post.excerpt}`;
        byCategory.set(category, [...(byCategory.get(category) ?? []), line]);
    }
    const groups = [...byCategory].map(([category, lines]) => `### ${category}\n\n${lines.join("\n")}`);
    return `\n## Wpisy na blogu\n\n${groups.join("\n\n")}\n`;
}

export function GET() {
    return new Response(LLMS_TXT + blogSection(), {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
}

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { Locale } from "@/lib/i18n";
import { fillPrices } from "@/data/price-tokens";

// Wpisy polskie w content/blog, angielskie w content/blog-en. Angielski wpis ma w nagłówku
// translationOf: <slug polskiego>, z tego biorą się pary hreflang i przełącznik języka.
const POSTS_DIRS: Record<Locale, string> = {
    pl: path.join(process.cwd(), "src/content/blog"),
    en: path.join(process.cwd(), "src/content/blog-en"),
};

export interface PostMeta {
    slug: string;
    title: string;
    /**
     * Krótszy tytuł wyłącznie dla wyników wyszukiwania. Google pokazuje około
     * 60 znaków, a dobry nagłówek na stronie bywa dłuższy — bez tego pola
     * trzeba by wybierać między jednym a drugim. Gdy go nie ma, idzie `title`.
     */
    seoTitle?: string;
    /**
     * Krótszy opis tylko do wyników Google (do ~155 znaków). Zajawka pod tytułem
     * na stronie może być dłuższa. Gdy pola nie ma, idzie `excerpt`.
     */
    seoDescription?: string;
    excerpt: string;
    date: string;
    readTime: string;
    category: string;
    dateModified?: string;
    image?: string;
    imageAlt?: string;
    /** Tylko we wpisach angielskich: slug polskiego oryginału. */
    translationOf?: string;
}

export interface ImageSize {
    width: number;
    height: number;
}

export interface FaqItem {
    question: string;
    answer: string;
}

export interface Post extends PostMeta {
    content: string;
    imageSize?: ImageSize;
}

/**
 * Czyta wymiary obrazka z nagłówka pliku w /public — bez zewnętrznych zależności.
 * Dzięki temu next/image dostaje prawdziwe proporcje i strona nie skacze przy wczytywaniu.
 * Obsługuje WebP (VP8, VP8L, VP8X) i PNG. Zwraca undefined, jeśli formatu nie rozpoznano.
 */
export function getImageSize(publicPath: string): ImageSize | undefined {
    const file = path.join(process.cwd(), "public", publicPath.replace(/^\//, ""));
    if (!fs.existsSync(file)) return undefined;

    const head = Buffer.alloc(64);
    const handle = fs.openSync(file, "r");
    try {
        fs.readSync(handle, head, 0, 64, 0);
    } finally {
        fs.closeSync(handle);
    }

    if (head.toString("ascii", 0, 4) === "RIFF" && head.toString("ascii", 8, 12) === "WEBP") {
        const format = head.toString("ascii", 12, 16);
        if (format === "VP8X") {
            return { width: head.readUIntLE(24, 3) + 1, height: head.readUIntLE(27, 3) + 1 };
        }
        if (format === "VP8 ") {
            return { width: head.readUInt16LE(26) & 0x3fff, height: head.readUInt16LE(28) & 0x3fff };
        }
        if (format === "VP8L") {
            const bits = head.readUInt32LE(21);
            return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
        }
        return undefined;
    }

    if (head.toString("ascii", 1, 4) === "PNG") {
        return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
    }

    return undefined;
}

export function getAllPosts(locale: Locale = "pl"): PostMeta[] {
    const POSTS_DIR = POSTS_DIRS[locale];
    if (!fs.existsSync(POSTS_DIR)) return [];
    const files = fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith(".mdx"));
    return files
        .map((file) => {
            const slug = file.replace(".mdx", "");
            const raw = fillPrices(fs.readFileSync(path.join(POSTS_DIR, file), "utf-8"), locale);
            const { data } = matter(raw);
            return { slug, ...data } as PostMeta;
        })
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPost(slug: string, locale: Locale = "pl"): Post {
    const file = path.join(POSTS_DIRS[locale], `${slug}.mdx`);
    const raw = fillPrices(fs.readFileSync(file, "utf-8"), locale);
    const { data, content } = matter(raw);
    const post = { slug, ...data, content } as Post;
    if (post.image) post.imageSize = getImageSize(post.image);
    return post;
}

/**
 * Wpisy proponowane pod artykułem: najpierw z tej samej kategorii,
 * potem najnowsze pozostałe. Bieżący wpis zawsze wypada z listy.
 */
export function getRelatedPosts(slug: string, limit = 3, locale: Locale = "pl"): PostMeta[] {
    const all = getAllPosts(locale).filter((p) => p.slug !== slug);
    const current = all.length ? getAllPosts(locale).find((p) => p.slug === slug) : undefined;
    const sameCategory = current ? all.filter((p) => p.category === current.category) : [];
    const rest = all.filter((p) => !sameCategory.includes(p));
    return [...sameCategory, ...rest].slice(0, limit);
}

export function getAllSlugs(locale: Locale = "pl"): string[] {
    const POSTS_DIR = POSTS_DIRS[locale];
    if (!fs.existsSync(POSTS_DIR)) return [];
    return fs
        .readdirSync(POSTS_DIR)
        .filter((f) => f.endsWith(".mdx"))
        .map((f) => f.replace(".mdx", ""));
}

/** Zamienia markdown na czysty tekst — schema.org nie przyjmuje formatowania. */
function stripMarkdown(text: string): string {
    return text
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/[*_`]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

/** Nagłówek sekcji FAQ: "## FAQ" albo "## Najczęstsze pytania". */
const FAQ_HEADING = /^##\s+(?:FAQ|Najczęstsze pytania)\s*$/m;

/** Pytanie jako "**Pytanie?**" albo "### Pytanie?" w osobnej linii. */
function matchQuestion(line: string): string | null {
    const bold = line.match(/^\*\*(.+?)\*\*$/);
    if (bold) return bold[1];
    const h3 = line.match(/^###\s+(.+?)\s*$/);
    return h3 ? h3[1] : null;
}

/**
 * Wyciąga pary pytanie/odpowiedź z sekcji "## FAQ" (albo "## Najczęstsze pytania").
 * Pytanie: "**Pytanie?**" albo "### Pytanie?", odpowiedź w tym samym bloku
 * (linia niżej) albo w kolejnych akapitach.
 * Zwraca pustą tablicę, jeśli artykuł nie ma sekcji FAQ.
 */
export function extractFaq(content: string): FaqItem[] {
    const match = FAQ_HEADING.exec(content);
    if (!match) return [];

    const afterHeading = content.slice(match.index + match[0].length);
    const section = afterHeading.split(/^##\s+/m)[0];
    const items: FaqItem[] = [];
    let current: FaqItem | null = null;

    const addAnswer = (text: string) => {
        if (!current) return;
        const answer = stripMarkdown(text);
        if (!answer) return;
        current.answer = current.answer ? `${current.answer} ${answer}` : answer;
    };

    for (const raw of section.split(/\n\s*\n/)) {
        const block = raw.trim();
        if (!block) continue;

        const [firstLine, ...rest] = block.split("\n");
        const question = matchQuestion(firstLine.trim());
        if (question) {
            if (current) items.push(current);
            current = { question: stripMarkdown(question), answer: "" };
            addAnswer(rest.join("\n"));
        } else {
            addAnswer(block);
        }
    }
    if (current) items.push(current);

    return items.filter((item) => item.question && item.answer);
}

/** Pary wpisów: slug polski -> slug angielski (tylko przetłumaczone). */
export function getBlogPairs(): Record<string, string> {
    const pairs: Record<string, string> = {};
    for (const p of getAllPosts("en")) {
        if (p.translationOf) pairs[p.translationOf] = p.slug;
    }
    return pairs;
}

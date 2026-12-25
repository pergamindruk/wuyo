import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import { BlogIndex } from "@/components/blog/BlogIndex";
import { getAllPosts } from "@/lib/blog";
import { alternatesFor } from "@/lib/i18n";

const metadata: Metadata = {
    title: { absolute: "Blog WUYO: ceny, pliki do druku i strony dla małych firm" },
    description: "Konkretne poradniki Mateusza z WUYO: ile kosztuje logo, strona i nadruk, jak przygotować plik do druku i czego unikać przy zamówieniu.",
    openGraph: {
        title: "Blog WUYO: ceny, pliki do druku i strony dla małych firm",
        description: "Konkretne poradniki Mateusza z WUYO: ile kosztuje logo, strona i nadruk, jak przygotować plik do druku i czego unikać przy zamówieniu.",
        images: ["/og-image.webp"],
        url: "https://wuyo.pl/blog",
    },
    alternates: alternatesFor("blog", "pl"),
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/blog", metadata);
}

export default function BlogPage() {
    return (
        <div className="flex-1 w-full">
            <BlogIndex posts={getAllPosts()} locale="pl" />
        </div>
    );
}

import { seoMeta } from "@/lib/seo-overrides";
import { MDXRemote } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { getAllSlugs, getPost, getRelatedPosts, extractFaq, getBlogPairs } from "@/lib/blog";
import { alternatesForPaths } from "@/lib/i18n";
import { metaDescription } from "@/lib/meta-description";
import { mdxComponents } from "@/components/blog/MDXComponents";
import type { Metadata } from "next";
import remarkGfm from "remark-gfm";
import { BUSINESS_REF, PERSON_NAME, PERSON_REF } from "@/lib/business-schema";
import { breadcrumbSchema } from "@/lib/breadcrumbs";

function formatDate(date: string): string {
    return new Date(date).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric" });
}

interface Props {
    params: Promise<{ slug: string }>;
}

// Tylko wpisy z generateStaticParams. Bez tego nieistniejący adres (np. literówka
// w linku) dostawał kod 200 z noindex zamiast prawdziwego 404 — soft 404 w GSC.
export const dynamicParams = false;

export async function generateStaticParams() {
    return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    try {
        const post = getPost(slug);
        const ogImage = post.image ?? "/og-image.webp";
        const description = metaDescription(post.seoDescription ?? post.excerpt);
        // Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
        return seoMeta(`/blog/${slug}`, {
            // Markę dokleja szablon z layoutu — tutaj byłaby drugi raz.
            title: post.seoTitle ?? post.title,
            description,
            openGraph: {
                title: post.title,
                description,
                type: "article",
                url: `https://wuyo.pl/blog/${slug}`,
                images: [ogImage],
            },
            twitter: {
                card: "summary_large_image",
                title: post.title,
                description,
                images: [ogImage],
            },
            // hreflang do angielskiego tłumaczenia, jeśli istnieje (content/blog-en, translationOf).
            alternates: alternatesForPaths(
                { pl: `/blog/${slug}`, en: getBlogPairs()[slug] ? `/en/blog/${getBlogPairs()[slug]}` : undefined },
                "pl",
            ),
        });
    } catch {
        return {};
    }
}

export default async function ArticlePage({ params }: Props) {
    const { slug } = await params;
    let post;
    try {
        post = getPost(slug);
    } catch {
        notFound();
    }

    const faq = extractFaq(post.content);
    const related = getRelatedPosts(slug);
    const imageUrl = post.image ? `https://wuyo.pl${post.image}` : "https://wuyo.pl/og-image.webp";
    // Zdjęcia pionowe zwężamy, żeby nie spychały treści artykułu poza ekran.
    const isPortrait = !!post.imageSize && post.imageSize.height > post.imageSize.width;
    // Widoczna data aktualizacji: AI i Google czytają ją z treści, nie tylko ze schematu.
    const updated = post.dateModified && post.dateModified !== post.date ? post.dateModified : null;

    return (
        <div className="flex-1 w-full">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "BlogPosting",
                        headline: post.title,
                        description: post.excerpt,
                        image: [imageUrl],
                        datePublished: post.date,
                        dateModified: post.dateModified ?? post.date,
                        inLanguage: "pl-PL",
                        articleSection: post.category,
                        author: PERSON_REF,
                        // Ten sam węzeł co w layout.tsx, więc ten sam typ (LocalBusiness).
                        publisher: {
                            ...BUSINESS_REF,
                            logo: { "@type": "ImageObject", url: "https://wuyo.pl/logo_wuya2.webp" },
                        },
                        mainEntityOfPage: { "@type": "WebPage", "@id": `https://wuyo.pl/blog/${slug}` },
                    }),
                }}
            />

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(breadcrumbSchema([["Blog", "/blog"], [post.title, `/blog/${slug}`]])),
                }}
            />

            {faq.length > 0 && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify({
                            "@context": "https://schema.org",
                            "@type": "FAQPage",
                            mainEntity: faq.map((item) => ({
                                "@type": "Question",
                                name: item.question,
                                acceptedAnswer: { "@type": "Answer", text: item.answer },
                            })),
                        }),
                    }}
                />
            )}

            <section className="relative pt-40 pb-12 px-6 md:pt-48">
                <div className="max-w-3xl mx-auto">
                    <Link
                        href="/blog"
                        className="inline-flex items-center gap-2 text-white/60 hover:text-gold transition-colors text-sm mb-8"
                    >
                        <ArrowLeft size={14} aria-hidden="true" /> Wróć do bloga
                    </Link>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-6">
                        <span className="eyebrow text-xs">{post.category}</span>
                        <span className="text-white/20" aria-hidden="true">·</span>
                        <Link href="/o-mnie" rel="author" className="text-white/80 text-xs underline underline-offset-4 hover:text-gold">{PERSON_NAME}</Link>
                        <span className="text-white/20" aria-hidden="true">·</span>
                        <span className="text-white/60 text-xs">{post.readTime} czytania</span>
                        <span className="text-white/20" aria-hidden="true">·</span>
                        <time className="text-white/60 text-xs" dateTime={post.date}>
                            {formatDate(post.date)}
                        </time>
                        {updated && (
                            <>
                                <span className="text-white/20" aria-hidden="true">·</span>
                                <span className="text-white/60 text-xs">
                                    Zaktualizowano: <time dateTime={updated}>{formatDate(updated)}</time>
                                </span>
                            </>
                        )}
                    </div>
                    <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-6">{post.title}</h1>
                    <p className="text-lg text-white/60 leading-relaxed">{post.excerpt}</p>

                    {post.image && (
                        <figure className={`mt-10 ${isPortrait ? "max-w-sm mx-auto" : ""}`}>
                            <Image
                                src={post.image}
                                alt={post.imageAlt ?? post.title}
                                width={post.imageSize?.width ?? 1200}
                                height={post.imageSize?.height ?? 800}
                                priority
                                sizes={isPortrait ? "(max-width: 768px) 100vw, 384px" : "(max-width: 768px) 100vw, 768px"}
                                className="w-full h-auto rounded-2xl border border-white/10"
                            />
                        </figure>
                    )}
                </div>
            </section>

            <article className="px-6 pb-20">
                <div className="max-w-3xl mx-auto">
                    <MDXRemote
                        source={post.content}
                        components={mdxComponents}
                        options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
                    />
                </div>
            </article>

            {related.length > 0 && (
                <section className="px-6 pb-4 max-w-3xl mx-auto">
                    <div className="pt-10 border-t border-white/10">
                        <h2 className="text-2xl font-bold text-white mb-8">Przeczytaj też</h2>
                        <div className="grid gap-5 md:grid-cols-3">
                            {related.map((item) => (
                                <Link key={item.slug} href={`/blog/${item.slug}`} className="glass-card p-5 block group">
                                    {item.image && (
                                        <div className="relative w-full aspect-[4/3] mb-4 rounded-xl overflow-hidden border border-white/10">
                                            <Image
                                                src={item.image}
                                                alt={item.imageAlt ?? item.title}
                                                fill
                                                sizes="(max-width: 768px) 100vw, 220px"
                                                className="object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        </div>
                                    )}
                                    <span className="eyebrow text-xs">{item.category}</span>
                                    <h3 className="text-base font-bold text-white mt-2 mb-2 leading-snug group-hover:text-gold transition-colors">
                                        {item.title}
                                    </h3>
                                    <span className="text-white/60 text-xs">{item.readTime} czytania</span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <div className="px-6 pb-20 max-w-3xl mx-auto">
                <div className="pt-10 border-t border-white/10">
                    <Link href="/blog" className="inline-flex items-center gap-2 text-white/60 hover:text-gold transition-colors text-sm">
                        <ArrowLeft size={14} aria-hidden="true" /> Więcej artykułów
                    </Link>
                </div>
            </div>
        </div>
    );
}

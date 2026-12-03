import Link from "next/link";
import { ArrowLeft, Tag } from "lucide-react";
import { Spotlight } from "@/components/ui/spotlight";
import { AnimatedSection } from "@/components/AnimatedSection";
import { PricingSection } from "@/components/pricing/PricingSection";
import { FAQSection } from "@/components/FAQSection";
import { faqs } from "@/data/faq";
import { priceRanges } from "@/data/pricing";

// Schemat FAQ generowany z tych samych danych, które renderuje FAQSection —
// Google wymaga, żeby schemat miał pokrycie w treści strony, a jedno źródło
// gwarantuje, że nie rozjadą się przy edycji.
const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((f) => ({
        "@type": "Question",
        "name": f.question,
        "acceptedAnswer": { "@type": "Answer", "text": f.answer },
    })),
};

import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import { alternatesFor } from "@/lib/i18n";

const metadata: Metadata = {
    title: "Cennik grafiki, druku i stron WWW w Rzeszowie",
    description: "Jawne widełki: logo od 1 099 zł, wizytówki z projektem od 369 zł, baner od 439 zł, strona od 2 449 zł. Projekt i druk w jednym miejscu.",
    openGraph: {
        title: "Cennik | WUYO Dobra Grafa",
        description: "Pakiety z konkretnymi cenami i widełki dla pojedynczych usług — grafika, druk, odzież, strony www.",
        images: ["/og-image.webp"],
        url: "https://wuyo.pl/cennik",
    },
    twitter: {
        card: "summary_large_image",
        title: "Cennik | WUYO Dobra Grafa",
        description: "Jawne widełki: logo od 1 099 zł, baner od 439 zł, druk wizytówek od 129 zł, strona od 2 449 zł. Wycena konkretna po jednej wiadomości.",
        images: ["/og-image.webp"],
    },
    alternates: alternatesFor("pricing", "pl"),
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/cennik", metadata);
}

// ─── Helper: karta cenowa ──────────────────────────────────────────────────────

function PricingCard({
    title,
    items,
    note,
}: {
    title: string;
    items: { name: string; price: string }[];
    note?: string;
}) {
    return (
        <div className="rounded-2xl border border-white/10 bg-navy-dark/80 backdrop-blur-sm overflow-hidden">
            <div className="px-5 py-4 bg-gradient-to-br from-gold/10 to-transparent border-b border-white/5">
                <h3 className="font-bold text-white text-base leading-tight">{title}</h3>
            </div>
            <div className="divide-y divide-white/5">
                {items.map((item) => (
                    <div
                        key={item.name}
                        className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-white/5 transition-colors group"
                    >
                        <span className="text-white/70 text-sm group-hover:text-white transition-colors leading-snug">
                            {item.name}
                        </span>
                        <span className="text-gold font-bold text-sm shrink-0 whitespace-nowrap">
                            {item.price}
                        </span>
                    </div>
                ))}
            </div>
            {note && (
                <p className="px-5 py-3 text-white/60 text-xs border-t border-white/5">{note}</p>
            )}
        </div>
    );
}

// ─── Strona ────────────────────────────────────────────────────────────────────

export default function PricingPage() {
    return (
        <main className="min-h-screen w-full bg-navy-dark pt-36 md:pt-48 pb-20 px-4 md:px-8 relative overflow-hidden">
            <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />

            <div className="max-w-7xl mx-auto relative z-10">

                {/* HEADER */}
                <AnimatedSection animateOnMount>
                    <div className="mb-14">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-white/60 hover:text-gold transition-colors mb-6 font-medium text-sm"
                        >
                            <ArrowLeft size={16} /> Wróć na stronę główną
                        </Link>
                        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                            <div>
                                <p className="eyebrow mb-2">cennik</p>
                                <h1 className="text-3xl md:text-5xl font-bold text-white">
                                    Gramy w <span className="text-gold">otwarte karty</span>.
                                </h1>
                                <p className="text-white/50 mt-3 max-w-xl text-sm md:text-base">
                                    Zero niespodzianek na rachunku.
                                </p>
                            </div>
                            <Link
                                href="/#kontakt"
                                className="btn-gold px-8 py-3 rounded-full font-bold text-sm shrink-0 self-start md:self-auto shadow-[0_0_25px_rgba(255,235,82,0.25)]"
                            >
                                Zapytaj o wycenę →
                            </Link>
                        </div>
                    </div>
                </AnimatedSection>

                {/* ── PAKIETY (nowa sekcja cennika) ──────────────────── */}
                <PricingSection className="pb-12" id="pakiety" />

                {/* ── WIDEŁKI CENOWE ─────────────────────────────────── */}
                <AnimatedSection delay={0.05}>
                    <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-12" />
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                        Ile kosztują pojedyncze usługi
                    </h2>
                    <p className="text-white/50 text-sm mb-8 max-w-2xl">
                        Widełki, żebyś wiedział, ile to mniej więcej kosztuje. Dokładna
                        kwota zależy od zakresu. Napisz, czego potrzebujesz, a policzę konkretnie.
                    </p>
                </AnimatedSection>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {priceRanges.map((group, i) => (
                        <AnimatedSection key={group.title} delay={0.1 + 0.05 * i}>
                            <PricingCard title={group.title} items={group.items} note={group.note} />
                        </AnimatedSection>
                    ))}
                </div>

                <AnimatedSection delay={0.25}>
                    <p className="text-white/60 text-sm mt-6 max-w-3xl">
                        Przy stronie przed startem ustalamy liczbę podstron, funkcje i materiały do dostarczenia. Dopracowanie zaakceptowanego kierunku jest w cenie; nowe podstrony, funkcje lub zmiana zaakceptowanej koncepcji wymagają osobnej wyceny.
                    </p>
                </AnimatedSection>

                {/* Rabat na zamówienia łączone */}
                <AnimatedSection delay={0.3}>
                    <div className="bg-[#ffeb52] text-[#1c1b17] rounded-2xl p-5 flex items-start gap-4 mt-8">
                        <div className="shrink-0 mt-0.5">
                            <Tag size={22} />
                        </div>
                        <div>
                            <p className="font-bold text-base leading-snug">
                                Zamów 2 lub więcej produktów, a każdy kolejny będzie 15% taniej.
                            </p>
                            <p className="font-medium text-sm mt-1 opacity-80">
                                Projekty spójne wizualnie, druk w jednej partii, jeden kontakt.
                            </p>
                        </div>
                    </div>
                </AnimatedSection>

                <AnimatedSection delay={0.35}>
                    <p className="text-white/60 text-xs mt-6 max-w-2xl">
                        50% zaliczki przed startem, 50% po zakończeniu. Cena ustalona przed startem
                        to cena końcowa. Więcej wariantów odzieży na{" "}
                        <Link href="/odziez" className="text-gold hover:underline">
                            stronie odzieży
                        </Link>
                        .
                    </p>
                </AnimatedSection>

                {/* ── CTA KOŃCOWE ──────────────────────────────────────── */}
                <AnimatedSection delay={0.2}>
                    <div className="mt-14 flex flex-col items-center text-center gap-6">
                        <p className="text-white/60 max-w-2xl text-sm md:text-base">
                            Nie wiesz, od czego zacząć? Napisz. W 24 godziny dostaniesz konkretny plan i wycenę.
                        </p>
                        <Link
                            href="/#kontakt"
                            className="btn-gold px-10 py-4 rounded-full font-bold inline-flex items-center gap-2 shadow-[0_0_25px_rgba(255,235,82,0.3)] hover:shadow-[0_0_45px_rgba(255,235,82,0.5)] transition-all hover:scale-105 active:scale-95"
                        >
                            Napisz do mnie
                        </Link>
                    </div>
                </AnimatedSection>

            </div>

            <FAQSection />

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />
        </main>
    );
}

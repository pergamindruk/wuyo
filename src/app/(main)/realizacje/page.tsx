import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { PortfolioGallery } from "@/components/PortfolioGallery";
import { projects } from "@/lib/projects";
import { staticGoogleReviews } from "@/data/google-reviews-static";
import { odmienOpinie } from "@/lib/polish-format";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { portfolioCollectionSchema } from "@/lib/portfolio-schema";
import { alternatesFor } from "@/lib/i18n";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
const metadata: Metadata = {
    title: "Realizacje: logo, strony WWW, druk i odzież",
    description: "Prawdziwe zlecenia z Rzeszowa i okolic: logo, wizytówki, strony WWW, banery i koszulki z nadrukiem. Zobacz, co powstało dla firm podobnych do Twojej.",
    alternates: alternatesFor("portfolio", "pl"),
    openGraph: {
        type: "website",
        locale: "pl_PL",
        siteName: "WUYO",
        title: "Realizacje: logo, strony WWW, druk i odzież | WUYO",
        description: "Prawdziwe zlecenia z Rzeszowa i okolic: logo, wizytówki, strony WWW, banery i koszulki z nadrukiem. Zobacz, co powstało dla firm podobnych do Twojej.",
        url: "https://wuyo.pl/realizacje",
    },
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/realizacje", metadata);
}

const portfolioSchema = portfolioCollectionSchema(projects);

const stats = [
    { value: staticGoogleReviews.rating.toFixed(1).replace(".", ","), label: `ocena w Google, ${staticGoogleReviews.total} ${odmienOpinie(staticGoogleReviews.total)}` },
    { value: "24h", label: "na wycenę" },
    { value: "100%", label: "praw do projektu dla Ciebie" },
];

export default function RealizacjePage() {
    return (
        <div className="w-full">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["Realizacje", "/realizacje"]])) }} />
            {/* ── Hero ── */}
            <section className="relative pt-40 pb-16 px-6 md:px-12 overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden" aria-hidden>
                    <span
                        className="font-black text-white/[0.025] tracking-tighter"
                        style={{ fontSize: "clamp(6rem,18vw,16rem)", fontFamily: "var(--font-ava-meridian)" }}
                    >
                        PRACE
                    </span>
                </div>

                <div className="max-w-6xl mx-auto relative z-10">
                    <AnimatedSection animateOnMount hero>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-white/60 hover:text-white/70 text-sm font-medium transition-colors mb-8 group"
                        >
                            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                            Strona główna
                        </Link>

                        <p className="eyebrow mb-4">Dowody, nie obietnice</p>
                        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                            Realizacje
                        </h1>
                        <p className="text-white/60 text-lg max-w-2xl leading-relaxed mb-12">
                            Każda karta to prawdziwe zlecenie: co klient zamówił i co dostał. Kliknij, żeby zobaczyć więcej zdjęć. Pod kartą jest link do usługi z dzisiejszą ceną.
                        </p>

                        {/* Statystyki */}
                        <div className="flex flex-wrap gap-8">
                            {stats.map((s) => (
                                <div key={s.label} className="flex flex-col">
                                    <span
                                        className="text-4xl font-black leading-none text-gold"
                                        style={{ fontFamily: "var(--font-ava-meridian)" }}
                                    >
                                        {s.value}
                                    </span>
                                    <span className="text-white/60 text-xs uppercase tracking-widest mt-1">{s.label}</span>
                                </div>
                            ))}
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ── Galeria – wszystkie projekty od razu ── */}
            <PortfolioGallery initialVisible={projects.length} hideHeader naPierwszymEkranie />

            <TestimonialsSection />

            {/* ── CTA ── */}
            <section className="py-24 px-6 md:px-12">
                <AnimatedSection>
                    <div className="max-w-3xl mx-auto text-center">
                        <p className="eyebrow mb-4">Twój projekt tu?</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                            Chcesz mieć tu swój projekt?
                        </h2>
                        <p className="text-white/60 mb-10 leading-relaxed">
                            Opisz, czego potrzebujesz i na kiedy. Dostaniesz wycenę z zakresem i terminem, zanim cokolwiek zaakceptujesz.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link
                                href="/#kontakt"
                                className="btn-gold px-10 py-4 inline-flex items-center justify-center font-bold text-navy shadow-[0_0_20px_rgba(255,235,82,0.3)]"
                            >
                                Wyceń projekt
                            </Link>
                            <Link
                                href="/cennik"
                                className="px-10 py-4 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/40 transition-all font-bold"
                            >
                                Zobacz cennik
                            </Link>
                        </div>
                    </div>
                </AnimatedSection>
            </section>

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(portfolioSchema) }}
            />
        </div>
    );
}

import { Suspense } from "react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { TrustedBySection } from "@/components/TrustedBySection";
import { ContactBrief } from "@/components/ContactBrief";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Mail, MessageCircle, Package, Phone, ShoppingBag, Sparkles, Star } from "lucide-react";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { HeroClientEffects, ScrollIndicator, HeroAmbientOrbs } from "@/components/HeroClientEffects";
import { HeroProducts } from "@/components/HeroProducts";
import { SectionVisual, type VisualPart } from "@/components/home/SectionVisual";
import { HeroWebThreads } from "@/components/HeroWebThreads";
import { ProductIcon } from "@/components/home/ProductIcon";
import { WorkshopPicks } from "@/components/home/WorkshopPicks";
import { PauseOffscreenAnimations } from "@/components/home/PauseOffscreenAnimations";
import { CountUp } from "@/components/motion/CountUp";
import { BUSINESS_ID, BUSINESS_NAME } from "@/lib/business-schema";
import { whatsappLink } from "@/lib/whatsapp";
import { staticGoogleReviews } from "@/data/google-reviews-static";
import {
    APPAREL_EXTRAS,
    APPAREL_TIER_LABELS,
    APPAREL_TIERS,
    AFTER_FIRST_YEAR,
    BUSINESS_CARDS,
    COMBO_PACKAGES,
    OWN_GARMENT,
    STICKERS,
    VAT_NOTE,
    VOUCHERS,
    WEBSITES,
    formatPln,
} from "@/data/offer";
import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import { alternatesFor } from "@/lib/i18n";

// Canonical + hreflang do wersji angielskiej (/en). x-default zostaje na polskiej.
const metadata: Metadata = { alternates: alternatesFor("home", "pl") };

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/", metadata);
}

// Pełny opis firmy jest w layout.tsx (to samo @id). Tutaj tylko ocena z Google,
// bo strona główna pokazuje opinie.
const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "ProfessionalService"],
    "@id": BUSINESS_ID,
    "name": BUSINESS_NAME,
};

const WA_ORDER = whatsappLink("order");
const WA_DESIGN = whatsappLink("design");

/** Przycisk WhatsApp w stylu złotego CTA. */
function WhatsappButton({ href, children, outline = false }: { href: string; children: React.ReactNode; outline?: boolean }) {
    const base = "group inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full font-bold transition-all";
    const look = outline
        ? "border border-gold/40 text-white hover:border-gold hover:bg-gold/10 hover:text-gold shadow-[0_0_15px_rgba(255,215,0,0.12)]"
        : "btn-gold text-navy shadow-[0_0_20px_rgba(255,235,82,0.35)] hover:shadow-[0_0_40px_rgba(255,235,82,0.55)]";
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={`${base} ${look}`}>
            <MessageCircle size={19} aria-hidden className="shrink-0 transition-transform group-hover:-rotate-12 group-hover:scale-110" />
            <span>{children}</span>
            <ArrowRight size={18} aria-hidden className="shrink-0 transition-transform group-hover:translate-x-1" />
        </a>
    );
}

/** Nagłówek sekcji z numerem: „01 · Odzież z nadrukiem”. */
function SectionHead({ eyebrow, title, lead, center = false, gold }: { eyebrow: string; title: string; lead?: string; center?: boolean; gold?: string }) {
    // gold: fragment tytułu ze złotym połyskiem (klasa gold-flow, 3 przebiegi i stop).
    const at = gold ? title.indexOf(gold) : -1;
    return (
        <AnimatedSection className={`mb-12 relative z-10 ${center ? "text-center" : ""}`}>
            <p className="eyebrow mb-4">{eyebrow}</p>
            <h2 className={`text-3xl md:text-5xl font-bold text-white leading-tight ${center ? "max-w-4xl mx-auto" : "max-w-4xl"}`}>
                {at < 0 || !gold ? title : (<>{title.slice(0, at)}<span className="gold-flow">{gold}</span>{title.slice(at + gold.length)}</>)}
            </h2>
            {lead && <p className={`text-white/60 mt-5 text-base md:text-lg leading-relaxed ${center ? "max-w-2xl mx-auto" : "max-w-2xl"}`}>{lead}</p>}
        </AnimatedSection>
    );
}

// Grafiki do kart sekcji „Projekty graficzne” i „Strony WWW” (/public/sekcje, przezroczyste tło).
const VIS_LOGO: VisualPart[] = [
    { src: "/sekcje/twoje-logo.webp", w: 510, h: 500, alt: "Logo na czarnym kaflu z napisem Twoje logo", className: "left-[2%] top-[2%] h-[88%]" },
    { src: "/sekcje/logo-wersje.webp", w: 660, h: 435, alt: "Trzy wersje logo: kolorowa, biała i na żółtym tle", className: "right-[1%] top-[27%] h-[66%]", delay: "-2s" },
];
const VIS_DRUK: VisualPart[] = [
    { src: "/sekcje/ulotka-plakat.webp", w: 568, h: 500, alt: "Projekt ulotki i plakatu", className: "left-[2%] top-[6%] h-[90%]" },
    { src: "/sekcje/druk-rollup.webp", w: 284, h: 489, alt: "Projekt roll-upu", className: "right-[6%] top-0 h-full", delay: "-3s" },
];
const VIS_SOCIAL: VisualPart[] = [
    { src: "/sekcje/social.webp", w: 493, h: 465, alt: "Telefon z postami w mediach społecznościowych", className: "left-1/2 -translate-x-1/2 top-0 h-full" },
];
const VIS_ONEPAGE: VisualPart[] = [
    { src: "/sekcje/laptop-one-page.webp", w: 615, h: 500, alt: "Laptop ze stroną one-page", className: "left-1/2 -translate-x-1/2 top-0 h-full" },
];
const VIS_PODSTRONY: VisualPart[] = [
    { src: "/sekcje/tablet-telefon.webp", w: 660, h: 488, alt: "Tablet i telefon ze stroną firmową z podstronami", className: "left-1/2 -translate-x-1/2 top-0 h-full", delay: "-2s" },
];

export default function Home() {
    return (
        <div className="w-full">
            {/* Pętle dekoracyjne stoją w sekcjach poza ekranem (wydajność, PageSpeed). */}
            <PauseOffscreenAnimations />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
            />

            {/* ═══════════════════════ HERO ═══════════════════════ */}
            <section className="relative md:min-h-[90vh] lg:min-h-screen overflow-hidden">
                {/* Oliwkowa poświata u góry (Figma) */}
                <div
                    className="absolute inset-x-0 top-0 pointer-events-none z-0"
                    style={{
                        height: "65%",
                        background: "radial-gradient(ellipse 85% 70% at 50% 0%, rgba(95, 115, 5, 0.72) 0%, transparent 70%)",
                    }}
                    aria-hidden
                />
                <HeroClientEffects />
                <HeroAmbientOrbs />
                <HeroWebThreads />
                {/* Przyciemnienie pod tekstem: na telefonie nitki i poświata wchodzą pod nagłówek */}
                <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-r from-navy/80 via-navy/40 to-transparent lg:hidden" aria-hidden />

                <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-12 md:min-h-[90vh] lg:min-h-screen grid grid-cols-1 xl:grid-cols-[1.1fr_1fr] gap-8 xl:gap-12 items-center justify-items-center xl:justify-items-stretch pt-32 md:pt-44 lg:pt-48 pb-24 md:pb-20">

                    {/* Tekst + CTA: na telefonie do lewej, na tablecie na środku, od xl obok bluzy */}
                    <AnimatedSection className="text-left md:text-center xl:text-left min-w-0 w-full max-w-5xl" animateOnMount={true} hero={true}>
                        <h1 className="mb-6 text-[2.15rem] leading-[1.1] sm:text-5xl lg:text-6xl xl:text-[2.55rem] min-[1440px]:text-[2.8rem] 2xl:text-[3rem] lg:whitespace-nowrap font-bold text-white tracking-tight">
                            <span className="hero-word block gold-flow">Projekty graficzne</span>
                            <span className="hero-word block" style={{ animationDelay: "0.06s" }}>Odzież z nadrukiem</span>
                            <span className="hero-word block text-white/85" style={{ animationDelay: "0.12s" }}>Wizytówki, ulotki, vouchery</span>
                        </h1>
                        <p className="hero-word text-white/75 text-base md:text-lg leading-relaxed max-w-xl md:mx-auto xl:mx-0 mb-7" style={{ animationDelay: "0.16s" }}>
                            Wysokiej jakości koszulki i bluzy z trwałego materiału. Wizytówki z laminatem błysk, mat albo soft-touch, do tego ulotki, vouchery i naklejki w stylu Twojej firmy.
                        </p>
                        {/* Ceny startowe z @/data/offer, jak w cenniku. Kafelki 2×2 na telefonie, 4 w rzędzie na komputerze. */}
                        <ul className="hero-word grid grid-cols-2 md:grid-cols-4 gap-2.5 max-w-3xl md:mx-auto xl:mx-0 xl:max-w-2xl mb-7 md:text-left" style={{ animationDelay: "0.2s" }} aria-label="Ceny startowe">
                            {[
                                { name: "Koszulka z nadrukiem", price: `od ${formatPln(APPAREL_TIERS[0].prices[0])}`, href: "/cennik#odziez" },
                                { name: "Wizytówki", price: `od ${formatPln(BUSINESS_CARDS.fileOnly)}`, href: "/cennik#druk" },
                                { name: "Logo", price: "od 1\u00a0299\u00a0zł", href: "/cennik#grafika" },
                                { name: "Strona WWW", price: WEBSITES[0].price, href: "/cennik#www" },
                            ].map((c) => (
                                <li key={c.href}>
                                    <Link href={c.href} className="flex h-full min-h-[64px] flex-col justify-center rounded-2xl border border-gold/25 bg-gold/[0.07] px-4 py-2.5 transition-colors hover:border-gold hover:bg-gold/10">
                                        <span className="text-xs text-white/65">{c.name}</span>
                                        <span className="text-base font-bold text-gold whitespace-nowrap">{c.price}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <div className="hero-word grid grid-cols-1 sm:grid-cols-[auto_auto] sm:justify-start md:justify-center xl:justify-start gap-3 mb-5" style={{ animationDelay: "0.24s" }}>
                            <Link href="#odziez" className="btn-gold whitespace-nowrap px-8 py-4 inline-flex items-center justify-center gap-2 group shadow-[0_0_20px_rgba(255,235,82,0.4)] hover:shadow-[0_0_40px_rgba(255,235,82,0.6)]">
                                <span className="font-bold text-lg text-navy">Zamów odzież lub druk</span>
                                <ArrowRight size={20} className="text-navy transition-transform group-hover:translate-x-1" aria-hidden />
                            </Link>
                            <a href={whatsappLink("order")} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap px-8 py-4 rounded-full inline-flex items-center justify-center gap-2 border border-gold/40 font-bold text-lg text-white hover:border-gold hover:text-gold transition-colors">
                                <MessageCircle size={20} className="text-gold" aria-hidden /> Napisz na WhatsApp
                            </a>
                        </div>
                        <div className="hero-word flex flex-wrap items-center md:justify-center xl:justify-start gap-x-6 gap-y-1 text-sm" style={{ animationDelay: "0.28s" }}>
                            <a href="tel:+48725182053" className="inline-flex min-h-[44px] items-center gap-2 font-bold text-white hover:text-gold">
                                <Phone size={16} className="text-gold" aria-hidden /> 725 182 053
                            </a>
                            <a href={staticGoogleReviews.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1.5 text-white/80 underline underline-offset-4 hover:text-gold">
                                <Star size={15} className="text-gold fill-gold" aria-hidden />
                                {staticGoogleReviews.rating.toFixed(1).replace(".", ",")} w Google
                            </a>
                        </div>
                    </AnimatedSection>

                    {/* PRAWA: zdjęcie odzieży i druku ze światłem z lewej góry (tylko od xl) */}
                    <div className="hidden xl:flex min-w-0 w-full items-center justify-start">
                        <HeroProducts />
                    </div>
                </div>

            </section>

            <ScrollIndicator />


            {/* ═══════════════════════ 01 · ODZIEŻ ═══════════════════════ */}
            <section id="odziez" className="relative py-24 md:py-28 px-6 md:px-12 scroll-mt-24">
                <div className="section-glow" />
                <div className="max-w-6xl mx-auto relative z-10">
                    <SectionHead
                        eyebrow="Odzież z nadrukiem"
                        title="Koszulki i bluzy na prezent, imprezę albo dla całej ekipy"
                        gold="dla całej ekipy"
                        lead="Robię nadruki DTF, folią flex/flock, a przy małych seriach firmowych także haft. Przed wgrzaniem dostajesz podgląd: najpierw widzisz, jak wzór siądzie na materiale, dopiero potem odpalam prasę."
                    />

                    {/* 3 scenariusze */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
                        {[
                            {
                                title: "Prezent / 1 sztuka", icon: "/ikony/prezent.webp",
                                lines: [`Gruba koszulka 200 g/m²: ${formatPln(APPAREL_TIERS[0].prices[0])}`, `Bluza 320 g/m²: ${formatPln(APPAREL_TIERS[1].prices[0])}`],
                                note: "Urodziny, kawalerski, rodzinny wyjazd. Bez minimum.",
                            },
                            {
                                title: "Ekipa / wyjazd / impreza", icon: "/ikony/ekipa.webp",
                                lines: [`Koszulka ${formatPln(APPAREL_TIERS[0].prices[1])} od 5 szt.`, `${formatPln(APPAREL_TIERS[0].prices[2])} od 20 szt.`, "Imię albo numer +19 zł/szt."],
                                note: "Drużyna, firma, zjazd. Lista nazwisk i rozmiarów w jednej tabelce.",
                            },
                            {
                                title: "Odzież firmowa / własne ubrania", icon: "/ikony/odziez-firmowa.webp",
                                lines: [`Twoja odzież: ${formatPln(OWN_GARMENT.small)} (do A5) / ${formatPln(OWN_GARMENT.large)} (cały przód)`, "Haft od 59 zł (od 5 szt.)"],
                                note: "Masz swoje koszulki lub polary? Nadrukuję od 1 sztuki, po sprawdzeniu metki.",
                            },
                        ].map((c, i) => (
                            <AnimatedSection key={c.title} delay={0.06 * i} className="h-full">
                                <div className="pricing-card h-full p-6 flex flex-col">
                                    <ProductIcon src={c.icon} index={i} />
                                    <h3 className="text-xl font-bold text-white mb-3">{c.title}</h3>
                                    <ul className="space-y-1.5 mb-4">
                                        {c.lines.map((l) => (
                                            <li key={l} className="text-gold font-bold text-sm">{l}</li>
                                        ))}
                                    </ul>
                                    <p className="text-white/55 text-sm leading-relaxed mt-auto">{c.note}</p>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>

                    {/* Tabela progowa */}
                    <AnimatedSection className="mb-6">
                        <div className="rounded-2xl border border-white/10 bg-navy-dark/80 overflow-x-auto" tabIndex={0} role="region" aria-label="Ceny odzieży z nadrukiem">
                            <table className="w-full text-[13px] sm:text-sm sm:min-w-[480px]">
                                <caption className="sr-only">Ceny odzieży z nadrukiem w zależności od liczby sztuk</caption>
                                <thead>
                                    <tr className="text-left text-white/50 text-xs uppercase tracking-wider border-b border-white/5">
                                        <th scope="col" className="pl-4 pr-1 sm:px-5 py-3 font-bold">Z nadrukiem</th>
                                        {APPAREL_TIER_LABELS.map((l) => (
                                            <th key={l} scope="col" className="px-1.5 last:pr-4 sm:px-4 py-3 font-bold text-right normal-case sm:uppercase tracking-normal sm:tracking-wider">{l}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {APPAREL_TIERS.map((t) => (
                                        <tr key={t.name} className="hover:bg-white/5 transition-colors">
                                            <th scope="row" className="pl-4 pr-1 sm:px-5 py-3 text-left font-normal">
                                                <span className="text-white font-bold">{t.name}</span>
                                                <span className="block text-white/60 text-xs">{t.spec}</span>
                                            </th>
                                            {t.prices.map((p, i) => (
                                                <td key={i} className={`px-1.5 last:pr-4 sm:px-4 py-3 text-right font-bold whitespace-nowrap ${i === 2 ? "text-gold" : "text-white/85"}`}>{formatPln(p)}</td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <p className="px-5 py-3 border-t border-white/5 text-xs text-white/55">
                                {APPAREL_EXTRAS.map((e) => `${e.name} ${e.price}`).join(" · ")}
                            </p>
                        </div>
                        <p className="text-white/60 text-xs mt-3">{VAT_NOTE}</p>
                    </AnimatedSection>

                    {/* Jakość odzieży (decyzja 21.12.2026): solidne koszulki zamiast najtańszych. */}
                    <AnimatedSection className="mb-5">
                        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 md:p-6">
                            <p className="text-white font-bold mb-1.5">Wysokiej jakości koszulki</p>
                            <p className="text-white/70 text-sm leading-relaxed">
                                W wielu drukarniach koszulkę z nadrukiem kupisz taniej, ale na cienkim materiale, który po kilku praniach traci kształt.
                                Ja drukuję na grubszych koszulkach 200 g/m² ze 100% bawełny i bluzach 320 g/m². Płacisz trochę więcej, a ubranie nosi się długo.
                            </p>
                        </div>
                    </AnimatedSection>

                    {/* Ramka: odzież klienta */}
                    <AnimatedSection className="mb-8">
                        <div className="rounded-2xl border border-gold/25 bg-gold/[0.04] p-5 md:p-6 flex flex-col md:flex-row gap-4 md:items-center">
                            <Package size={26} className="text-gold shrink-0" aria-hidden />
                            <p className="text-white/70 text-sm leading-relaxed">
                                <strong className="text-white">Twoja odzież:</strong> nadruk robię od 1 sztuki, ale najpierw proszę o zdjęcie metki ze składem.
                                Próbę i ustawienie prasy pod Twój materiał masz w cenie. Przy seriach zalecam 1 sztukę zapasową na próbę.{" "}
                                <Link href="/cennik#odziez" className="text-gold font-bold hover:underline whitespace-nowrap">Zasady i szczegóły →</Link>
                            </p>
                        </div>
                    </AnimatedSection>

                    <AnimatedSection className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <p className="text-white/60 text-sm md:text-base max-w-xl">
                            <Sparkles size={16} className="inline text-gold mr-1.5 -mt-0.5" aria-hidden />
                            Nie masz jeszcze pliku albo logo wymaga odświeżenia? Zaprojektuję grafikę lub wektoruję stary znak przed wgrzaniem.
                        </p>
                        <WhatsappButton href={WA_ORDER}>Wyślij pomysł i sprawdź podgląd</WhatsappButton>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══════════════════════ 02 · DRUK ═══════════════════════ */}
            <section id="druk" className="relative py-24 md:py-28 px-6 md:px-12 scroll-mt-24 bg-white/[0.015] border-y border-white/5">
                <div className="max-w-6xl mx-auto relative z-10">
                    <SectionHead
                        eyebrow="Wizytówki, vouchery i naklejki"
                        title="Wizytówki, vouchery i naklejki bez czekania na wielką drukarnię"
                        gold="bez czekania"
                        lead="Projektuję i drukuję u siebie, od małych nakładów na start. Wizytówki i papeterię laminuję, więc wytrzymają lata w portfelu i na ladzie. Płacisz za sam druk z gotowego pliku albo robimy projekt od zera, który zostaje u Ciebie pod tańsze dodruki."
                    />

                    {/* Gotowy plik vs projekt */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                        <AnimatedSection className="h-full">
                            <div className="glass-card h-full p-6 md:p-8">
                                <p className="text-xs font-bold uppercase tracking-widest text-white/50 mb-3">Masz gotowy plik?</p>
                                <p className="text-3xl md:text-4xl font-bold text-white mb-2">od <CountUp grosze={BUSINESS_CARDS.fileOnly} /></p>
                                <p className="text-white/60 text-sm">Sam druk wizytówek, {BUSINESS_CARDS.qty} Sprawdzam plik przed drukiem, za darmo.</p>
                            </div>
                        </AnimatedSection>
                        <AnimatedSection delay={0.08} className="h-full">
                            <div className="pricing-card pricing-card-featured h-full p-6 md:p-8">
                                <p className="text-xs font-bold uppercase tracking-widest text-gold mb-3">Potrzebujesz projektu?</p>
                                <p className="text-3xl md:text-4xl font-bold text-white mb-2">od <CountUp grosze={BUSINESS_CARDS.withDesign} /></p>
                                <p className="text-white/60 text-sm">Wizytówki z projektem, {BUSINESS_CARDS.qty} <strong className="text-white">Plik produkcyjny zostaje u Ciebie.</strong></p>
                            </div>
                        </AnimatedSection>
                    </div>

                    {/* 3 produkty */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
                        {[
                            { title: "Wizytówki", icon: "/ikony/wizytowki.webp", price: `sam druk od ${formatPln(BUSINESS_CARDS.fileOnly)}, z projektem od ${formatPln(BUSINESS_CARDS.withDesign)} / ${BUSINESS_CARDS.qty}`, note: "Zawsze z laminatem. Opcjonalnie kod QR do strony albo wizytówki Google." },
                            { title: "Vouchery podarunkowe", icon: "/ikony/vouchery.webp", price: `z projektem od ${formatPln(VOUCHERS.withDesign)} / ${VOUCHERS.qty}`, note: `Zawsze z laminatem. Sam druk z Twojego pliku od ${formatPln(VOUCHERS.fileOnly)}.` },
                            { title: "Naklejki", icon: "/ikony/naklejki-w.webp", price: `z projektem od ${formatPln(STICKERS.withDesign)}`, note: `Cięte po obrysie. Sam druk ${STICKERS.qty} od ${formatPln(STICKERS.fileOnly)}.` },
                        ].map((c, i) => (
                            <AnimatedSection key={c.title} delay={0.06 * i} className="h-full">
                                <div className="glass-card h-full p-6">
                                    <ProductIcon src={c.icon} index={i} />
                                    <h3 className="text-xl font-bold text-white mb-2">{c.title}</h3>
                                    <p className="text-gold font-bold text-sm mb-3">{c.price}</p>
                                    <p className="text-white/55 text-sm leading-relaxed">{c.note}</p>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>

                    <AnimatedSection className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="text-white/60 text-sm md:text-base max-w-xl space-y-2">
                            <p>
                                <Sparkles size={16} className="inline text-gold mr-1.5 -mt-0.5" aria-hidden />
                                Ulotki i plakaty też projektuję i drukuję u siebie. Przy banerach i dużych formatach przygotowuję plik pod dowolną drukarnię.
                            </p>
                            <Link href="/cennik#druk" className="inline-flex items-center gap-1 text-gold font-bold text-sm hover:underline">Pełny cennik druku →</Link>
                        </div>
                        <WhatsappButton href={WA_ORDER}>Zamów wizytówki, vouchery lub naklejki</WhatsappButton>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══════════════════════ 03 · PAKIETY ═══════════════════════ */}
            <section id="pakiety" className="relative py-24 md:py-28 px-6 md:px-12 scroll-mt-24">
                <div className="section-glow" />
                <div className="max-w-6xl mx-auto relative z-10">
                    <SectionHead
                        eyebrow="Pakiety łączone"
                        title="Zamiast klikać po kolei, wybierz zestaw pod konkretną sytuację"
                        gold="wybierz zestaw"
                        center
                    />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                        {COMBO_PACKAGES.map((p, i) => (
                            <AnimatedSection key={p.id} delay={0.07 * i} className="h-full">
                                <div className={`pricing-card relative h-full p-6 md:p-7 flex flex-col ${p.bridge ? "pricing-card-featured" : ""}`}>
                                    {p.bridge && (
                                        <span className="absolute -top-3 left-6 rounded-full bg-gold text-navy text-[11px] font-bold uppercase tracking-wider px-3 py-1 shadow-[0_0_20px_rgba(255,235,82,0.35)]">
                                            z darmową domeną na rok
                                        </span>
                                    )}
                                    <ProductIcon src={p.bridge ? "/ikony/strona-one-page.webp" : p.id === "ekipa-w-terenie" ? "/ikony/ekipa.webp" : "/ikony/vouchery.webp"} index={i} />
                                    <h3 className="text-xl font-bold text-white mb-1">{p.name}</h3>
                                    <p className="text-white/50 text-sm mb-5">{p.forWho}</p>
                                    <ul className="space-y-2 mb-6">
                                        {p.items.map((it) => (
                                            <li key={it} className="flex gap-2 text-sm text-white/75">
                                                <Check size={16} className="text-gold shrink-0 mt-0.5" aria-hidden />
                                                {it}
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="mt-auto pt-4 border-t border-white/10">
                                        <p className="text-3xl font-bold text-white"><CountUp grosze={p.price} /></p>
                                        <p className="text-white/60 text-xs mt-1">osobno {formatPln(p.separately)} · cena brutto</p>
                                    </div>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>

                    {/* Pasek: nie wiesz, co wybrać */}
                    <AnimatedSection>
                        <a
                            href={WA_ORDER}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-gold/20 bg-gold/5 px-6 md:px-8 py-5 hover:border-gold/50 hover:bg-gold/10 transition-colors"
                        >
                            <span className="text-white/80 font-medium text-center sm:text-left">
                                Nie wiesz, od czego zacząć? Napisz dwa zdania o swojej firmie, a podpowiem, co ma sens na Twoim etapie.
                            </span>
                            <span className="inline-flex items-center gap-2 text-gold font-bold shrink-0">
                                Zapytaj na WhatsApp
                                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
                            </span>
                        </a>
                    </AnimatedSection>
                </div>
            </section>


            {/* ═══════════════════════ 04 · REALIZACJE ═══════════════════════ */}
            <WorkshopPicks />

            {/* Opinie i loga klientów: dowód zaraz pod realizacjami */}
            <TestimonialsSection />
            <TrustedBySection />

            {/* ═══════════════════════ 05 · GRAFIKA ═══════════════════════ */}
            <section id="grafika" className="relative py-24 md:py-28 px-6 md:px-12 scroll-mt-24">
                <div className="max-w-6xl mx-auto relative z-10">
                    <SectionHead
                        eyebrow="Projekty graficzne i logo"
                        title="Potrzebujesz samego projektu? Logo, materiały do druku i grafiki do sieci"
                        gold="Logo, materiały do druku"
                        lead="Nie musisz zamawiać u mnie druku, żeby zlecić grafikę. Projektuję znaki i materiały, które od razu nadają się do produkcji: u mnie albo w dowolnej innej drukarni."
                    />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
                        {[
                            { visual: VIS_LOGO, title: "Logo i identyfikacja wizualna", price: "od 1 299 zł", note: "3 kierunki do wyboru, wersja pozioma, pionowa i jednokolorowa. Pliki na własność.", href: "/logo" },
                            { visual: VIS_DRUK, title: "Projekty do druku (również wielki format)", price: "od 239 zł", note: "Ulotki, plakaty i menu wydrukuję u siebie. Baner i roll-up dostajesz jako plik pod dowolną drukarnię.", href: "/cennik#grafika" },
                            { visual: VIS_SOCIAL, title: "Grafiki do internetu i mediów społecznościowych", price: "od 189 zł", note: "Posty, karuzele i okładki w jednym stylu z Twoją firmą.", href: "/cennik#grafika" },
                        ].map((c, i) => (
                            <AnimatedSection key={c.title} delay={0.06 * i} className="h-full">
                                <Link href={c.href} className="block h-full rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition-all duration-300 hover:border-gold/30 hover:bg-white/[0.04] hover:-translate-y-1 group">
                                    <SectionVisual parts={c.visual} />
                                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-gold transition-colors">{c.title}</h3>
                                    <p className="text-gold/90 font-bold text-sm mb-3">{c.price}</p>
                                    <p className="text-white/55 text-sm leading-relaxed">{c.note}</p>
                                </Link>
                            </AnimatedSection>
                        ))}
                    </div>
                    <AnimatedSection className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <p className="text-white/55 text-sm max-w-xl">Dokładna kwota zależy od zakresu. Stawki pojedynczych projektów są w <Link href="/cennik#grafika" className="text-gold underline underline-offset-2">cenniku</Link>.</p>
                        <WhatsappButton href={WA_DESIGN} outline>Zapytaj o projekt graficzny</WhatsappButton>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══════════════════════ 06 · STRONY WWW ═══════════════════════ */}
            <section id="www" className="relative py-20 md:py-24 px-6 md:px-12 scroll-mt-24 bg-white/[0.015] border-y border-white/5">
                <div className="max-w-5xl mx-auto relative z-10">
                    <SectionHead
                        eyebrow="Strony internetowe"
                        title="Kiedy wydruk już nie wystarcza, robię też stronę WWW"
                        gold="stronę WWW"
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                        {WEBSITES.map((w, i) => (
                            <AnimatedSection key={w.name} delay={0.06 * i} className="h-full">
                                <div className="glass-card group h-full p-6">
                                    <SectionVisual parts={i === 0 ? VIS_ONEPAGE : VIS_PODSTRONY} tall />
                                    <div>
                                        <h3 className="text-lg font-bold text-white mb-1">{w.name}</h3>
                                        <p className="text-gold font-bold mb-2">{w.price}</p>
                                        <p className="text-white/55 text-sm leading-relaxed">{w.note}</p>
                                    </div>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                    <AnimatedSection className="mb-8">
                        <div className="rounded-2xl border border-white/10 p-5 md:p-6">
                            <p className="text-white font-bold mb-4">Co po pierwszym roku? Bez abonamentu</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {AFTER_FIRST_YEAR.map((v) => (
                                    <div key={v.name}>
                                        <p className="text-sm text-white/80"><strong className="text-white">{v.name}:</strong> <span className="text-gold font-bold">{v.price}</span></p>
                                        <p className="text-white/50 text-sm mt-1">{v.note}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </AnimatedSection>
                    <AnimatedSection>
                        <Link href="/strony-internetowe-rzeszow" className="group inline-flex items-center gap-2 px-8 py-3.5 rounded-full border border-gold/40 text-white font-bold hover:border-gold hover:bg-gold/10 hover:text-gold transition-all">
                            Zobacz szczegóły stron WWW
                            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" aria-hidden />
                        </Link>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══════════════════════ O MNIE (krótko) ═══════════════════════ */}
            <section id="o-mnie" className="py-24 px-6 md:px-12 relative overflow-hidden">
                <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-gold/5 blur-[120px] rounded-full -translate-y-1/2 -translate-x-1/2 pointer-events-none" />
                <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-[auto_1fr] gap-10 md:gap-14 items-center relative z-10">
                    <AnimatedSection className="w-full flex justify-center">
                        <div className="relative w-48 h-48 md:w-60 md:h-60 group">
                            <div className="absolute inset-0 bg-gold/20 blur-[50px] rounded-full scale-110 group-hover:scale-125 transition-transform duration-700" />
                            <div className="relative w-full h-full rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.5)] transform -rotate-3 group-hover:rotate-0 transition-transform duration-500">
                                <Image
                                    src="/mateusz-machos.webp"
                                    alt="Mateusz Machoś, założyciel WUYO, grafik z Rzeszowa"
                                    fill
                                    sizes="(max-width: 768px) 192px, 240px"
                                    className="object-cover object-[center_30%] transition-transform duration-700 group-hover:scale-110"
                                />
                            </div>
                        </div>
                    </AnimatedSection>
                    <AnimatedSection delay={0.15}>
                        <p className="eyebrow mb-4">Kto to robi</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-5">Cześć, jestem Mateusz</h2>
                        <p className="text-white/60 leading-relaxed mb-4">
                            WUYO to studio z Rzeszowa: projektuję logo i strony, sam drukuję wizytówki, ulotki i naklejki, a koszulki i bluzy z nadrukiem DTF robię od 1 sztuki. Pracuję sam, bez działu obsługi i pośredników. Rozmawiasz z osobą, która projektuje Twoją grafikę i robi Twoje koszulki, a cenę i termin znasz, zanim zaczniemy.
                            Robię dla firm z Rzeszowa i okolic, ale też dla osób prywatnych: koszulka na prezent, na wieczór kawalerski czy dla całej rodziny.
                        </p>
                        <Link href="/o-mnie" className="group inline-flex items-center gap-1.5 text-gold font-bold hover:underline">
                            Więcej o mnie
                            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden />
                        </Link>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══════════════════════ KONTAKT ═══════════════════════ */}
            <section id="napisz" className="relative px-6 md:px-12 pt-8 pb-4 scroll-mt-24">
                <AnimatedSection className="max-w-5xl mx-auto">
                    <div className="relative overflow-hidden rounded-3xl border border-gold/25 bg-gradient-to-br from-gold/10 via-navy-dark to-navy-dark p-8 md:p-12 text-center">
                        <div className="section-glow" />
                        <h2 className="relative text-3xl md:text-4xl font-bold text-white mb-4">Masz plik, pomysł albo szybkie pytanie?</h2>
                        <p className="relative text-white/65 max-w-2xl mx-auto mb-8 leading-relaxed">
                            Napisz krótko, czego potrzebujesz i na kiedy. Odbiór w Rzeszowie umawiamy w wiadomości (pracownia jest za miastem, ale zabieram gotowe zamówienia do Rzeszowa na koniec dnia) albo wysyłam paczką.
                        </p>
                        <div className="relative flex flex-col sm:flex-row items-center justify-center gap-4">
                            <WhatsappButton href={WA_ORDER}>Napisz na WhatsApp</WhatsappButton>
                            <a href="mailto:kontakt@wuyo.pl" className="group inline-flex items-center gap-2 px-8 py-4 rounded-full border border-white/20 text-white font-bold hover:border-gold hover:text-gold transition-colors">
                                <Mail size={18} aria-hidden className="transition-transform group-hover:-translate-y-0.5" />
                                Wyślij e-mail
                            </a>
                        </div>
                        <p className="relative text-white/60 text-xs mt-6">Wolisz formularz? Jest niżej.</p>
                    </div>
                </AnimatedSection>
            </section>

            <Suspense fallback={null}>
                <ContactBrief />
            </Suspense>

            {/* Zapowiedź sklepu: bez linku, sklep jeszcze w budowie */}
            <div className="px-6 md:px-12 pb-12">
                <p className="max-w-3xl mx-auto flex items-center justify-center gap-2.5 text-center text-xs md:text-sm text-white/60 border border-dashed border-white/10 rounded-full px-5 py-3">
                    <ShoppingBag size={16} className="text-gold/70 shrink-0" aria-hidden />
                    W przygotowaniu: sklep online z gotowymi kartkami okolicznościowymi, limitowanymi koszulkami i plakatami.
                </p>
            </div>
        </div>
    );
}

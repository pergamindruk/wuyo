import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import { PageFaq, type FaqEntry } from "@/components/PageFaq";
import { faqPageSchema } from "@/lib/faq-schema";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Spotlight } from "@/components/ui/spotlight";
import { AnimatedSection } from "@/components/AnimatedSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { PackagesSection } from "@/components/PackagesSection";
import { ContactBrief } from "@/components/ContactBrief";
import { Suspense } from "react";
import { BUSINESS_REF } from "@/lib/business-schema";
import { alternatesFor } from "@/lib/i18n";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
import { PauseOffscreenAnimations } from "@/components/home/PauseOffscreenAnimations";
import { PrintDecor } from "@/components/motion/PrintDecor";
import { Marquee } from "@/components/motion/Marquee";
const metadata: Metadata = {
    title: "Wizytówki i ulotki z projektem, zamów online",
    description: "Projekt i druk wizytówek, ulotek i voucherów z wysyłką w całej Polsce. Wizytówki 50 szt. z projektem od 369 zł, sam druk od 129 zł.",
    openGraph: {
        locale: "pl_PL",
        siteName: "WUYO",
        title: "Druk wizytówek i ulotek: projekt i druk | WUYO",
        description: "Projekt i druk małej papeterii w jednym miejscu. Wizytówki z projektem od 369 zł, sam druk od 129 zł. Rzeszów i cała Polska.",
        url: "https://wuyo.pl/druk",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Druk wizytówek i ulotek: projekt i druk | WUYO",
        description: "Wizytówki z projektem od 369 zł, sam druk od 129 zł. Projekt + druk w jednym miejscu.",
    },
    alternates: alternatesFor("print", "pl"),
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/druk", metadata);
}

// Jedna tablica zasila widoczną sekcję FAQ i schemat FAQPage — Google
// wymaga, żeby dane strukturalne miały pokrycie w treści strony.
const faqs: FaqEntry[] = [
    {
        q: "Ile kosztują wizytówki z projektem?",
        a: "Wizytówki 50 szt. od 129 zł, jeśli masz gotowy projekt. Z projektem graficznym od 369 zł, 100 szt. z projektem od 439 zł. W cenie druk dwustronny na papierze 300 g z laminatem na błysk.",
    },
    {
        q: "Czy wizytówki są laminowane?",
        a: "Tak. Wizytówki i papeterię laminuję, więc nie wycierają się w portfelu, nie łapią wilgoci od rąk i nie strzępią się na rogach. Wytrzymają lata. W wielu drukarniach dostaniesz wizytówki taniej, ale bez laminatu, i po kilku tygodniach noszenia to widać.",
    },
    {
        q: "Jak szybko dostanę wydruk?",
        a: "Wizytówki i naklejki drukuję u siebie. Zwykle ~3 dni robocze od zatwierdzenia projektu. Wysyłka kurierem lub odbiór osobisty w Rzeszowie.",
    },
    {
        q: "Czy mogę zamówić mały nakład, np. 50 wizytówek?",
        a: "Tak. Wizytówki, ulotki i naklejki drukuję u siebie od 50 sztuk. Nie obowiązują mnie minimalne nakłady dużych drukarni, które zwykle zaczynają od 250 sztuk.",
    },
    {
        q: "Czy zajmujesz się tylko projektem, czy też drukiem?",
        a: "Jedno i drugie. Nie musisz szukać osobno grafika i drukarni, tłumaczyć, co i jak wydrukować, ani wysyłać plików w odpowiednich formatach. Dostajesz gotową rzecz.",
    },
    {
        q: "Kto drukuje i co, jeśli plik nie nadaje się do druku?",
        a: "Drukuję sam, bez podwykonawców. Każdy plik sprawdzam przed drukiem: skalę, spady, kolory i rozdzielczość. Jeśli coś jest nie tak, mówię, co poprawić, albo poprawiam sam. Błąd w pliku, który przygotowałem ja, poprawiam na swój koszt. Zmiany w treści po akceptacji projektu to już nowa robota.",
    },
];

const faqSchema = faqPageSchema(faqs);

const drukSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Druk wizytówek, ulotek i voucherów",
    "description": "Projekt graficzny i druk małej papeterii — wizytówki, ulotki, vouchery, bannery, naklejki. Projekt + druk w jednym miejscu.",
    "provider": BUSINESS_REF,
    "areaServed": [
        { "@type": "City", "name": "Rzeszów" },
        { "@type": "Country", "name": "Polska" },
    ],
    "offers": [
        { "@type": "Offer", "name": "Wizytówki – projekt + druk", "price": "369", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Ulotki – projekt + druk", "price": "519", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Vouchery – projekt + druk", "price": "359", "priceCurrency": "PLN" },
    ],
};

const products = [
    {
        name: "Wizytówki",
        desc: "Standard 85×55 mm, papier 300 g z laminatem na błysk, wytrzyma lata. Projekt od zera, bez szablonów z internetu.",
        price: "od 369 zł",
        details: ["Projekt graficzny", "Druk dwustronny", "Papier 300 g/m²", "Wykończenie błysk", "Od 50 szt."],
    },
    {
        name: "Ulotki",
        desc: "A5, A6 lub DL. Jednostronne i dwustronne. Projekt, który przyciąga wzrok i zachęca do działania.",
        price: "od 519 zł",
        details: ["Projekt graficzny", "Format A5 / A6 / DL", "Druk jednostronny lub dwustronny", "Kreda 130 g", "Od 50 szt."],
    },
    {
        name: "Vouchery",
        desc: "Dobry prezent dla klientów. Voucher, który wygląda elegancko, a nie jak bilet parkingowy.",
        price: "od 359 zł",
        details: ["Projekt graficzny", "Format dowolny", "Perforacja lub bez", "Numeracja opcjonalna", "Min. 50 szt."],
    },
    {
        name: "Menu restauracyjne",
        desc: "Karty dań, które sprzedają. Układ, który prowadzi wzrok klienta do dań z największą marżą.",
        price: "od 499 zł",
        details: ["Projekt graficzny", "Format A4 / A5 lub niestandardowy", "Druk dwustronny", "Laminowanie opcjonalne", "Od 1 szt."],
    },
    {
        name: "Rollup / Banner",
        desc: "Na wydarzenia i targi. Projekt w stylu Twojej firmy, gotowy do druku w dużym formacie.",
        price: "od 329 zł",
        details: ["Projekt graficzny", "Plik gotowy do druku (300 dpi)", "Pomoc w doborze wymiarów", "Druk na życzenie", "Termin do 5 dni"],
    },
    {
        name: "Naklejki i etykiety",
        desc: "Na produkty, opakowania, kopertowanie. Wycinane konturowo lub na arkuszach.",
        price: "od 279 zł",
        details: ["Projekt graficzny", "Dowolny kształt i rozmiar", "Folie standardowe i premium", "Wersja do druku lokalnego", "Min. 50 szt."],
    },
];

export default function DrukPage() {
    return (
        <div className="flex-1 w-full">
            <PauseOffscreenAnimations />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["Druk", "/druk"]])) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(drukSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            {/* ═══ HERO ═══ */}
            <section className="relative min-h-[60vh] flex flex-col items-center justify-center text-center px-6 pt-40 pb-20 md:pt-48 overflow-hidden">
                <PrintDecor top="top-36 md:top-56" />
                <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />

                <AnimatedSection className="relative z-10 max-w-3xl" animateOnMount={true}>
                    <p className="eyebrow mb-4">Projekt + druk · wysyłka w całej Polsce</p>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                        Wizytówki, ulotki,<br />
                        <span className="bg-gradient-to-r from-[#FFEB52] to-[#e5d34a] bg-clip-text text-transparent">
                            vouchery i więcej.
                        </span>
                    </h1>
                    <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Projekt i druk w jednym miejscu. Nie musisz szukać drukarni, tłumaczyć, co i jak wydrukować, ani przesyłać plików w 5 formatach. Wizytówki i papeterię laminuję, więc wytrzymają lata. Gotową rzecz dostajesz pod drzwi. Jesteś z Rzeszowa?{" "}
                        <Link href="/druk-rzeszow" className="text-gold hover:underline">Odbierz wizytówki osobiście</Link>.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="/#kontakt"
                            className="btn-gold px-10 py-4 inline-flex items-center justify-center gap-3 group shadow-[0_0_20px_rgba(255,235,82,0.4)] hover:shadow-[0_0_40px_rgba(255,235,82,0.6)]"
                        >
                            <span className="font-bold text-lg text-navy">Zamów wycenę</span>
                            <ArrowRight size={20} className="text-navy group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </div>
                </AnimatedSection>
            </section>

            {/* ═══ PRODUKTY ═══ */}
            <Marquee label="Druk firmowy" rows={[["Wizytówki zawsze z laminatem", "Vouchery z laminatem", "Naklejki cięte po obrysie", "Plik sprawdzam za darmo"], ["Projekt i druk w jednym miejscu", "Małe nakłady", "Paczkomat albo kurier", "Zwykle ~3 dni robocze"]]} />

            <section className="py-24 px-6 md:px-12 relative">
                <div className="section-glow" />
                <div className="max-w-6xl mx-auto relative z-10">
                    <AnimatedSection className="text-center mb-16">
                        <p className="eyebrow mb-4">Co drukujemy</p>
                        <h2 className="text-3xl md:text-5xl font-bold text-white">
                            Mała papeteria,<br />duże wrażenie
                        </h2>
                    </AnimatedSection>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {products.map((product, i) => (
                            <AnimatedSection key={i} delay={i * 0.08}>
                                <div className="glass-card p-8 h-full flex flex-col gap-5">
                                    <div className="flex items-start justify-between gap-4">
                                        <h3 className="text-xl font-bold text-white">{product.name}</h3>
                                        <span className="text-gold font-bold text-sm whitespace-nowrap">{product.price}</span>
                                    </div>
                                    <p className="text-white/60 text-sm leading-relaxed flex-1">{product.desc}</p>
                                    <ul className="space-y-2 mt-auto">
                                        {product.details.map((detail, j) => (
                                            <li key={j} className="flex items-center gap-2 text-white/50 text-xs">
                                                <CheckCircle2 size={14} className="text-gold shrink-0" />
                                                {detail}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══ CROSS-SELL ═══ */}
            <section className="py-12 px-6 md:px-12">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection>
                        <div className="glass-card p-6 md:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center border border-white/5">
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Potrzebujesz też logo?</p>
                                <Link href="/logo" className="font-bold text-white hover:text-gold transition-colors text-sm">Logo dla firmy →</Link>
                                <p className="text-white/60 text-xs mt-1">od 1 299 zł</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Potrzebujesz strony?</p>
                                <Link href="/strony-www" className="font-bold text-white hover:text-gold transition-colors text-sm">Strony internetowe →</Link>
                                <p className="text-white/60 text-xs mt-1">od 2 699 zł · Next.js</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Koszulki, bluzy?</p>
                                <Link href="/odziez" className="font-bold text-white hover:text-gold transition-colors text-sm">Nadruk na odzieży →</Link>
                                <p className="text-white/60 text-xs mt-1">od 99 zł/szt · bez minimum</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Jesteś z Rzeszowa?</p>
                                <Link href="/druk-rzeszow" className="font-bold text-white hover:text-gold transition-colors text-sm">Druk w Rzeszowie →</Link>
                                <p className="text-white/60 text-xs mt-1">odbiór osobisty · 1–3 dni</p>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══ JAK TO DZIAŁA ═══ */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <p className="eyebrow mb-4">Prosty proces</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">
                            Od briefu do drzwi w kilku krokach
                        </h2>
                    </AnimatedSection>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                        <div className="hidden md:block absolute top-7 left-[calc(16.5%+1rem)] right-[calc(16.5%+1rem)] h-px bg-gradient-to-r from-gold/30 via-white/10 to-gold/30" />
                        {[
                            { num: "1", title: "Wypełniasz brief", desc: "Mówisz mi, co chcesz osiągnąć, ja pytam o resztę. Zajmuje to 15 minut." },
                            { num: "2", title: "Projektuję i akceptujesz", desc: "Dostajesz projekt do wglądu. Poprawiam do skutku, bez liczenia rund." },
                            { num: "3", title: "Drukuję i wysyłam", desc: "Drukuję gotowe pliki. Wydruki trafiają prosto do Twojej firmy." },
                        ].map((step, i) => (
                            <AnimatedSection key={i} delay={i * 0.15} className="text-center">
                                <div className="w-14 h-14 rounded-2xl bg-gold/10 border border-gold/30 flex items-center justify-center text-gold font-bold text-xl mx-auto mb-4">
                                    {step.num}
                                </div>
                                <h3 className="font-bold text-white mb-2">{step.title}</h3>
                                <p className="text-white/60 text-sm leading-relaxed">{step.desc}</p>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══ SOCIAL PROOF LINKS ═══ */}
            <section className="pb-4 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center text-sm text-white/60">
                            <a href="https://share.google/2xca9wmLz1mI5NvIX" target="_blank" rel="noopener noreferrer" className="hover:text-gold transition-colors">
                                Opinie na Google Maps
                            </a>
                            <span className="hidden sm:block">·</span>
                            <a href="https://www.instagram.com/wuyo.pl/" target="_blank" rel="noopener noreferrer" className="hover:text-gold transition-colors">
                                Portfolio na Instagramie →
                            </a>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* Zamawianie druku — przeniesione ze strony głównej, bo tutaj
                trafia klient, który już wie, że chce druk. */}
            <PackagesSection />

            {/* Opinie */}
            <TestimonialsSection />

            {/* Kontakt */}
            <PageFaq items={faqs} title="Pytania o projekt i druk" />

            <p className="px-6 pt-4 pb-2 text-center text-sm text-white/70">
                Ceny wszystkich nakładów i papierów:{" "}
                <Link href="/cennik#druk" className="text-gold font-bold underline underline-offset-4">cennik druku</Link>
            </p>
            <Suspense fallback={null}>
                <ContactBrief />
            </Suspense>
        </div>
    );
}

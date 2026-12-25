import { CARD } from "@/data/price-tokens";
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
import { MENU_PRICES, formatPln } from "@/data/offer";
import { FINISHING_AVAILABLE, PRINT_EXTRAS } from "@/data/print-products";
import { DeliveryPayment } from "@/components/DeliveryPayment";
import { TurnaroundNote } from "@/components/TurnaroundNote";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
import { PauseOffscreenAnimations } from "@/components/home/PauseOffscreenAnimations";
const metadata: Metadata = {
    title: "Wizytówki i ulotki z projektem, od 50 sztuk",
    description: `Wizytówki laminowane dwustronnie od ${CARD.f50} zł za 50 sztuk, pakiet 100 sztuk z projektem ${CARD.d100} zł. Ulotki, vouchery i naklejki od 50 sztuk.`,
    openGraph: {
        locale: "pl_PL",
        siteName: "WUYO",
        title: "Wizytówki i ulotki z projektem, od 50 sztuk | WUYO",
        description: `Wizytówki laminowane dwustronnie od ${CARD.f50} zł za 50 sztuk, pakiet 100 sztuk z projektem ${CARD.d100} zł. Ulotki, vouchery i naklejki od 50 sztuk.`,
        url: "https://wuyo.pl/druk",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Wizytówki i ulotki z projektem, od 50 sztuk | WUYO",
        description: `Wizytówki laminowane dwustronnie od ${CARD.f50} zł za 50 sztuk, pakiet 100 sztuk z projektem ${CARD.d100} zł. Ulotki, vouchery i naklejki od 50 sztuk.`,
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
        a: `Z gotowego pliku 50 sztuk kosztuje ${CARD.f50} zł, 100 sztuk ${CARD.f100} zł. Pakiet 100 sztuk z projektem to ${CARD.d100} zł. Projekt przy innym nakładzie kosztuje ${CARD.fee} zł, z dwiema rundami poprawek. W cenie druk dwustronny i laminat mat albo błysk z obu stron. Soft-touch: ${CARD.s50} zł za 50 sztuk, ${CARD.s100} zł za 100.`,
    },
    {
        q: "Czy wizytówki są laminowane?",
        a: "Tak, zawsze i z obu stron. Wizytówki są sztywne, brzegi się nie strzępią, a kolory nie ścierają się w portfelu. Wybierasz mat albo błysk w cenie, soft-touch za dopłatą. Wersji bez laminatu nie robię.",
    },
    {
        q: "Jak szybko dostanę wydruk?",
        a: "Wizytówki i naklejki drukuję u siebie. Termin potwierdzam po uzgodnieniu zakresu prac. Wysyłam kurierem albo umawiamy odbiór w Rzeszowie.",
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
        a: "Małe nakłady drukuję u siebie i sam pilnuję wykończenia. Każdy plik sprawdzam przed drukiem: skalę, spady, kolory i rozdzielczość. Jeśli coś jest nie tak, mówię, co poprawić, albo poprawiam sam po uzgodnieniu ceny. Błąd w pliku, który przygotowałem ja, poprawiam na swój koszt.",
    },
];

const faqSchema = faqPageSchema(faqs);

const drukSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": "https://wuyo.pl/druk#service",
    "name": "Druk wizytówek, ulotek i voucherów",
    "description": "Projekt graficzny i druk wizytówek, ulotek, voucherów, plakatów i naklejek w jednym miejscu.",
    "provider": BUSINESS_REF,
    "areaServed": [
        { "@type": "City", "name": "Rzeszów" },
        { "@type": "Country", "name": "Polska" },
    ],
    "offers": [
        { "@type": "Offer", "name": "Wizytówki 100 szt. – projekt + druk", "price": `${CARD.d100}`, "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Ulotki – projekt + druk", "price": "519", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Vouchery – projekt + druk", "price": "359", "priceCurrency": "PLN" },
    ],
};

const products = [
    {
        name: "Wizytówki",
        desc: "85×55 mm, druk dwustronny, laminat mat albo błysk w cenie: 50 szt. 99 zł, 100 szt. 139 zł, 200 szt. 189 zł, 500 szt. 289 zł, 1000 szt. 429 zł. Soft-touch: 129 / 179 / 249 / 379 / 569 zł. Projekt 199 zł, pakiet 100 szt. z projektem 299 zł."
            + (FINISHING_AVAILABLE ? ` ${PRINT_EXTRAS.map((e) => `${e.label} ${e.priceLabel}`).join(". ")}.` : ""),
        price: "od 99 zł / 50 szt.",
        details: ["Z Twojego pliku albo z projektem", "Druk dwustronny", "Laminat z obu stron", "Mat, błysk albo soft-touch", "Od 50 szt."],
    },
    {
        name: "Ulotki",
        desc: "A5, dwustronne, pełny kolor. 50 sztuk z projektem kosztuje 519 zł, 100 sztuk 559 zł. Sam druk z Twojego pliku od 149 zł. A6 i DL wyceniam po wiadomości.",
        price: "od 519 zł / 50 szt.",
        details: ["Projekt graficzny", "Format A5 / A6 / DL", "Druk jednostronny lub dwustronny", "Kreda 130 g", "Od 50 szt."],
    },
    {
        name: "Vouchery",
        desc: `Bon podarunkowy dla salonu, gabinetu albo pracowni, z laminatem. 50 sztuk z projektem kosztuje 359 zł, sam druk z Twojego pliku 139 zł.`,
        price: "od 359 zł / 50 szt.",
        details: ["Projekt graficzny", "Format dowolny", "Perforacja lub bez", "Numeracja opcjonalna", "Min. 50 szt."],
    },
    {
        name: "Menu restauracyjne",
        desc: "Karta dań z czytelnymi cenami i układem, który prowadzi wzrok gościa do dań, na których Ci zależy. " +
            `Sam projekt menu A4 kosztuje ${formatPln(MENU_PRICES.design)}, projekt z drukiem od ${formatPln(MENU_PRICES.withPrint)}.`,
        price: `od ${formatPln(MENU_PRICES.withPrint)}`,
        details: ["Projekt graficzny", "Format A4 / A5 lub niestandardowy", "Druk dwustronny", "Laminowanie opcjonalne", "Od 1 szt."],
    },
    {
        name: "Roll-up i baner (projekt)",
        desc: "Projekt baneru od 439 zł, roll-upu 409 zł, skład z Twoich materiałów od 329 zł. Dostajesz plik, a druk zamawiasz w drukarni wielkoformatowej.",
        price: "od 329 zł",
        details: ["Projekt albo skład", "Plik gotowy do druku", "Pomoc w doborze wymiarów", "Druk w dowolnej drukarni", "Termin po uzgodnieniu zakresu"],
    },
    {
        name: "Naklejki i etykiety",
        desc: "Na produkty, opakowania i koperty, cięte po obrysie. 50 sztuk z projektem kosztuje 279 zł, sam druk z Twojego pliku 119 zł.",
        price: "od 279 zł / 50 szt.",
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
                <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />

                <AnimatedSection className="relative z-10 max-w-3xl" animateOnMount={true}>
                    <p className="eyebrow mb-4">Projekt + druk · wysyłka w całej Polsce</p>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                        Wizytówki, ulotki,{" "}<br />
                        <span className="bg-gradient-to-r from-[#FFEB52] to-[#e5d34a] bg-clip-text text-transparent">
                            vouchery i naklejki
                        </span>
                    </h1>
                    <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Projektuję i drukuję od 50 sztuk. Wizytówki robię tylko laminowane dwustronnie: 50 sztuk z gotowego pliku {CARD.f50} zł, 100 sztuk {CARD.f100} zł, pakiet 100 sztuk z projektem {CARD.d100} zł. Soft-touch dokupisz jako opcję. Wysyłam w całej Polsce, a w Rzeszowie{" "}
                        <Link href="/druk-rzeszow" className="text-gold underline underline-offset-2">odbierzesz osobiście po umówieniu</Link>.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link
                            href="#pakiety"
                            className="btn-gold px-10 py-4 inline-flex items-center justify-center gap-3 group shadow-[0_0_20px_rgba(255,235,82,0.4)] hover:shadow-[0_0_40px_rgba(255,235,82,0.6)]"
                        >
                            <span className="font-bold text-lg text-navy">Zamów druk</span>
                            <ArrowRight size={20} className="text-navy group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link href="#kontakt" className="px-10 py-4 inline-flex items-center justify-center rounded-full border border-gold/40 font-bold text-white hover:border-gold hover:text-gold transition-colors">
                            Zapytaj o wycenę
                        </Link>
                    </div>
                </AnimatedSection>
            </section>

            {/* ═══ PRODUKTY ═══ */}

            <section className="py-24 px-6 md:px-12 relative">
                <div className="section-glow" />
                <div className="max-w-6xl mx-auto relative z-10">
                    <AnimatedSection className="text-center mb-16">
                        <p className="eyebrow mb-4">Co drukuję</p>
                        <h2 className="text-3xl md:text-5xl font-bold text-white">
                            Małe nakłady,<br />od 50 sztuk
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
                                <p className="text-white/60 text-xs mt-1">odbiór osobisty po umówieniu</p>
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
                            Od pliku do paczki w trzech krokach
                        </h2>
                    </AnimatedSection>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                        <div className="hidden md:block absolute top-7 left-[calc(16.5%+1rem)] right-[calc(16.5%+1rem)] h-px bg-gradient-to-r from-gold/30 via-white/10 to-gold/30" />
                        {[
                            { num: "1", title: "Wysyłasz plik albo opis", desc: "Gotowy PDF albo dwa zdania, co ma być na wizytówce. Plik sprawdzam przed drukiem za darmo." },
                            { num: "2", title: "Akceptujesz projekt", desc: "Dostajesz podgląd. Poprawki w ramach ustalonego zakresu są w cenie." },
                            { num: "3", title: "Drukuję i wysyłam", desc: "Termin potwierdzam przy zamówieniu. Odbiór w Rzeszowie po umówieniu albo kurier." },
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

            <DeliveryPayment />
            <TurnaroundNote ids={["wizytowki", "ulotki", "vouchery", "naklejki"]} className="max-w-5xl mx-auto px-6 md:px-12 pb-16" />

            {/* Opinie */}
            <TestimonialsSection />

            {/* Kontakt */}
            <PageFaq items={faqs} title="Pytania o projekt i druk" />

            <p className="px-6 pt-4 pb-2 text-center text-sm text-white/70">
                Same wizytówki: <Link href="/wizytowki-laminowane" className="text-gold font-bold underline underline-offset-4">laminaty i cennik nakładów</Link>. Reszta druku:{" "}
                <Link href="/cennik#druk" className="text-gold font-bold underline underline-offset-4">cennik druku</Link>
            </p>
            <Suspense fallback={null}>
                <ContactBrief />
            </Suspense>
        </div>
    );
}

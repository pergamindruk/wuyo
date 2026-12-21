import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import Link from "next/link";
import { CheckCircle2, MapPin } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { Spotlight } from "@/components/ui/spotlight";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactBrief } from "@/components/ContactBrief";
import { BusinessPackages } from "@/components/BusinessPackages";
import { Suspense } from "react";
import { BUSINESS_REF } from "@/lib/business-schema";
import { alternatesFor } from "@/lib/i18n";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
const metadata: Metadata = {
    title: "Druk wizytówek Rzeszów: odbiór osobisty, od 369 zł",
    description: "Druk wizytówek, ulotek i naklejek w Rzeszowie. Drukuję u siebie, odbierasz osobiście w 1–3 dni robocze. 50 szt. z projektem od 369 zł, sam druk od 129 zł →",
    keywords: [
        "druk wizytówek Rzeszów",
        "druk ulotek Rzeszów",
        "druk naklejek Rzeszów",
        "drukarnia Rzeszów",
        "wizytówki Rzeszów",
        "ulotki Rzeszów",
        "druk małych nakładów Rzeszów",
        "projekt i druk Rzeszów",
    ],
    openGraph: {
        locale: "pl_PL",
        siteName: "WUYO",
        title: "Druk Wizytówek i Ulotek Rzeszów | WUYO",
        description: "Projekt i druk wizytówek, ulotek i naklejek w Rzeszowie. Małe nakłady, szybka realizacja. Z projektem od 369 zł, sam druk od 129 zł.",
        url: "https://wuyo.pl/druk-rzeszow",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Druk Wizytówek i Ulotek Rzeszów | WUYO",
        description: "Projekt + druk wizytówek i ulotek w Rzeszowie. Małe nakłady. Z projektem od 369 zł, sam druk od 129 zł.",
    },
    alternates: alternatesFor("printRzeszow", "pl"),
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/druk-rzeszow", metadata);
}

const localSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Druk wizytówek i ulotek – Rzeszów",
    "description": "Projekt graficzny i druk małej papeterii w Rzeszowie — wizytówki, ulotki, vouchery, naklejki. Małe nakłady od 50 sztuk, szybka realizacja.",
    "provider": BUSINESS_REF,
    "areaServed": [
        { "@type": "City", "name": "Rzeszów" },
        { "@type": "AdministrativeArea", "name": "Podkarpacie" },
    ],
    "offers": [
        { "@type": "Offer", "name": "Wizytówki 50 szt. z projektem", "price": "369", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Wizytówki 100 szt. z projektem", "price": "439", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Ulotki A5 100 szt. z projektem", "price": "559", "priceCurrency": "PLN" },
    ],
};

const faqs = [
    {
        q: "Ile kosztują wizytówki w Rzeszowie?",
        a: "50 szt. z projektem od 369 zł, 100 szt. z projektem od 439 zł. Masz gotowy plik? Sam druk to od 129 zł za 50 szt. W cenie projekt od zera (nie szablon), druk dwustronny na papierze 300 g z laminatem na błysk.",
    },
    {
        q: "Czy wizytówki są laminowane?",
        a: "Tak. Wizytówki i papeterię laminuję, więc nie wycierają się w portfelu, nie łapią wilgoci od rąk i nie strzępią się na rogach. Wytrzymają lata. W wielu drukarniach dostaniesz wizytówki taniej, ale bez laminatu, i po kilku tygodniach noszenia to widać.",
    },
    {
        q: "Ile czekam na wydruk z odbiorem w Rzeszowie?",
        a: "Standardowo 1–3 dni robocze od zatwierdzenia projektu, a przy pilnych zleceniach nawet następnego dnia. Odbierzesz osobiście w Rzeszowie, w umówionym miejscu, bez czekania na kuriera. Drukuję u siebie, więc nic nie jeździ do zewnętrznej drukarni i z powrotem.",
    },
    {
        q: "Czy zrobisz 50 wizytówek na ostatnią chwilę?",
        a: "Tak. Drukuję u siebie na sprzęcie A3+, więc nie czekam na zapełnienie arkusza zbiorczego i nie obowiązują mnie minimalne nakłady dużych drukarni. Potrzebujesz 50 sztuk na jutrzejsze spotkanie w Rzeszowie? Zrobię je.",
    },
    {
        q: "Co jeśli mój plik nie nadaje się do druku?",
        a: "Sprawdzam każdy plik przed drukiem i mówię wprost, co jest nie tak. Najczęściej brakuje spadów, kolory są w RGB zamiast CMYK albo rozdzielczość jest za niska. Drobne poprawki robię przy okazji, a jeśli plik trzeba składać od nowa, podaję cenę, zanim cokolwiek zrobię.",
    },
    {
        q: "Czy projektujesz i drukujesz jednocześnie?",
        a: "Tak. Jedno zlecenie i jedna osoba do kontaktu. Nie musisz szukać osobno grafika i drukarni ani przekazywać jednym, czego chcą drudzy.",
    },
];

const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
    })),
};

const products = [
    { name: "Wizytówki", price: "od 369 zł / 50 szt.", desc: "Projekt od zera i druk dwustronny na papierze 300 g z laminatem na błysk. Możesz zamówić już od 50 sztuk.", items: ["Projekt graficzny", "Druk dwustronny 300 g", "Wykończenie błysk", "Od 50 szt."] },
    { name: "Ulotki", price: "od 559 zł / 100 szt.", desc: "A5, A6 lub DL. Projekt, który zachęca do działania, a nie tylko ładnie wygląda.", items: ["Projekt graficzny", "Format A5 / A6 / DL", "Kreda 130 g", "Od 50 szt."] },
    { name: "Vouchery", price: "od 359 zł / 50 szt.", desc: "Voucher, który wygląda elegancko. Perforacja i numeracja na życzenie.", items: ["Projekt graficzny", "Format dowolny", "Perforacja opcjonalna", "Od 50 szt."] },
    { name: "Naklejki i etykiety", price: "od 279 zł", desc: "Na produkty, opakowania, kopertowanie. Wycinane konturowo w dowolnym kształcie.", items: ["Projekt graficzny", "Dowolny kształt", "Folie standardowe i premium", "Od 50 szt."] },
];

export default function DrukRzeszowPage() {
    return (
        <div className="flex-1 w-full">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["Druk Rzeszów", "/druk-rzeszow"]])) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            {/* HERO */}
            <section className="relative min-h-[70vh] flex flex-col items-center justify-center text-center px-6 pt-40 pb-20 md:pt-48 overflow-hidden">
                <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />
                <AnimatedSection className="relative z-10 max-w-3xl" animateOnMount={true}>
                    <div className="inline-flex items-center gap-2 text-gold/80 text-sm font-medium mb-5 border border-gold/20 bg-gold/5 px-4 py-1.5 rounded-full">
                        <MapPin size={13} />
                        Rzeszów · realizacja 1–3 dni
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                        Druk wizytówek<br className="hidden md:block" />
                        <span className="text-gold">i ulotek w Rzeszowie</span>
                    </h1>
                    <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Projekt i druk w jednym miejscu. Nie musisz szukać grafika, potem drukarni, a potem tłumaczyć im, co i jak. Zamawiasz, ja projektuję i drukuję. Wizytówki i papeterię laminuję, więc wytrzymają lata. Odbierasz osobiście albo wysyłam kurierem.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a href="/#kontakt" className="btn-gold px-8 py-3.5 rounded-full font-bold inline-block shadow-[0_0_20px_rgba(255,235,82,0.3)]">
                            Napisz. Wycena w 24 godziny
                        </a>
                        <Link href="/druk" className="px-8 py-3.5 rounded-full font-bold inline-block border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-colors">
                            Pełna oferta druku →
                        </Link>
                        <a href="https://www.instagram.com/wuyo.pl/" target="_blank" rel="noopener noreferrer" className="px-8 py-3.5 rounded-full font-bold inline-block border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-colors">
                            Portfolio →
                        </a>
                    </div>
                </AnimatedSection>
            </section>

            {/* STATS */}
            <AnimatedSection>
                <div className="py-8 px-6 border-y border-white/5">
                    <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6 text-center">
                        {[
                            { stat: "od 369 zł", label: "wizytówki 50 szt. z projektem" },
                            { stat: "1–3 dni", label: "standardowy czas realizacji" },
                            { stat: "bez min.", label: "małe nakłady bez problemu" },
                        ].map((item, i) => (
                            <div key={i}>
                                <p className="text-2xl md:text-3xl font-bold text-gold">{item.stat}</p>
                                <p className="text-white/50 text-xs md:text-sm mt-1">{item.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </AnimatedSection>

            <BusinessPackages />

            {/* PRODUKTY */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <p className="eyebrow mb-4">Co drukuję w Rzeszowie</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Projekt i druk w jednym miejscu</h2>
                        <p className="text-white/50 max-w-xl mx-auto mt-4">Każdy projekt robię od zera, bez szablonów z internetu. Dostajesz grafikę zrobioną pod Twoją firmę.</p>
                    </AnimatedSection>
                    <div className="grid md:grid-cols-2 gap-6">
                        {products.map((p, i) => (
                            <AnimatedSection key={i} delay={i * 0.08}>
                                <div className="glass-card p-7 flex flex-col h-full">
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="font-bold text-white text-lg">{p.name}</h3>
                                        <span className="text-gold font-bold text-sm shrink-0 ml-4">{p.price}</span>
                                    </div>
                                    <p className="text-white/55 text-sm leading-relaxed mb-5 flex-1">{p.desc}</p>
                                    <ul className="space-y-2">
                                        {p.items.map((item, ii) => (
                                            <li key={ii} className="flex items-center gap-2 text-white/60 text-xs">
                                                <CheckCircle2 size={12} className="text-green-400 shrink-0" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                    <p className="text-center text-white/55 text-sm mt-10">
                        Potrzebujesz też koszulek albo bluz z logo? Robię{" "}
                        <Link href="/odziez" className="text-gold hover:underline">
                            nadruki na koszulki w Rzeszowie
                        </Link>{" "}
                        od 1 sztuki.
                    </p>
                </div>
            </section>

            {/* FAQ */}
            <section className="py-20 px-6 md:px-12 bg-white/[0.02]">
                <div className="max-w-3xl mx-auto">
                    <AnimatedSection className="text-center mb-12">
                        <p className="eyebrow mb-4">FAQ</p>
                        <h2 className="text-3xl font-bold text-white">Pytania o druk w Rzeszowie</h2>
                    </AnimatedSection>
                    <div className="space-y-4">
                        {faqs.map((item, i) => (
                            <AnimatedSection key={i} delay={i * 0.06}>
                                <div className="glass-card p-5">
                                    <h3 className="font-bold text-white mb-2 text-sm">{item.q}</h3>
                                    <p className="text-white/55 text-sm leading-relaxed">{item.a}</p>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* CROSS-SELL */}
            <section className="py-12 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection>
                        <div className="glass-card p-6 md:p-8 grid md:grid-cols-3 gap-6 text-center border border-white/5">
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Potrzebujesz też logo?</p>
                                <Link href="/logo" className="font-bold text-white hover:text-gold transition-colors text-sm">Logo dla firmy →</Link>
                                <p className="text-white/60 text-xs mt-1">od 1 299 zł · projekt od zera</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Grafik w Rzeszowie</p>
                                <Link href="/grafik-rzeszow" className="font-bold text-white hover:text-gold transition-colors text-sm">Studio WUYO →</Link>
                                <p className="text-white/60 text-xs mt-1">logo · strony · druk</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Opinie klientów</p>
                                <a href="https://share.google/2xca9wmLz1mI5NvIX" target="_blank" rel="noopener noreferrer" className="font-bold text-white hover:text-gold transition-colors text-sm">Google Maps →</a>
                                <p className="text-white/60 text-xs mt-1">sprawdź co mówią klienci</p>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* OPINIE */}
            <TestimonialsSection />

            {/* KONTAKT */}
            <Suspense fallback={null}>
                <ContactBrief />
            </Suspense>
        </div>
    );
}

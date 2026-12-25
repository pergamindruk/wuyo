import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import Link from "next/link";
import { CheckCircle2, MapPin } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { Spotlight } from "@/components/ui/spotlight";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactBrief } from "@/components/ContactBrief";
import { Suspense } from "react";
import { BUSINESS_REF } from "@/lib/business-schema";
import { alternatesForPaths } from "@/lib/i18n";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
// Ceny brutto z CENNIK.md, część 3C. Tylko projekt i plik do druku:
// WUYO nie drukuje banerów i nie pośredniczy w druku (decyzja 3.12.2026).

const metadata: Metadata = {
    title: "Banery reklamowe Rzeszów: projekt od 439 zł",
    description: "Projekt baneru do 3 m² za 439 zł, roll-upu 409 zł, szyldu od 559 zł. Dostajesz plik gotowy do druku w dowolnej drukarni. Rzeszów i okolice.",
    keywords: [
        "banery reklamowe Rzeszów",
        "banery Rzeszów",
        "baner reklamowy Rzeszów tanio",
        "reklama banery Rzeszów",
        "roll-up Rzeszów",
        "szyld reklamowy Rzeszów",
        "projekt baneru Rzeszów",
        "reklama zewnętrzna Rzeszów",
    ],
    openGraph: {
        locale: "pl_PL",
        siteName: "WUYO",
        title: "Banery reklamowe Rzeszów: projekt od 439 zł | WUYO",
        description: "Projekt baneru do 3 m² za 439 zł, roll-upu 409 zł, szyldu od 559 zł. Dostajesz plik gotowy do druku w dowolnej drukarni. Rzeszów i okolice.",
        url: "https://wuyo.pl/banery-rzeszow",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Banery reklamowe Rzeszów: projekt od 439 zł | WUYO",
        description: "Projekt baneru do 3 m² za 439 zł, roll-upu 409 zł, szyldu od 559 zł. Dostajesz plik gotowy do druku w dowolnej drukarni. Rzeszów i okolice.",
    },
    alternates: alternatesForPaths({ pl: "/banery-rzeszow" }, "pl"),
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/banery-rzeszow", metadata);
}

const localSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Banery reklamowe, roll-upy i szyldy w Rzeszowie",
    "description": "Projekt banerów, roll-upów i szyldów dla firm z Rzeszowa i okolic. Plik gotowy do druku w dowolnej drukarni wielkoformatowej.",
    "provider": BUSINESS_REF,
    "areaServed": [
        { "@type": "City", "name": "Rzeszów" },
        { "@type": "AdministrativeArea", "name": "Podkarpacie" },
    ],
    "offers": [
        { "@type": "Offer", "name": "Projekt baneru do 3 m²", "price": "439", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Projekt roll-upu", "price": "409", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Projekt szyldu lub kasetonu", "price": "559", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Skład baneru z materiałów klienta", "price": "329", "priceCurrency": "PLN" },
    ],
};

const priceRows = [
    { name: "Baner do 3 m², projekt od zera", price: "439 zł" },
    { name: "Baner 3–8 m²", price: "489 zł" },
    { name: "Baner 8–15 m²", price: "649 zł" },
    { name: "Baner 520 × 250 cm z wizualizacją na zdjęciu w cenie", price: "809 zł" },
    { name: "Baner ponad 15 m²", price: "od 809 zł" },
    { name: "Roll-up", price: "409 zł" },
    { name: "Szyld lub kaseton", price: "od 559 zł" },
    { name: "Oklejenie witryny, projekt", price: "od 489 zł" },
    { name: "Skład z Twoich gotowych materiałów", price: "od 329 zł" },
    { name: "Wizualizacja na zdjęciu Twojego budynku, przy pozostałych rozmiarach", price: "249 zł" },
];

const faqs = [
    {
        q: "Ile kosztuje baner reklamowy w Rzeszowie?",
        a: "Projekt baneru do 3 m² kosztuje 439 zł, większe 489–649 zł, a ponad 15 m² od 809 zł. Masz gotowe logo, zdjęcia i teksty? Wtedy to skład, od 329 zł. Druk zamawiasz sam w drukarni wielkoformatowej i płacisz jej bezpośrednio, bez mojej marży.",
    },
    {
        q: "Czy da się taniej?",
        a: "Tak, jeśli masz gotowe materiały. Wtedy nie projektuję od zera, tylko składam baner z tego, co masz, i przygotowuję plik do druku. To od 329 zł zamiast 439 zł. Taniej nie robię, bo źle przygotowany baner widać z daleka, a wisi latami.",
    },
    {
        q: "Czy drukujesz banery?",
        a: "Nie. Projektuję baner i przygotowuję plik gotowy do druku. Wysyłasz go do dowolnej drukarni wielkoformatowej, w Rzeszowie albo przez internet, i płacisz jej bezpośrednio. Plik jest przygotowany tak, żeby drukarnia nie musiała nic poprawiać. Jeśli jednak zgłosi uwagi, poprawiam bez dopłaty.",
    },
    {
        q: "Ile kosztuje roll-up?",
        a: "Projekt roll-upu kosztuje 409 zł. Druk i stojak zamawiasz w drukarni, a plik dostajesz w dokładnie takim wymiarze, jakiego wymaga Twój stojak. Projekt robię tak, żeby najważniejsze rzeczy były czytelne z kilku metrów, a dół nie chował się za stołem na targach.",
    },
    {
        q: "Skąd mam wiedzieć, jak baner będzie wyglądał na budynku?",
        a: "Robię wizualizację na zdjęciu Twojego budynku, ogrodzenia albo witryny za 249 zł. Widzisz baner na miejscu, zanim zapłacisz za druk. Przy banerze 520 × 250 cm wizualizacja jest już w cenie (809 zł z projektem). Przy pozostałych rozmiarach doliczam ją osobno.",
    },
    {
        q: "Co dostaję poza samym banerem?",
        a: "Plik gotowy do druku: właściwa skala, kolory do druku, spady, zapas na zgrzew i oczka. Litery dobieram do odległości, z jakiej baner ma być czytany. Przy banerze na ogrodzenie projektuję pod odczyt z ulicy, przy roll-upie pod odczyt z kilku metrów. Jeśli drukarnia zgłosi uwagi do pliku, poprawiam bez dopłaty.",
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
    { name: "Baner na ogrodzenie lub budynek", price: "od 439 zł", desc: "Litery dobieram do odległości, z jakiej baner ma być czytany. Podajesz wymiar i miejsce, a ja projektuję pod odczyt z ulicy.", items: ["Projekt od zera", "Zapas na zgrzew i oczka", "Litery pod odczyt z ulicy", "Plik do druku w cenie"] },
    { name: "Roll-up", price: "409 zł", desc: "Na targi, do gabinetu, na stoisko w galerii. Składa się w minutę i mieści w bagażniku.", items: ["Projekt pod wysokość oczu", "Plik pod wymiar stojaka", "Czytelny z kilku metrów", "Gotowy na targi"] },
    { name: "Szyld i kaseton", price: "od 559 zł", desc: "Nazwa firmy nad wejściem. Projekt pod konkretne miejsce, żeby był widoczny z drogi.", items: ["Projekt pod wymiar elewacji", "Wizualizacja na zdjęciu", "Plik dla wykonawcy", "Logo w wersji na szyld"] },
    { name: "Oklejenie witryny", price: "od 489 zł", desc: "Projekt z ofertą, godzinami otwarcia i kontaktem, bez zasłaniania całego wnętrza. Wykonanie zamawiasz u wykonawcy oklejeń.", items: ["Projekt pod wymiar szyby", "Godziny otwarcia i kontakt", "Wycinane litery albo pełny nadruk", "Wizualizacja przed montażem"] },
];

export default function BaneryRzeszowPage() {
    return (
        <div className="flex-1 w-full">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["Banery Rzeszów", "/banery-rzeszow"]])) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            {/* HERO */}
            <section className="relative min-h-[70vh] flex flex-col items-center justify-center text-center px-6 pt-40 pb-20 md:pt-48 overflow-hidden">
                <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />
                <AnimatedSection className="relative z-10 max-w-3xl" animateOnMount={true}>
                    <div className="inline-flex items-center gap-2 text-gold/80 text-sm font-medium mb-5 border border-gold/20 bg-gold/5 px-4 py-1.5 rounded-full">
                        <MapPin size={13} />
                        Rzeszów i okolice
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                        Banery reklamowe{" "}<br className="hidden md:block" />
                        <span className="text-gold">w Rzeszowie</span>
                    </h1>
                    <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Projektuję banery, roll-upy i szyldy. Nie drukuję ich: dostajesz plik, który przyjmie każda drukarnia wielkoformatowa. Projekt baneru do 3 m² kosztuje 439 zł, roll-upu 409 zł, szyldu od 559 zł. Skład z Twoich gotowych materiałów od 329 zł.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a href="/#kontakt" className="btn-gold px-8 py-3.5 rounded-full font-bold inline-block shadow-[0_0_20px_rgba(255,235,82,0.3)]">
                            Napisz. Wycena w 24 godziny
                        </a>
                        <Link href="/druk-rzeszow" className="px-8 py-3.5 rounded-full font-bold inline-block border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-colors">
                            Wizytówki i ulotki →
                        </Link>
                    </div>
                </AnimatedSection>
            </section>

            {/* STATS */}
            <AnimatedSection>
                <div className="py-8 px-6 border-y border-white/5">
                    <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6 text-center">
                        {[
                            { stat: "od 439 zł", label: "projekt baneru do 3 m²" },
                            { stat: "409 zł", label: "projekt roll-upu" },
                            { stat: "od 329 zł", label: "skład z Twoich materiałów" },
                        ].map((item, i) => (
                            <div key={i}>
                                <p className="text-2xl md:text-3xl font-bold text-gold">{item.stat}</p>
                                <p className="text-white/50 text-xs md:text-sm mt-1">{item.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </AnimatedSection>

            {/* PRODUKTY */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <p className="eyebrow mb-4">Reklama zewnętrzna</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Co robię dla firm z Rzeszowa</h2>
                        <p className="text-white/50 max-w-xl mx-auto mt-4">Każdy projekt robię pod konkretne miejsce. Baner na płocie przy drodze czyta się inaczej niż roll-up w gabinecie.</p>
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
                </div>
            </section>

            {/* CENNIK */}
            <section className="py-20 px-6 md:px-12 bg-white/[0.02]">
                <div className="max-w-3xl mx-auto">
                    <AnimatedSection className="text-center mb-10">
                        <p className="eyebrow mb-4">Cennik</p>
                        <h2 className="text-3xl font-bold text-white">Banery reklamowe: cennik projektu</h2>
                        <p className="text-white/50 max-w-xl mx-auto mt-4">Kwoty do zapłaty za projekt i plik gotowy do druku. Druk zamawiasz w wybranej drukarni.</p>
                    </AnimatedSection>
                    <AnimatedSection>
                        <div className="glass-card divide-y divide-white/5">
                            {priceRows.map((row, i) => (
                                <div key={i} className="flex items-center justify-between gap-4 px-6 py-4">
                                    <span className="text-white/70 text-sm">{row.name}</span>
                                    <span className="text-gold font-bold text-sm shrink-0">{row.price}</span>
                                </div>
                            ))}
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* FAQ */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-3xl mx-auto">
                    <AnimatedSection className="text-center mb-12">
                        <p className="eyebrow mb-4">FAQ</p>
                        <h2 className="text-3xl font-bold text-white">Pytania o banery w Rzeszowie</h2>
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
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Nie masz jeszcze logo?</p>
                                <Link href="/logo" className="font-bold text-white hover:text-gold transition-colors text-sm">Logo dla firmy →</Link>
                                <p className="text-white/60 text-xs mt-1">od 1 299 zł · projekt od zera</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Druk w Rzeszowie</p>
                                <Link href="/druk-rzeszow" className="font-bold text-white hover:text-gold transition-colors text-sm">Wizytówki i ulotki →</Link>
                                <p className="text-white/60 text-xs mt-1">odbiór po umówieniu</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Grafik w Rzeszowie</p>
                                <Link href="/grafik-rzeszow" className="font-bold text-white hover:text-gold transition-colors text-sm">Studio WUYO →</Link>
                                <p className="text-white/60 text-xs mt-1">logo · strony · druk</p>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            <TestimonialsSection />

            <Suspense fallback={null}>
                <ContactBrief />
            </Suspense>
        </div>
    );
}

import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import { PageFaq, type FaqEntry } from "@/components/PageFaq";
import { faqPageSchema } from "@/lib/faq-schema";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Spotlight } from "@/components/ui/spotlight";
import { AnimatedSection } from "@/components/AnimatedSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactBrief } from "@/components/ContactBrief";
import { Suspense } from "react";
import { BUSINESS_REF } from "@/lib/business-schema";
import { alternatesFor } from "@/lib/i18n";

const metadata: Metadata = {
    title: "Koszulki z nadrukiem Rzeszów: nadruk DTF od 1 sztuki",
    description: "Koszulki z własnym nadrukiem w Rzeszowie, druk DTF. Bez minimum: 1 koszulka 99 zł, przy 20+ szt. 60 zł/szt. Nadruk na Twojej odzieży od 59 zł. 1–4 dni robocze →",
    openGraph: {
        title: "Koszulki z własnym nadrukiem Rzeszów | WUYO",
        description: "Nadruk DTF na koszulkach i bluzach, personalizacja imienna, haft. Bez minimum ilościowego. Rzeszów i cała Polska.",
        images: ["/og-image.webp"],
        url: "https://wuyo.pl/odziez",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Koszulki z własnym nadrukiem Rzeszów | WUYO",
        description: "Nadruk DTF od 99 zł/szt, przy 20+ szt. 60 zł/szt. Bez minimum. Projekt + nadruk w jednym miejscu.",
        images: ["/og-image.webp"],
    },
    alternates: alternatesFor("apparel", "pl"),
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/odziez", metadata);
}

// Jedna tablica zasila widoczną sekcję FAQ i schemat FAQPage — Google
// wymaga, żeby dane strukturalne miały pokrycie w treści strony.
const faqs: FaqEntry[] = [
    {
        q: "Jaka jest minimalna ilość zamówienia?",
        a: "Koszulki i bluzy z nadrukiem DTF robię od 1 sztuki, bez minimum. Przy haftowaniu minimum to 5 sztuk, bo to inna technologia.",
    },
    {
        q: "Ile kosztują koszulki z własnym nadrukiem w Rzeszowie?",
        a: "Jedna koszulka z Twoim wzorem kosztuje 99 zł, od 5 sztuk 80 zł za sztukę, od 20 sztuk 60 zł. Wzór może być Twój: logo, zdjęcie, napis albo grafika z telefonu. Sprawdzam, czy plik nadaje się do druku, i pokazuję podgląd na koszulce, zanim cokolwiek wydrukuję.",
    },
    {
        q: "Czy mogę przynieść własną koszulkę do nadruku?",
        a: "Tak. Przynosisz swoją koszulkę, bluzę albo torbę, a ja wprasowuję nadruk w Twoim wzorze. Cena zależy od wielkości nadruku, nie od ubrania.",
    },
    {
        q: "Ile czasu zajmuje realizacja?",
        a: "Nadruk DTF i flex/flock: 1–4 dni robocze, zależnie od ilości i od tego, czy potrzebujesz projektu od zera. Haft ustalam indywidualnie, bo termin zależy od nakładu.",
    },
    {
        q: "Czy zajmujesz się też projektem graficznym nadruku?",
        a: "Tak. Projekt i nadruk masz w jednym miejscu. Jeśli masz gotowy plik, wykorzystam go od razu. Jeśli nie, zaprojektuję grafikę pod Twój pomysł.",
    },
    {
        q: "Co lepiej sprawdzi się na koszulkach drużyny: nadruk czy haft?",
        a: "Do numerów, imion i prostych logo na koszulkach sportowych lepszy jest nadruk DTF lub flex, bo jest tańszy i szybszy. Haft sprawdza się na czapkach, polówkach i odzieży roboczej, którą pierze się częściej.",
    },
];

const faqSchema = faqPageSchema(faqs);

const clothingSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Nadruki na odzieży i personalizacja",
    "description": "Nadruk DTF na koszulkach i bluzach, personalizacja imienna, napisy flex/flock, haft. Projekt i nadruk w jednym miejscu.",
    "provider": BUSINESS_REF,
    "areaServed": [
        { "@type": "City", "name": "Rzeszów" },
        { "@type": "Country", "name": "Polska" },
    ],
    "offers": [
        { "@type": "Offer", "name": "Koszulka z nadrukiem DTF — 20+ szt.", "price": "60", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Bluza z nadrukiem DTF — 20+ szt.", "price": "170", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Nadruk na własnej odzieży klienta — mały wzór do A5", "price": "59", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Koszulka z nadrukiem DTF — 1 szt.", "price": "99", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Bluza z nadrukiem DTF — 1 szt.", "price": "249", "priceCurrency": "PLN" },
    ],
};

const products = [
    {
        name: "Koszulki z nadrukiem",
        desc: "Twoje logo, hasło albo grafika na koszulce. Nadruk DTF w pełnym kolorze. Jest trwały, nie pęka i nie blaknie w praniu.",
        price: "od 99 zł/szt",
        details: ["Nadruk DTF, pełny kolor", "100% bawełna, 205g, unisex", "Bez minimum: 1 szt. 99 zł, 5+ szt. 80 zł, 20+ szt. 60 zł", "Twój wzór albo projekt od zera", "Termin 2–4 dni"],
    },
    {
        name: "Bluzy z nadrukiem",
        desc: "Bluza z kapturem albo bez, logo na piersi lub duży wzór na plecach. Dobra na firmowe wydarzenia i na prezent.",
        price: "od 249 zł/szt",
        details: ["Nadruk DTF, pełny kolor", "Bluza 280g, kaptur lub bez", "Bez minimum: 1 szt. 249 zł, 5+ szt. 210 zł, 20+ szt. 170 zł", "Twój wzór albo projekt od zera", "Termin 2–4 dni"],
    },
    {
        name: "Nadruk na Twojej odzieży",
        desc: "Masz już koszulki, bluzy albo torby firmowe? Przynosisz swoje, ja wprasowuję nadruk w Twoim wzorze.",
        price: "od 59 zł/szt",
        details: ["Wprasowanie DTF na powierzonej odzieży", "Mały wzór (do A5) lub duży (cały przód)", "Bez minimum ilościowego", "Termin 1–2 dni"],
    },
    {
        name: "Personalizacja imienna",
        desc: "Numer, imię albo nazwisko na koszulce. Dobre dla drużyn, na firmowe wydarzenia, wyjazdy integracyjne i na prezent dla jednej osoby.",
        price: "od 19 zł/szt do wzoru",
        details: ["Dopłata do dowolnego nadruku z oferty", "Imię, numer, inicjały", "Krój czcionki dopasowany do reszty wzoru", "Nawet pojedyncze sztuki"],
    },
    {
        name: "Napisy i numery (flex/flock)",
        desc: "Jednokolorowy napis albo numer wycinany z folii. Dobre do prostych logo i numerów na koszulkach drużyny.",
        price: "od 49 zł/szt",
        details: ["Folia flex (gładka) lub flock (aksamitna)", "Jeden kolor, prosty kształt", "Świetne do krótkich napisów i numerów", "Termin 1–2 dni"],
    },
    {
        name: "Haft",
        desc: "Czapki, polówki, odzież robocza. Haft trzyma się latami i wygląda solidniej niż nadruk, ale trzeba na niego dłużej poczekać.",
        price: "od 59 zł/szt",
        details: ["Czapki, polo, kurtki, odzież robocza", "Trwałość wyższa niż przy nadruku", "Minimum 5 szt.", "Termin ustalany indywidualnie"],
    },
];

export default function OdziezPage() {
    return (
        <main className="flex-1 w-full">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(clothingSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            {/* ═══ HERO ═══ */}
            <section className="relative min-h-[60vh] flex flex-col items-center justify-center text-center px-6 pt-40 pb-20 md:pt-48 overflow-hidden">
                <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />

                <AnimatedSection className="relative z-10 max-w-3xl" animateOnMount={true}>
                    <p className="eyebrow mb-4">Nadruk DTF · Rzeszów · wysyłka w całej Polsce</p>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                        Nadruki na koszulki<br />
                        <span className="bg-gradient-to-r from-[#FFEB52] to-[#e5d34a] bg-clip-text text-transparent">
                            i bluzy w Rzeszowie
                        </span>
                    </h1>
                    <p className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Nadruki, które zostają: DTF, imiona i numery, haft. Jedna koszulka albo cały zespół. Od projektu do gotowej rzeczy rozmawiasz z jedną osobą.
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
            <section className="py-24 px-6 md:px-12 relative">
                <div className="section-glow" />
                <div className="max-w-6xl mx-auto relative z-10">
                    <AnimatedSection className="text-center mb-16">
                        <p className="eyebrow mb-4">Co robimy</p>
                        <h2 className="text-3xl md:text-5xl font-bold text-white">
                            Od jednej koszulki,<br />po cały zespół
                        </h2>
                    </AnimatedSection>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {products.map((product, i) => (
                            <AnimatedSection key={i} delay={i * 0.08}>
                                <div className="glass-card p-8 h-full flex flex-col gap-5">
                                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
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

            {/* ═══ DTF W RZESZOWIE ═══ */}
            {/* Tekst pod frazy „koszulki z nadrukiem / druk DTF Rzeszów” — strona była
                prawie samymi kartami produktów, Google nie miał czego czytać. */}
            <section className="py-16 px-6 md:px-12">
                <div className="max-w-3xl mx-auto">
                    <AnimatedSection>
                        <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">Druk DTF w Rzeszowie: jak to działa</h2>
                        <div className="space-y-4 text-white/70 leading-relaxed">
                            <p>
                                DTF to nadruk z folii. Wzór w pełnym kolorze drukuje się na specjalnej folii, a ja wgrzewam go prasą
                                w koszulkę, bluzę albo torbę. Nie płacisz za przygotowanie sit jak przy sitodruku, więc nawet jedna
                                koszulka z nadrukiem ma sens. Liczba kolorów we wzorze nie zmienia ceny.
                            </p>
                            <p>
                                Gotowe koszulki odbierzesz osobiście w Rzeszowie albo dostaniesz kurierem. Zwykle trwa to 2–4 dni
                                robocze. Jeśli masz już swoją odzież, przynieś ją, a ja wprasuję nadruk w Twoim wzorze.
                            </p>
                            <p>
                                Przy dużych ilościach, powyżej 100 sztuk, czasem taniej wychodzi sitodruk. Kiedy wybrać który,
                                rozpisałem we wpisie{" "}
                                <Link href="/blog/nadruk-na-koszulki-dtf-czy-sitodruk" className="text-gold hover:underline">
                                    nadruk na koszulki: DTF czy sitodruk
                                </Link>
                                .
                            </p>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══ CROSS-SELL ═══ */}
            <section className="py-12 px-6 md:px-12">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection>
                        <div className="glass-card p-6 md:p-8 grid md:grid-cols-3 gap-6 text-center border border-white/5">
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Potrzebujesz logo pod nadruk?</p>
                                <Link href="/logo" className="font-bold text-white hover:text-gold transition-colors text-sm">Logo dla firmy →</Link>
                                <p className="text-white/60 text-xs mt-1">od 1 099 zł · 7–10 dni</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Potrzebujesz też wizytówek?</p>
                                <Link href="/druk" className="font-bold text-white hover:text-gold transition-colors text-sm">Druk i papeteria →</Link>
                                <p className="text-white/60 text-xs mt-1">wizytówki od 129 zł</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Jesteś z Rzeszowa?</p>
                                <Link href="/druk-rzeszow" className="font-bold text-white hover:text-gold transition-colors text-sm">Odbiór osobisty →</Link>
                                <p className="text-white/60 text-xs mt-1">bez kosztów wysyłki</p>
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
                            Od pomysłu do gotowej rzeczy
                        </h2>
                    </AnimatedSection>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                        <div className="hidden md:block absolute top-7 left-[calc(16.5%+1rem)] right-[calc(16.5%+1rem)] h-px bg-gradient-to-r from-gold/30 via-white/10 to-gold/30" />
                        {[
                            { num: "1", title: "Mówisz, czego potrzebujesz", desc: "Wzór, ilość, rozmiary. Twój albo mój projekt. Zajmuje to kilka minut." },
                            { num: "2", title: "Akceptujesz wzór", desc: "Dostajesz podgląd nadruku na ubraniu, zanim cokolwiek wyląduje pod prasą." },
                            { num: "3", title: "Odbierasz gotowe", desc: "Odbiór w Rzeszowie albo wysyłka kurierem, bez zbędnego czekania." },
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

            {/* Opinie */}
            <TestimonialsSection />

            {/* Szybka wycena przez WhatsApp: ludzie czytają tę stronę ponad minutę, a nie piszą */}
            <section className="py-12 px-6 md:px-12">
                <div className="max-w-3xl mx-auto">
                    <AnimatedSection>
                        <div className="glass-card border border-gold/30 p-8 text-center">
                            <h2 className="text-2xl md:text-3xl font-bold text-white">Chcesz wycenić koszulki dla swojej firmy?</h2>
                            <p className="text-white/60 mt-3 max-w-xl mx-auto">
                                Napisz na WhatsApp, ile sztuk potrzebujesz i co ma być na nadruku. Dopasuję technikę nadruku i podam cenę.
                            </p>
                            <a
                                href={`https://wa.me/48725182053?text=${encodeURIComponent("Dzień dobry, chcę wycenić koszulki z nadrukiem dla firmy. Ilość: ")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-gold inline-flex items-center gap-2 mt-6 px-7 py-3 rounded-full font-bold"
                            >
                                Napisz na WhatsApp <ArrowRight size={18} />
                            </a>
                            <p className="text-white/40 text-xs mt-3">Albo zadzwoń: <a href="tel:+48725182053" className="hover:text-gold">725 182 053</a></p>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* Kontakt */}
            <PageFaq items={faqs} title="Pytania o nadruki i personalizację" />

            <Suspense fallback={null}>
                <ContactBrief />
            </Suspense>
        </main>
    );
}

import { CARD } from "@/data/price-tokens";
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
import { alternatesFor } from "@/lib/i18n";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
const metadata: Metadata = {
    title: "Druk Rzeszów: ulotki, vouchery, naklejki od 50 sztuk",
    description: `Mały druk w Rzeszowie od 50 sztuk: ulotki od 149 zł, vouchery od 139 zł, naklejki od 119 zł, wizytówki od ${CARD.f50} zł. Odbiór po umówieniu albo wysyłka.`,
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
        title: "Druk Rzeszów: ulotki, vouchery, naklejki od 50 sztuk | WUYO",
        description: `Mały druk w Rzeszowie od 50 sztuk: ulotki od 149 zł, vouchery od 139 zł, naklejki od 119 zł, wizytówki od ${CARD.f50} zł. Odbiór po umówieniu albo wysyłka.`,
        url: "https://wuyo.pl/druk-rzeszow",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Druk Rzeszów: ulotki, vouchery, naklejki od 50 sztuk | WUYO",
        description: `Mały druk w Rzeszowie od 50 sztuk: ulotki od 149 zł, vouchery od 139 zł, naklejki od 119 zł, wizytówki od ${CARD.f50} zł. Odbiór po umówieniu albo wysyłka.`,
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
    "description": "Projekt graficzny i druk małej papeterii w Rzeszowie — wizytówki, ulotki, vouchery, naklejki. Małe nakłady od 50 sztuk, odbiór w Rzeszowie po umówieniu.",
    "provider": BUSINESS_REF,
    "areaServed": [
        { "@type": "City", "name": "Rzeszów" },
        { "@type": "AdministrativeArea", "name": "Podkarpacie" },
    ],
    "offers": [
        { "@type": "Offer", "name": "Wizytówki 50 szt. z gotowego pliku", "price": `${CARD.f50}`, "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Wizytówki 100 szt. z projektem", "price": `${CARD.d100}`, "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Ulotki A5 100 szt. z projektem", "price": "559", "priceCurrency": "PLN" },
    ],
};

const faqs = [
    {
        q: "Ile kosztują wizytówki w Rzeszowie?",
        a: `Z gotowego pliku 50 sztuk kosztuje ${CARD.f50} zł, 100 sztuk ${CARD.f100} zł. Pakiet 100 sztuk z projektem od zera to ${CARD.d100} zł. W cenie druk dwustronny i laminat mat albo błysk z obu stron. Soft-touch: ${CARD.s50} zł za 50 sztuk, ${CARD.s100} zł za 100.`,
    },
    {
        q: "Czy wizytówki są laminowane?",
        a: "Tak, każda i z obu stron. Dzięki temu są sztywne, brzegi się nie strzępią, a kolory nie ścierają się w portfelu. Wersji bez laminatu nie robię.",
    },
    {
        q: "Ile czekam na wydruk z odbiorem w Rzeszowie?",
        a: "Termin potwierdzam po uzgodnieniu zakresu prac. Pilne zlecenie? Napisz, sprawdzę, co się da zrobić. Odbierzesz osobiście w Rzeszowie, w umówionym miejscu, bez czekania na kuriera. Obsługuję Rzeszów, Boguchwałę, Łańcut i okolice. Pracownia jest za Rzeszowem, więc odbiór umawiamy w wiadomości.",
    },
    {
        q: "Czy zrobisz 50 wizytówek na ostatnią chwilę?",
        a: "Często tak, bo małe nakłady robię u siebie i nie czekam na arkusz zbiorczy dużej drukarni. Napisz, na kiedy potrzebujesz wizytówek i czy masz gotowy plik. Sprawdzę kolejkę i powiem wprost, czy termin jest realny.",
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
    { name: "Wizytówki", price: `od ${CARD.f50} zł / 50 szt.`, desc: `Laminowane dwustronnie, mat albo błysk w cenie. 100 sztuk z Twojego pliku kosztuje ${CARD.f100} zł, pakiet 100 sztuk z projektem ${CARD.d100} zł.`, items: ["Z Twojego pliku albo z projektem", "Druk dwustronny", "Laminat mat, błysk albo soft-touch", "Od 50 szt."] },
    { name: "Ulotki", price: "od 519 zł / 50 szt.", desc: "A5, od 519 zł / 50 szt. z projektem, 559 zł / 100 szt. Sam druk z Twojego pliku od 149 zł. A6 i DL wyceniam po wiadomości.", items: ["Projekt graficzny", "Format A5 / A6 / DL", "Kreda 130 g", "Od 50 szt."] },
    { name: "Vouchery", price: "od 359 zł / 50 szt.", desc: `Bon podarunkowy z laminatem dla salonu, gabinetu albo pracowni. Sam druk z Twojego pliku 139 zł za 50 sztuk.`, items: ["Projekt graficzny", "Format dowolny", "Perforacja opcjonalna", "Od 50 szt."] },
    { name: "Naklejki i etykiety", price: "od 279 zł / 50 szt.", desc: "Na produkty, opakowania i koperty, cięte po obrysie. Sam druk z Twojego pliku 119 zł za 50 sztuk.", items: ["Projekt graficzny", "Dowolny kształt", "Folie standardowe i premium", "Od 50 szt."] },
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
                        Rzeszów · odbiór po umówieniu
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                        Druk wizytówek{" "}<br className="hidden md:block" />
                        <span className="text-gold">i ulotek w Rzeszowie</span>
                    </h1>
                    <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Wizytówki, ulotki, vouchery i naklejki projektuję i drukuję od 50 sztuk. Wizytówki laminuję dwustronnie: 50 sztuk z Twojego pliku {CARD.f50} zł, 100 sztuk {CARD.f100} zł, pakiet 100 sztuk z projektem {CARD.d100} zł. Odbiór w Rzeszowie po umówieniu albo wysyłka kurierem.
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
                            { stat: `${CARD.d100} zł`, label: "100 wizytówek z projektem" },
                            { stat: "0 zł", label: "odbiór w Rzeszowie po umówieniu" },
                            { stat: "50 szt.", label: "najmniejszy nakład wizytówek" },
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
                        <p className="eyebrow mb-4">Co drukuję w Rzeszowie</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Projekt i druk w jednym miejscu</h2>
                        <p className="text-white/50 max-w-xl mx-auto mt-4">Obsługuję Rzeszów, Boguchwałę, Łańcut i okolice. Pracownia jest za Rzeszowem, więc odbiór umawiamy w wiadomości.</p>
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
                        Wszystkie nakłady i laminaty wizytówek znajdziesz na stronie{" "}
                        <Link href="/wizytowki-laminowane" className="text-gold hover:underline">wizytówki laminowane</Link>.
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

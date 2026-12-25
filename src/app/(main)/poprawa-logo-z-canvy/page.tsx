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

// Strona pod jedną intencję: „mam logo z Canvy, drukarnia go nie przyjmuje”.
// Ceny z offer.ts (DESIGN_ROWS: wektoryzacja od 149 zł) i /logo (lifting od 1 239 zł, logo od 1 299 zł).

const metadata: Metadata = {
    title: "Logo z Canvy do druku: przerysowanie do wektora od 149 zł",
    description: "Przerysuję logo z Canvy do wektora od 149 zł: PDF i SVG do drukarni, PNG do internetu, kolory do druku i na ekran. Rzeszów i cała Polska.",
    keywords: [
        "poprawa logo z Canvy",
        "logo z Canvy do druku",
        "wektoryzacja logo Rzeszów",
        "przerysowanie logo do wektora",
        "logo w wektorze",
        "plik logo do drukarni",
    ],
    openGraph: {
        locale: "pl_PL",
        siteName: "WUYO",
        title: "Logo z Canvy do druku: przerysowanie do wektora od 149 zł | WUYO",
        description: "Przerysuję logo z Canvy do wektora od 149 zł: PDF i SVG do drukarni, PNG do internetu, kolory do druku i na ekran. Rzeszów i cała Polska.",
        url: "https://wuyo.pl/poprawa-logo-z-canvy",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Logo z Canvy do druku: przerysowanie do wektora od 149 zł | WUYO",
        description: "Przerysuję logo z Canvy do wektora od 149 zł: PDF i SVG do drukarni, PNG do internetu, kolory do druku i na ekran. Rzeszów i cała Polska.",
    },
    alternates: alternatesForPaths({ pl: "/poprawa-logo-z-canvy" }, "pl"),
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/poprawa-logo-z-canvy", metadata);
}

const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": "https://wuyo.pl/poprawa-logo-z-canvy#service",
    "name": "Poprawa logo z Canvy do druku",
    "serviceType": "Wektoryzacja logo",
    "description": "Przerysowanie logo z Canvy albo starego pliku do wektora i przygotowanie plików do druku i do internetu.",
    "provider": BUSINESS_REF,
    "areaServed": [
        { "@type": "City", "name": "Rzeszów" },
        { "@type": "Country", "name": "Polska" },
    ],
    "offers": [
        { "@type": "Offer", "name": "Przerysowanie logo do wektora i plik do druku", "price": "149", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Lifting istniejącego logo", "price": "1239", "priceCurrency": "PLN" },
    ],
};

const faqs = [
    {
        q: "Czy wystarczy PNG z Canvy?",
        a: "Do internetu zwykle tak. Do druku często nie: PNG ma stałą liczbę pikseli, więc na szyldzie, banerze albo koszulce krawędzie wychodzą miękkie albo poszarpane. Drukarnie proszą o wektor (PDF, SVG, AI, EPS), bo da się go powiększyć bez utraty jakości.",
    },
    {
        q: "Czy drukarnia przyjmie PDF z Canvy?",
        a: "Czasem tak, ale PDF z Canvy często ma w środku zwykły obrazek, a nie wektor, i kolory zapisane pod ekran, a nie pod druk. Wtedy drukarnia odsyła plik albo drukuje go tak, jak jest. Przerysowane logo dostajesz jako czysty wektor z kolorami do druku.",
    },
    {
        q: "Ile kosztuje poprawa logo z Canvy?",
        a: "Przerysowanie logo do wektora i przygotowanie pliku do druku kosztuje od 149 zł. Dokładną kwotę podaję po zobaczeniu pliku, bo proste logo z napisem i znak z wieloma detalami to inna ilość pracy.",
    },
    {
        q: "Ile to trwa?",
        a: "Termin potwierdzam po zobaczeniu pliku. Konkretną datę podaję razem z wyceną.",
    },
    {
        q: "Czy mogę zarejestrować logo z Canvy jako znak towarowy?",
        a: "Jeśli logo powstało z szablonu albo elementów z biblioteki Canvy, to nie. Canva pisze w swojej pomocy, że te elementy są dostępne dla wszystkich użytkowników i nie wolno ich rejestrować jako znaku. Samo przerysowanie tego nie zmienia. Jeśli chcesz rejestrować znak, potrzebne jest logo zaprojektowane od zera.",
    },
    {
        q: "Czy możesz przy okazji poprawić wygląd logo?",
        a: "Tak. Jeśli logo ma być tylko czystym plikiem, wystarczy przerysowanie. Jeśli chcesz poprawić proporcje, litery i kolory, ale zachować charakter znaku, to lifting, od 1 239 zł. Gdy logo jest z szablonu i chcesz je zastrzec, lepsze jest nowe logo od 1 299 zł.",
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

const deliverables = [
    "Logo w wektorze (PDF i SVG): da się je powiększyć na baner bez rozmycia",
    "PNG z przezroczystym tłem do internetu i mediów społecznościowych",
    "Kolory do druku i do ekranu, żeby logo wyglądało tak samo na wizytówce i na stronie",
    "Wersja jednokolorowa, do nadruku na koszulce i naklejek",
];

const options = [
    { name: "Przerysowanie do wektora", price: "od 149 zł", desc: "Logo zostaje takie, jakie jest. Dostajesz czysty plik, który przyjmie drukarnia i pracownia nadruku." },
    { name: "Lifting logo", price: "od 1 239 zł", desc: "Poprawiam proporcje, litery i kolory, ale znak dalej jest rozpoznawalny dla Twoich klientów." },
    { name: "Nowe logo", price: "od 1 299 zł", desc: "Gdy logo jest z szablonu Canvy i chcesz je zastrzec jako znak towarowy albo po prostu wyróżnić się od innych." },
];

export default function PoprawaLogoZCanvyPage() {
    return (
        <div className="flex-1 w-full">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["Logo", "/logo"], ["Poprawa logo z Canvy", "/poprawa-logo-z-canvy"]])) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            {/* HERO */}
            <section className="relative min-h-[70vh] flex flex-col items-center justify-center text-center px-6 pt-40 pb-20 md:pt-48 overflow-hidden">
                <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />
                <AnimatedSection className="relative z-10 max-w-3xl" animateOnMount={true}>
                    <div className="inline-flex items-center gap-2 text-gold/80 text-sm font-medium mb-5 border border-gold/20 bg-gold/5 px-4 py-1.5 rounded-full">
                        <MapPin size={13} />
                        Rzeszów i cała Polska
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                        Poprawa logo z Canvy{" "}<br className="hidden md:block" />
                        <span className="text-gold">do druku</span>
                    </h1>
                    <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Logo z Canvy przerysuję do wektora, żeby dało się je wydrukować na szyldzie, koszulce i wizytówce bez rozmycia.
                        Przerysowanie i przygotowanie pliku do druku kosztuje od 149 zł. Dostajesz plik wektorowy do drukarni
                        i PNG do internetu. Termin potwierdzam po zobaczeniu pliku.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a href="/#kontakt" className="btn-gold px-8 py-3.5 rounded-full font-bold inline-block shadow-[0_0_20px_rgba(255,235,82,0.3)]">
                            Wyślij logo do wyceny
                        </a>
                        <Link href="/logo" className="px-8 py-3.5 rounded-full font-bold inline-block border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-colors">
                            Nowe logo od zera →
                        </Link>
                    </div>
                </AnimatedSection>
            </section>

            {/* CO DOSTAJESZ */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-3xl mx-auto">
                    <AnimatedSection className="text-center mb-10">
                        <p className="eyebrow mb-4">Co dostajesz</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Jeden plik do drukarni, drugi do internetu</h2>
                    </AnimatedSection>
                    <AnimatedSection>
                        <ul className="glass-card p-7 space-y-3">
                            {deliverables.map((d) => (
                                <li key={d} className="flex items-start gap-3 text-white/70 text-sm leading-relaxed">
                                    <CheckCircle2 size={16} className="text-green-400 shrink-0 mt-0.5" aria-hidden />
                                    {d}
                                </li>
                            ))}
                        </ul>
                    </AnimatedSection>
                </div>
            </section>

            {/* KIEDY CO */}
            <section className="py-20 px-6 md:px-12 bg-white/[0.02]">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-12">
                        <p className="eyebrow mb-4">Cennik</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Przerysowanie, lifting czy nowe logo</h2>
                        <p className="text-white/50 max-w-xl mx-auto mt-4">Większości logo z Canvy wystarczy przerysowanie. Pozostałe dwie opcje mają sens w konkretnych sytuacjach.</p>
                    </AnimatedSection>
                    <div className="grid md:grid-cols-3 gap-6">
                        {options.map((o, i) => (
                            <AnimatedSection key={o.name} delay={i * 0.08}>
                                <div className="glass-card p-7 h-full">
                                    <h3 className="font-bold text-white text-lg">{o.name}</h3>
                                    <p className="text-gold font-bold mt-1 mb-3">{o.price}</p>
                                    <p className="text-white/55 text-sm leading-relaxed">{o.desc}</p>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                    <p className="text-center text-white/60 text-xs mt-6">Ceny brutto, aktualne na: grudzień 2026.</p>
                    <AnimatedSection className="max-w-3xl mx-auto mt-14">
                        <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Kiedy przerysowanie nie wystarczy</h2>
                        <p className="text-white/60 leading-relaxed">
                            Przerysowanie zmienia plik, nie zmienia logo. Jeśli znak jest z szablonu Canvy, inne firmy mogą używać
                            podobnego, a rejestracja jako znak towarowy może nie przejść. Jeśli logo ma być tylko czyste i czytelne
                            w druku, przerysowanie wystarczy. Jeśli chcesz znak, który jest tylko Twój, potrzebujesz projektu od zera
                            od 1 299 zł albo liftingu od 1 239 zł.
                        </p>
                        <p className="text-white/80 leading-relaxed mt-4">
                            <a href="/#kontakt" className="text-gold underline underline-offset-4">Wyślij plik albo zrzut ekranu z logo.</a>{" "}
                            Powiem, czy wystarczy przerysowanie, i podam dokładną cenę przed pracą.
                        </p>
                    </AnimatedSection>
                </div>
            </section>

            {/* FAQ */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-3xl mx-auto">
                    <AnimatedSection className="text-center mb-12">
                        <p className="eyebrow mb-4">FAQ</p>
                        <h2 className="text-3xl font-bold text-white">Pytania o logo z Canvy</h2>
                    </AnimatedSection>
                    <div className="space-y-4">
                        {faqs.map((item, i) => (
                            <AnimatedSection key={item.q} delay={i * 0.06}>
                                <div className="glass-card p-5">
                                    <h3 className="font-bold text-white mb-2 text-sm">{item.q}</h3>
                                    <p className="text-white/55 text-sm leading-relaxed">{item.a}</p>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                    <p className="text-white/50 text-sm mt-8 text-center">
                        Więcej przeczytasz we wpisach{" "}
                        <Link href="/blog/jakie-pliki-logo-od-grafika" className="text-gold hover:underline">jakie pliki logo dostać od grafika</Link>,{" "}
                        <Link href="/blog/logo-z-ai-czy-od-grafika" className="text-gold hover:underline">logo z AI czy od grafika</Link> i{" "}
                        <Link href="/blog/logo-canva-freelancer-studio-czy-agencja" className="text-gold hover:underline">Canva, freelancer, studio czy agencja</Link>.
                    </p>
                </div>
            </section>

            <TestimonialsSection />

            <Suspense fallback={null}>
                <ContactBrief />
            </Suspense>
        </div>
    );
}

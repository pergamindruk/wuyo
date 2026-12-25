import type { Metadata } from "next";
import { BUSINESS_REF, SERVICE_IDS } from "@/lib/business-schema";
import { seoMeta } from "@/lib/seo-overrides";
import { PageFaq, type FaqEntry } from "@/components/PageFaq";
import { faqPageSchema } from "@/lib/faq-schema";
import Link from "next/link";
import { CheckCircle2, ArrowRight, Zap, Shield, PenLine, ShoppingCart } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { Spotlight } from "@/components/ui/spotlight";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { TurnaroundNote } from "@/components/TurnaroundNote";
import { ContactBrief } from "@/components/ContactBrief";
import { Suspense } from "react";
import { alternatesFor } from "@/lib/i18n";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
import { PauseOffscreenAnimations } from "@/components/home/PauseOffscreenAnimations";
const metadata: Metadata = {
    title: "Strony internetowe od 2 699 zł: Next.js i WordPress",
    description: "Strona one-page od 2 699 zł, firmowa do 5 podstron 3 999 zł. Domena i serwer na pierwszy rok w cenie, bez abonamentu. Rzeszów i cała Polska.",
    openGraph: {
        locale: "pl_PL",
        siteName: "WUYO",
        title: "Strony internetowe od 2 699 zł: Next.js i WordPress | WUYO",
        description: "Strona one-page od 2 699 zł, firmowa do 5 podstron 3 999 zł. Domena i serwer na pierwszy rok w cenie, bez abonamentu. Rzeszów i cała Polska.",
        url: "https://wuyo.pl/strony-www",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Strony internetowe od 2 699 zł: Next.js i WordPress | WUYO",
        description: "Strona one-page od 2 699 zł, firmowa do 5 podstron 3 999 zł. Domena i serwer na pierwszy rok w cenie, bez abonamentu. Rzeszów i cała Polska.",
    },
    alternates: alternatesFor("websites", "pl"),
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/strony-www", metadata);
}

// Jedna tablica zasila widoczną sekcję FAQ i schemat FAQPage — Google
// wymaga, żeby dane strukturalne miały pokrycie w treści strony.
const faqs: FaqEntry[] = [
    {
        q: "Ile kosztuje strona internetowa?",
        a: "Strona jednostronicowa (One-Page) kosztuje od 2 699 zł, strona firmowa z podstronami (Multi-Page) 3 999 zł. Kwotę podaję przed startem prac. Zmienia się tylko wtedy, gdy zmienisz zakres, i mówię o tym przed dalszą pracą.",
    },
    {
        q: "Ile trwa zbudowanie strony internetowej?",
        a: "Termin potwierdzam po uzgodnieniu zakresu prac. Czas zależy głównie od tego, jak szybko dostanę od Ciebie teksty i uwagi.",
    },
    {
        q: "Czy będę mógł samodzielnie edytować treści na stronie?",
        a: "Tak. Jeśli chcesz sam dodawać wpisy, realizacje albo ofertę, zrobię stronę na WordPressie i pokażę Ci, jak korzystać z panelu. Przy stronie na Next.js po prostu piszesz do mnie. Drobne zmiany wyceniam osobno, bez abonamentu.",
    },
    {
        q: "Next.js czy WordPress: co wybrać?",
        a: "Next.js, jeśli strona ma być szybką wizytówką, a zmiany robię ja. WordPress, jeśli chcesz sam zmieniać treść w panelu. Robię obie. WordPress potrzebuje regularnych aktualizacji: robisz je sam w panelu albo zlecasz mi.",
    },
    {
        q: "Robisz sklepy na WooCommerce?",
        a: "Tak. Sklep na WooCommerce, w którym sam dodajesz produkty i obsługujesz zamówienia. Podpinam płatności (PayU, Przelewy24, Tpay albo Stripe) i wysyłkę InPost. Sklep od 8 489 zł.",
    },
];

const faqSchema = faqPageSchema(faqs);

const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": SERVICE_IDS.stronyWww,
    "name": "Tworzenie Stron Internetowych dla Firm",
    "description": "Projektowanie i programowanie stron internetowych na Next.js i WordPressie — one-page, multi-page, sklepy WooCommerce. Szybkie, responsywne, zoptymalizowane pod SEO.",
    "provider": BUSINESS_REF,
    "areaServed": ["Rzeszów", "Polska", "Europa"],
    "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Usługi tworzenia stron internetowych",
        "itemListElement": [
            {
                "@type": "Offer",
                "itemOffered": { "@type": "Service", "name": "Strona One-Page" },
                "priceSpecification": { "@type": "PriceSpecification", "price": "2699", "priceCurrency": "PLN", "minPrice": "2699" },
            },
            {
                "@type": "Offer",
                "itemOffered": { "@type": "Service", "name": "Strona Firmowa Multi-Page" },
                "priceSpecification": { "@type": "PriceSpecification", "price": "3999", "priceCurrency": "PLN", "minPrice": "3999" },
            },
        ],
    },
    "url": "https://wuyo.pl/strony-www",
};

const packages = [
    {
        name: "Strona One-Page",
        price: "od 2 699 zł",
        desc: "Jedna strona i jeden cel: klient ma napisać albo zadzwonić. Dobra dla freelancerów, coachów i nowych firm.",
        includes: [
            "Projekt graficzny od zera, pod Twoją firmę",
            "Next.js + React (szybkie ładowanie)",
            "Wygodna na telefonie",
            "Formularz kontaktowy",
            "Podstawowe ustawienia pod Google (SEO)",
            "Lekkie zdjęcia, które szybko się ładują",
            "Domena i serwer na pierwszy rok w cenie",
        ],
        time: "termin po uzgodnieniu zakresu",
        highlight: false,
    },
    {
        name: "Strona Firmowa Multi-Page",
        price: "3 999 zł",
        desc: "Strona z podstronami i blogiem, ustawiona pod wiele haseł w Google. Dla firm, które chcą, żeby klienci trafiali do nich z wyszukiwarki.",
        includes: [
            "Wszystko z One-Page, a do tego:",
            "Adresy podstron ułożone pod Google",
            "Każda usługa na osobnej podstronie",
            "Blog gotowy do publikacji",
            "Dane strukturalne dla Google (schema)",
            "Mapa strony dla Google (sitemap)",
            "Podpięcie Google Search Console",
        ],
        time: "termin po uzgodnieniu zakresu",
        highlight: true,
    },
    {
        name: "Sam projekt graficzny",
        price: "od 129 zł / sekcja",
        desc: "Projekt wyglądu strony bez programowania. Gdy masz własnego programistę albo chcesz wycenić tylko grafikę.",
        includes: [
            "Projekt w Figmie",
            "Wersja na komputer i telefon",
            "Zestaw stylów: kolory, fonty, przyciski",
            "Pliki przekazane programiście",
            "Grafiki gotowe do wstawienia",
        ],
        time: "Wycena indywidualna",
        highlight: false,
    },
];

const techStack = [
    { name: "Next.js 16", desc: "Strona szybko się ładuje, Google dobrze ją czyta i łatwo ją potem rozbudować." },
    { name: "WordPress + WooCommerce", desc: "Gdy chcesz sam zmieniać treść albo prowadzić sklep. Lekki motyw i stały zestaw sprawdzonych wtyczek." },
    { name: "TypeScript", desc: "Kod sprawdzany już przy pisaniu, więc na gotowej stronie jest mniej błędów." },
    { name: "Tailwind CSS", desc: "Spójny wygląd całej strony i lekkie style bez zbędnego kodu." },
    { name: "Hosting", desc: "Stawiam stronę na Twoim serwerze i pomagam ustawić domenę oraz certyfikat SSL." },
    { name: "Framer Motion", desc: "Płynne animacje, które nie spowalniają strony." },
];

const process = [
    {
        n: "01",
        title: "Rozmowa i analiza",
        desc: "Rozmawiamy o celu strony, Twoich klientach, konkurencji i hasłach, które ludzie wpisują w Google. Bez tego nie wiadomo, o czym ma być strona.",
    },
    {
        n: "02",
        title: "Projekt wyglądu",
        desc: "Robię projekt w Figmie: układ, kolory, fonty. Akceptujesz wygląd, zanim zacznę programować.",
    },
    {
        n: "03",
        title: "Programowanie",
        desc: "Buduję stronę w Next.js albo na WordPressie. Dopasowuję ją do telefonu, odchudzam zdjęcia, podpinam formularze i animacje.",
    },
    {
        n: "04",
        title: "SEO i testy",
        desc: "Ustawiam opisy dla Google i Facebooka, dane strukturalne i mapę strony. Szybkość sprawdzam przed oddaniem i pokazuję Ci wynik. Pozycji w Google nie obiecuję, bo o niej decyduje Google.",
    },
    {
        n: "05",
        title: "Start i przekazanie",
        desc: "Stawiam stronę na Twoim serwerze, podpinam domenę i Google Search Console, daję instrukcję obsługi. Strona jest Twoja i masz dostęp do wszystkiego.",
    },
];

export default function StronyWwwPage() {
    return (
        <div className="flex-1 w-full">
            <PauseOffscreenAnimations />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["Strony WWW", "/strony-www"]])) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            {/* Hero */}
            <section className="relative min-h-[70vh] flex flex-col items-center justify-center text-center px-6 pt-40 pb-20 md:pt-48 overflow-hidden">
                <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />
                <AnimatedSection className="relative z-10 max-w-3xl" animateOnMount={true}>
                    <p className="eyebrow mb-4">Strony WWW · Rzeszów i cała Polska</p>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                        Strony internetowe{" "}<br className="hidden md:block" />
                        <span className="text-gold">dla małych firm</span>
                    </h1>
                    <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Strona jednostronicowa kosztuje od 2 699 zł, a strona firmowa do 5 podstron 3 999 zł. Domena i serwer na pierwszy rok są w cenie. Robię strony na Next.js albo WordPressie: szybkie na telefonie i przygotowane pod Google od pierwszego dnia. Bez abonamentu.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a href="/#kontakt" className="btn-gold px-8 py-3.5 rounded-full font-bold inline-block">
                            Zamów wycenę strony
                        </a>
                    </div>
                    <p className="mt-5 text-sm text-white/60">
                        Opisz firmę w dwóch zdaniach. Wycenę i termin dostajesz zwykle w ciągu 24 godzin w dni robocze.
                    </p>
                </AnimatedSection>
            </section>

            {/* Stats */}
            <AnimatedSection>
                <div className="py-8 px-6 border-y border-white/5">
                    <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6 text-center">
                        {[
                            { stat: "< 2,5 s", label: "ładowanie treści (próg Google), sprawdzam przed oddaniem" },
                            { stat: "1 rok", label: "domeny i serwera w cenie strony" },
                            { stat: "Next.js / WP", label: "technologia dobrana do Ciebie" },
                        ].map((item, i) => (
                            <div key={i}>
                                <p className="text-2xl md:text-3xl font-bold text-gold">{item.stat}</p>
                                <p className="text-white/50 text-xs md:text-sm mt-1">{item.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </AnimatedSection>

            {/* Next.js czy WordPress */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <p className="eyebrow mb-4">Technologia</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Next.js czy WordPress?</h2>
                        <p className="text-white/50 max-w-2xl mx-auto">Robię obie. Wybór zależy od jednego pytania: chcesz sam zmieniać treść, czy wolisz, żebym robił to ja?</p>
                    </AnimatedSection>
                    <div className="grid md:grid-cols-2 gap-6 mb-10">
                        {[
                            {
                                icon: <Zap size={22} className="text-gold" />,
                                title: "Next.js: szybka na telefonie",
                                desc: "Klient na telefonie nie czeka na wolną stronę. Szybkość sprawdzam przed oddaniem strony i pokazuję Ci wynik. Nie obiecuję 100/100 na każdej podstronie, bo zależy to też od zdjęć i dodatków, które wybierzesz.",
                            },
                            {
                                icon: <Shield size={22} className="text-gold" />,
                                title: "Next.js: mniej do aktualizowania",
                                desc: "Strona bez panelu i bez wtyczek. Nie ma bazy danych, którą trzeba łatać co tydzień. Zmiany w treści robię ja, gdy napiszesz, i wyceniam je przed pracą.",
                            },
                            {
                                icon: <PenLine size={22} className="text-gold" />,
                                title: "WordPress: sam zmieniasz treść",
                                desc: "Wpisy, realizacje i ofertę dodajesz w prostym panelu, bez pisania do mnie. Lekki motyw i stały zestaw sprawdzonych wtyczek, więc strona dalej jest szybka.",
                            },
                            {
                                icon: <ShoppingCart size={22} className="text-gold" />,
                                title: "WooCommerce: sklep, który prowadzisz sam",
                                desc: "Sam dodajesz produkty i obsługujesz zamówienia. Płatności PayU, Przelewy24, Tpay albo Stripe, wysyłka InPost. Aktualizacje robisz w panelu albo zlecasz mi.",
                            },
                        ].map((item, i) => (
                            <AnimatedSection key={i} delay={i * 0.1}>
                                <div className="glass-card p-6 flex gap-4">
                                    <div className="shrink-0 w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center">
                                        {item.icon}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white mb-2">{item.title}</h3>
                                        <p className="text-white/60 text-sm leading-relaxed">{item.desc}</p>
                                    </div>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>

                    {/* WP vs Next.js tabela */}
                    <AnimatedSection>
                        <div className="glass-card overflow-hidden">
                            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Porównanie Next.js i WordPress">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-white/10">
                                            <th className="text-left p-4 text-white/60 font-medium">Kryterium</th>
                                            <th className="text-center p-4 text-gold font-bold">Next.js</th>
                                            <th className="text-center p-4 text-gold font-bold">WordPress</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {[
                                            { c: "Dla kogo", a: "Wizytówka, rzadkie zmiany, liczy się szybkość", b: "Blog, realizacje, oferta zmieniana często, sklep" },
                                            { c: "Kto zmienia treść", a: "Ja, gdy napiszesz", b: "Ty, sam w panelu" },
                                            { c: "Czas ładowania", a: "Ok. 1,2 s na telefonie (wuyo.pl)", b: "Szybki przy lekkim motywie, który stosuję" },
                                            { c: "SEO", a: "Wbudowane w kod", b: "Wtyczka Rank Math, ustawiona przeze mnie" },
                                            { c: "Bezpieczeństwo", a: "Brak bazy danych do ataku", b: "Wymaga regularnych aktualizacji" },
                                            { c: "Sklep", a: "Na zamówienie, pod wycenę", b: "WooCommerce: produkty i zamówienia w panelu" },
                                            { c: "Aktualizacje", a: "Prawie żadnych", b: "Regularne, sam albo zlecasz mi" },
                                        ].map((row, i) => (
                                            <tr key={i}>
                                                <td className="p-4 text-white/60">{row.c}</td>
                                                <td className="p-4 text-center text-white/80 text-xs">{row.a}</td>
                                                <td className="p-4 text-center text-white/80 text-xs">{row.b}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* Pakiety */}
            <section className="py-20 px-6 md:px-12 bg-white/[0.02]">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <p className="eyebrow mb-4">Cennik</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Pakiety i ceny</h2>
                        <p className="text-white/50 max-w-xl mx-auto">Kwota z wyceny to kwota na fakturze. Jeśli zmienisz zakres, nową kwotę podaję przed dalszą pracą.</p>
                    </AnimatedSection>
                    <div className="grid md:grid-cols-3 gap-6">
                        {packages.map((pkg, i) => (
                            <AnimatedSection key={i} delay={i * 0.1}>
                                <div className={`glass-card p-6 flex flex-col h-full ${pkg.highlight ? "border border-gold/30" : ""}`}>
                                    {pkg.highlight && (
                                        <p className="text-gold text-xs font-bold tracking-widest uppercase mb-3">Najczęściej wybierany</p>
                                    )}
                                    <div className="mb-1">
                                        <h3 className="text-lg font-bold text-white mb-1">{pkg.name}</h3>
                                        <p className={`text-2xl font-bold ${pkg.highlight ? "text-gold" : "text-white/80"}`}>{pkg.price}</p>
                                        <p className="text-white/50 text-xs mt-1">{pkg.time}</p>
                                    </div>
                                    <p className="text-white/50 text-sm my-4 leading-relaxed">{pkg.desc}</p>
                                    <ul className="space-y-2 flex-1">
                                        {pkg.includes.map((item, ii) => (
                                            <li key={ii} className="flex items-start gap-2 text-white/60 text-xs">
                                                <CheckCircle2 size={13} className="text-green-400 shrink-0 mt-0.5" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                    <a
                                        href="/#kontakt"
                                        className={`mt-6 block text-center py-2.5 rounded-full text-sm font-bold transition-colors ${pkg.highlight
                                            ? "btn-gold"
                                            : "border border-white/10 text-white/70 hover:border-white/30 hover:text-white"
                                        }`}
                                    >
                                        Zamów wycenę
                                    </a>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                    <p className="mt-8 text-center text-sm text-white/50">
                        Szukasz wykonawcy na miejscu?{" "}
                        <Link href="/strony-internetowe-rzeszow" className="text-gold font-bold hover:underline">Strony internetowe Rzeszów: pełny cennik</Link>
                        {" · "}
                        <Link href="/cennik#www" className="text-gold font-bold hover:underline">cennik stron WWW</Link>
                        {" · "}
                        <Link href="/blog/ile-kosztuje-utrzymanie-strony-internetowej" className="text-gold font-bold hover:underline">ile kosztuje utrzymanie strony</Link>
                    </p>
                </div>
            </section>

            {/* Tech stack */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-12">
                        <p className="eyebrow mb-4">Narzędzia</p>
                        <h2 className="text-3xl font-bold text-white">Czym buduję strony</h2>
                    </AnimatedSection>
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {techStack.map((tech, i) => (
                            <AnimatedSection key={i} delay={i * 0.07}>
                                <div className="glass-card p-4">
                                    <p className="font-bold text-gold text-sm mb-1">{tech.name}</p>
                                    <p className="text-white/50 text-xs leading-relaxed">{tech.desc}</p>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* Proces */}
            <section className="py-20 px-6 md:px-12 bg-white/[0.02]">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <p className="eyebrow mb-4">Jak to działa</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Proces tworzenia strony</h2>
                    </AnimatedSection>
                    <div className="space-y-4">
                        {process.map((step, i) => (
                            <AnimatedSection key={i} delay={i * 0.08}>
                                <div className="flex gap-5">
                                    <div className="shrink-0 w-11 h-11 rounded-full border border-gold/30 flex items-center justify-center text-gold font-bold text-sm">
                                        {step.n}
                                    </div>
                                    <div className="glass-card p-5 flex-1">
                                        <h3 className="font-bold text-white mb-1">{step.title}</h3>
                                        <p className="text-white/60 text-sm leading-relaxed">{step.desc}</p>
                                    </div>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            <TurnaroundNote ids={["strony-www"]} className="max-w-4xl mx-auto px-6 md:px-12 pb-16 text-center" />

            {/* Opinie */}
            <TestimonialsSection />

            {/* Blog CTA */}
            <section className="py-16 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection>
                        <div className="glass-card p-6 flex flex-col md:flex-row items-start md:items-center gap-6">
                            <div className="flex-1">
                                <p className="text-white/60 text-xs mb-1">Z bloga</p>
                                <p className="font-bold text-white mb-1">Przeczytaj, zanim zdecydujesz</p>
                                <p className="text-white/50 text-sm">Ile kosztuje strona i kiedy wystarczy jedna strona, a kiedy potrzebujesz podstron.</p>
                            </div>
                            <div className="flex flex-col gap-2 shrink-0">
                                <Link href="/blog/ile-kosztuje-strona-internetowa" className="inline-flex items-center gap-2 text-gold text-sm font-bold hover:gap-3 transition-all">
                                    Ile kosztuje strona? <ArrowRight size={14} />
                                </Link>
                                <Link href="/blog/strona-one-page-czy-multi-page" className="inline-flex items-center gap-2 text-gold text-sm font-bold hover:gap-3 transition-all">
                                    One-page czy multi-page? <ArrowRight size={14} />
                                </Link>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* Kontakt */}
            <PageFaq items={faqs} title="Pytania o strony internetowe" />

            <Suspense fallback={null}>
                <ContactBrief />
            </Suspense>
        </div>
    );
}

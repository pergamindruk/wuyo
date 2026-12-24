import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, Zap, Shield, PenLine } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { Spotlight } from "@/components/ui/spotlight";
import { PageFaq, type FaqEntry } from "@/components/PageFaq";
import { faqPageSchema } from "@/lib/faq-schema";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactBrief } from "@/components/ContactBrief";
import { Suspense } from "react";
import { BUSINESS_REF } from "@/lib/business-schema";
import { alternatesFor } from "@/lib/i18n";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
const metadata: Metadata = {
    title: "Strony internetowe Rzeszów: od 2 699 zł, też WordPress",
    description: "Strony internetowe w Rzeszowie: strona od 2 699 zł, do 5 podstron 3 999 zł, sklep od 8 489 zł. Domena i serwer na rok w cenie. Wycena w 24 h.",
    keywords: [
        "strony internetowe Rzeszów",
        "strony internetowe Rzeszów cennik",
        "tanie strony internetowe Rzeszów",
        "tanie strony www Rzeszów",
        "strony na WordPressie Rzeszów",
        "tworzenie stron internetowych Rzeszów",
        "web design Rzeszów",
        "strony www Rzeszów",
        "projektowanie stron Rzeszów",
        "strony internetowe dla firm Rzeszów",
        "Next.js Rzeszów",
        "WordPress Rzeszów",
        "sklep WooCommerce Rzeszów",
        "web developer Rzeszów",
    ],
    openGraph: {
        locale: "pl_PL",
        siteName: "WUYO",
        title: "Strony internetowe Rzeszów: cennik od 2 699 zł | WUYO",
        description: "Cennik stron dla firm: od 2 699 zł, do 5 podstron 3 999 zł, sklep od 8 489 zł. Strona pisana od zera albo WordPress w tej samej cenie. Wycena w 24 h.",
        url: "https://wuyo.pl/strony-internetowe-rzeszow",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Strony internetowe Rzeszów: cennik od 2 699 zł | WUYO",
        description: "Strony dla firm: od 2 699 zł, do 5 podstron 3 999 zł, sklep od 8 489 zł. Też WordPress.",
    },
    alternates: alternatesFor("websitesRzeszow", "pl"),
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/strony-internetowe-rzeszow", metadata);
}

// Miejscowości wokół Rzeszowa: sekcja lokalna + areaServed w schemie.
const NEARBY_TOWNS = ["Tyczyn", "Boguchwała", "Łańcut", "Głogów Małopolski", "Strzyżów", "Ropczyce", "Kolbuszowa", "Leżajsk"];

const localSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Tworzenie Stron Internetowych – Rzeszów",
    "description": "Projektowanie i programowanie stron internetowych dla firm z Rzeszowa i Podkarpacia. Next.js i WordPress, sklepy WooCommerce, szybkie ładowanie, SEO techniczne, responsywne.",
    "provider": BUSINESS_REF,
    "areaServed": [
        { "@type": "City", "name": "Rzeszów" },
        ...NEARBY_TOWNS.map((name) => ({ "@type": "City", name })),
        { "@type": "AdministrativeArea", "name": "Podkarpacie" },
        { "@type": "Country", "name": "Polska" },
    ],
    "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Pakiety stron internetowych",
        "itemListElement": [
            { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Strona One-Page" }, "priceSpecification": { "@type": "PriceSpecification", "price": "2699", "priceCurrency": "PLN", "minPrice": "2699" } },
            { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Strona firmowa do 5 podstron" }, "priceSpecification": { "@type": "PriceSpecification", "price": "3999", "priceCurrency": "PLN" } },
            { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Sklep internetowy" }, "priceSpecification": { "@type": "PriceSpecification", "price": "8489", "priceCurrency": "PLN", "minPrice": "8489" } },
        ],
    },
};

// Jedna tablica zasila widoczną sekcję FAQ i schemat FAQPage — Google
// wymaga, żeby dane strukturalne miały pokrycie w treści strony.
const faqs: FaqEntry[] = [
    {
        q: "Gdzie zrobić tanią stronę internetową w Rzeszowie?",
        a: "Najtańsza sensowna opcja to strona jednostronicowa od 2 699 zł: jedna strona z ofertą, galerią, opiniami, mapą i formularzem, działająca na telefonie, z podstawowym SEO lokalnym. Domena i hosting na pierwszy rok są w cenie. Taniej da się zrobić stronę z szablonu, ale zwykle bez SEO i z dopłatami za każdą zmianę. Na co uważać przy tanich ofertach, opisałem we wpisie o tanich stronach internetowych.",
    },
    {
        q: "Ile kosztuje strona internetowa w Rzeszowie? Jaki masz cennik?",
        a: "Strona jednostronicowa (one-page) od 2 699 zł, strona firmowa do 5 podstron 3 999 zł, sklep internetowy od 8 489 zł. Dodatkowa sekcja na gotowej stronie od 129 zł. Domena i hosting na pierwszy rok są w cenie. To kwoty do zapłaty, na fakturze nic nie dochodzi. Cena jest stała. Znasz kwotę przed startem, bez stawki godzinowej i niespodzianek po fakturze.",
    },
    {
        q: "Czy robisz strony na WordPressie w Rzeszowie?",
        a: "Tak. Strona firmowa na WordPressie do 5 podstron kosztuje 3 999 zł, tyle samo co strona pisana od zera. Sklep na WooCommerce do 30 produktów od 8 489 zł. W cenie jest godzina szkolenia z panelu, nagrana dla Ciebie. Taka strona potrzebuje regularnych aktualizacji. Możesz robić je sam w panelu albo zlecić mi, wtedy wyceniam je osobno.",
    },
    {
        q: "WordPress czy strona pisana od zera: czym się różnią?",
        a: "WordPress ma panel. Logujesz się i sam zmieniasz teksty, zdjęcia albo produkty. Strona pisana od zera nie ma panelu, zmiany robię ja na Twoją prośbę. Za to ładuje się szybciej i nie wymaga cotygodniowych aktualizacji. Klient, który wchodzi na stronę, różnicy nie zobaczy. Wybierasz po jednym pytaniu: chcesz sam zmieniać treść czy wolisz, żebym robił to ja?",
    },
    {
        q: "Ile kosztuje domena i serwer po pierwszym roku?",
        a: "Pierwszy rok jest w cenie strony. Po roku przedłużam domenę i serwer według stawek wybranego operatora, bez marży i bez abonamentu. Możesz też przejąć te płatności sam, przepiszę je na Ciebie. Drobne zmiany wyceniam osobno, kwotę znasz przed pracą.",
    },
    {
        q: "Czy po uruchomieniu strony mogę liczyć na pomoc?",
        a: "Tak. Zanim oddam stronę, poprawiamy ją do Twojej akceptacji, bez dopłat. Po odbiorze dostajesz dane do domeny, serwera i panelu. Gdy później potrzebujesz zmiany, np. nowego cennika albo godzin otwarcia, piszesz do mnie. Wyceniam ją przed pracą, bez stałej opłaty co miesiąc.",
    },
    {
        q: "Czy strona i domena będą moje?",
        a: "Tak. Po opłaceniu całości dostajesz pełne prawa majątkowe do projektu i pliki źródłowe. Dane do domeny, serwera i panelu przekazuję przy odbiorze. Strona zostaje Twoja niezależnie od tego, kto później przedłuża domenę i serwer.",
    },
    {
        q: "Tania strona www w Rzeszowie: na co uważać?",
        a: "Zanim dasz zaliczkę, zapytaj o cztery rzeczy. Na kogo będzie zapisana domena (dobra odpowiedź: na Ciebie). Ile zapłacisz za drugi rok. Czy po zapłacie strona jest Twoja, czy tylko ją wynajmujesz w kreatorze. I czy to projekt pod Twoją firmę, czy gotowy szablon. Tania oferta nie musi być zła, ale musisz wiedzieć, za co płacisz.",
    },
    {
        q: "Ile trwa zbudowanie strony internetowej?",
        a: "Termin potwierdzam po uzgodnieniu zakresu prac. Czas zależy głównie od tego, jak szybko dostanę od Ciebie teksty i zdjęcia.",
    },
    {
        q: "Czy tworzysz strony dla firm spoza Rzeszowa?",
        a: "Tak. Siedzibę mam w Rzeszowie, ale robię strony dla firm z całej Polski. Stronę da się zrobić w całości zdalnie. Kontaktujemy się przez WhatsApp, Messengera albo e-mail.",
    },
    {
        q: "Czy mogę samodzielnie edytować treści?",
        a: "Tak. Jeśli chcesz sam dodawać wpisy, realizacje albo produkty, zrobię stronę na WordPressie i pokażę Ci panel. Przy stronie na Next.js wystarczy napisać do mnie. Drobne zmiany wyceniam osobno, bez abonamentu.",
    },
];

const faqSchema = faqPageSchema(faqs);

const priceTable = [
    { name: "Strona jednostronicowa (one-page)", price: "od 2 699 zł" },
    { name: "Strona firmowa do 5 podstron", price: "3 999 zł" },
    { name: "Sklep internetowy", price: "od 8 489 zł" },
    { name: "Dodatkowa sekcja na istniejącej stronie", price: "od 129 zł" },
    { name: "Domena i serwer po pierwszym roku", price: "po kosztach" },
];

// Porównanie wariantów. Ceny jak w CENNIK.md 4.1 i 4.3 (zmiana tam = zmiana tu).
const compareCols = ["Strona jednostronicowa", "Strona firmowa", "Sklep internetowy"];
const compareRows: { label: string; values: [string, string, string] }[] = [
    { label: "Cena", values: ["od 2 699 zł", "3 999 zł", "od 8 489 zł"] },
    { label: "Wielkość", values: ["jedna strona: oferta, galeria, opinie, mapa, formularz", "do 5 podstron, osobna podstrona dla każdej usługi", "do 30 produktów"] },
    { label: "Na czym", values: ["Next.js", "Next.js albo WordPress", "WordPress + WooCommerce"] },
    { label: "Sam zmieniasz treść", values: ["nie, zmiany robię ja", "tak, jeśli wybierzesz WordPress", "tak, w panelu sklepu"] },
    { label: "Działa na telefonie", values: ["tak", "tak", "tak"] },
    { label: "Domena i serwer na 1. rok", values: ["w cenie", "w cenie", "w cenie"] },
    { label: "Od 2. roku", values: ["domena i serwer po kosztach", "domena i serwer po kosztach", "domena i serwer po kosztach"] },
    { label: "Czas realizacji", values: ["po uzgodnieniu zakresu", "po uzgodnieniu zakresu", "po uzgodnieniu zakresu"] },
];

const steps = [
    { title: "Piszesz albo dzwonisz", desc: "Mówisz, czym się zajmujesz i czego oczekujesz od strony. Kilka pytań, bez formularzy na pół godziny." },
    { title: "Wycena w 24 godziny", desc: "Dostajesz stałą cenę i zakres. Zaliczka 50% na start, reszta po akceptacji." },
    { title: "Projekt i poprawki", desc: "Pokazuję projekt, poprawiamy do Twojej akceptacji bez dopłat. Termin potwierdzam po uzgodnieniu zakresu prac." },
    { title: "Uruchomienie i Google", desc: "Podpinam domenę, zgłaszam stronę do Google przez Search Console i oddaję Ci dane dostępu." },
];

const packages = [
    {
        name: "One-Page",
        price: "od 2 699 zł",
        time: "termin po uzgodnieniu zakresu",
        desc: "Jedna strona, jeden cel. Dobra dla freelancerów, coachów i nowych firm, które chcą szybko pojawić się w internecie.",
        items: ["Projekt graficzny pod Twoją firmę", "Strona pisana od zera (Next.js)", "Formularz kontaktowy", "Ustawienia pod Google (SEO)", "Domena i hosting na 1. rok w cenie"],
        highlight: false,
    },
    {
        name: "Multi-Page",
        price: "3 999 zł",
        time: "termin po uzgodnieniu zakresu",
        desc: "Strona z podstronami i blogiem, ustawiona pod wiele haseł w Google. Dla firm, które chcą, żeby klienci trafiali do nich z wyszukiwarki.",
        items: ["Wszystko z One-Page, a do tego:", "Każda usługa na osobnej podstronie", "Blog gotowy do publikacji", "Dane strukturalne dla Google (schema)", "Podpięcie Google Search Console"],
        highlight: true,
    },
];

export default function StronyInternetowerRzeszowPage() {
    return (
        <div className="flex-1 w-full">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["Strony internetowe Rzeszów", "/strony-internetowe-rzeszow"]])) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            {/* HERO */}
            <section className="relative min-h-[70vh] flex flex-col items-center justify-center text-center px-6 pt-40 pb-20 md:pt-48 overflow-hidden">
                <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />
                <AnimatedSection className="relative z-10 max-w-3xl" animateOnMount={true}>
                    <div className="inline-flex items-center gap-2 text-gold/80 text-sm font-medium mb-5 border border-gold/20 bg-gold/5 px-4 py-1.5 rounded-full">
                        <MapPin size={13} />
                        Rzeszów · Podkarpacie · cała Polska
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                        Strony internetowe<br className="hidden md:block" />
                        <span className="text-gold">dla firm z Rzeszowa</span>
                    </h1>
                    <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Prostą stronę wizytówkę dla firmy z Rzeszowa robię od 2 699 zł. To jedna przewijana strona z ofertą, realizacjami i kontaktem, wygodna na telefonie. Strona do 5 podstron kosztuje 3 999 zł. Domena i serwer na pierwszy rok są w cenie. Bez abonamentu.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a href="/#kontakt" className="btn-gold px-8 py-3.5 rounded-full font-bold inline-block shadow-[0_0_20px_rgba(255,235,82,0.3)]">
                            Napisz. Wycena w 24 godziny
                        </a>
                        <Link href="/strony-www" className="px-8 py-3.5 rounded-full font-bold inline-block border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-colors">
                            Pełna oferta stron →
                        </Link>
                    </div>
                </AnimatedSection>
            </section>

            {/* STATS */}
            <AnimatedSection>
                <div className="py-8 px-6 border-y border-white/5">
                    <div className="max-w-4xl mx-auto grid grid-cols-3 gap-6 text-center">
                        {[
                            { stat: "< 2,5 s", label: "ładowanie treści (próg Google)" },
                            { stat: "od 2 699 zł", label: "strona One-Page" },
                            { stat: "24h", label: "czas na wycenę" },
                        ].map((item, i) => (
                            <div key={i}>
                                <p className="text-2xl md:text-3xl font-bold text-gold">{item.stat}</p>
                                <p className="text-white/50 text-xs md:text-sm mt-1">{item.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </AnimatedSection>

            {/* PAKIETY */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <p className="eyebrow mb-4">Cennik</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Strony internetowe Rzeszów: cennik 2026</h2>
                        <p className="text-white/50 max-w-xl mx-auto mt-4">Wycena = cena końcowa. Bez stawki godzinowej, bez niespodzianek po fakturze.</p>
                    </AnimatedSection>
                    <div className="grid md:grid-cols-2 gap-6">
                        {packages.map((pkg, i) => (
                            <AnimatedSection key={i} delay={i * 0.1}>
                                <div className={`glass-card p-7 flex flex-col h-full ${pkg.highlight ? "border border-gold/30" : ""}`}>
                                    {pkg.highlight && <p className="text-gold text-xs font-bold tracking-widest uppercase mb-3">Najczęściej wybierany</p>}
                                    <div className="mb-4">
                                        <h3 className="text-lg font-bold text-white mb-1">{pkg.name}</h3>
                                        <p className={`text-2xl font-bold ${pkg.highlight ? "text-gold" : "text-white/80"}`}>{pkg.price}</p>
                                        <p className="text-white/50 text-xs mt-1">{pkg.time}</p>
                                    </div>
                                    <p className="text-white/55 text-sm mb-5 leading-relaxed">{pkg.desc}</p>
                                    <ul className="space-y-2 flex-1">
                                        {pkg.items.map((item, ii) => (
                                            <li key={ii} className="flex items-center gap-2 text-white/60 text-xs">
                                                <CheckCircle2 size={12} className="text-green-400 shrink-0" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                    <a href="/#kontakt" className={`mt-6 block text-center py-2.5 rounded-full text-sm font-bold transition-colors ${pkg.highlight ? "btn-gold" : "border border-white/10 text-white/70 hover:border-white/30 hover:text-white"}`}>
                                        Zamów wycenę
                                    </a>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>

                    <AnimatedSection className="mt-10">
                        <div className="glass-card p-6 md:p-8">
                            <h3 className="font-bold text-white mb-4">Pełny cennik stron</h3>
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-white/50 border-b border-white/10">
                                        <th scope="col" className="py-2 font-medium">Usługa</th>
                                        <th scope="col" className="py-2 font-medium text-right">Cena</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {priceTable.map((row) => (
                                        <tr key={row.name} className="border-b border-white/5 last:border-0">
                                            <td className="py-2.5 pr-4 text-white/70">{row.name}</td>
                                            <td className="py-2.5 text-right font-bold text-white whitespace-nowrap">{row.price}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <p className="text-white/50 text-xs mt-4">
                                Domena i hosting na pierwszy rok są w cenie każdej strony. Co dalej i ile to kosztuje, rozpisałem w tekście{" "}
                                <Link href="/blog/ile-kosztuje-utrzymanie-strony-internetowej" className="text-gold hover:underline">ile kosztuje utrzymanie strony</Link>.
                            </p>
                        </div>
                    </AnimatedSection>

                    <AnimatedSection className="mt-10">
                        <div className="glass-card p-6 md:p-8">
                            <h3 className="text-xl font-bold text-white mb-3">Od czego zależy cena strony internetowej w Rzeszowie?</h3>
                            <p className="text-white/60 text-sm leading-relaxed mb-6">
                                Cena zależy od trzech rzeczy: ile podstron potrzebujesz, czy chcesz sam zmieniać treść i czy sprzedajesz przez internet. Poniżej masz, co dokładnie dostajesz w każdym wariancie.
                            </p>
                            <div className="overflow-x-auto -mx-2 px-2" tabIndex={0} role="region" aria-label="Porównanie">
                                <table className="w-full text-xs md:text-sm min-w-[560px]">
                                    <thead>
                                        <tr className="text-left text-white/50 border-b border-white/10">
                                            <th scope="col" className="py-2 pr-3 font-medium"><span className="sr-only">Cecha</span></th>
                                            {compareCols.map((col) => (
                                                <th key={col} scope="col" className="py-2 pr-3 font-medium text-white/80">{col}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {compareRows.map((row) => (
                                            <tr key={row.label} className="border-b border-white/5 last:border-0 align-top">
                                                <th scope="row" className="py-2.5 pr-3 text-left font-medium text-white/50">{row.label}</th>
                                                {row.values.map((v, i) => (
                                                    <td key={i} className="py-2.5 pr-3 text-white/70">{v}</td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className="text-white/50 text-xs mt-4">To pełne kwoty do zapłaty. Na fakturze nic więcej nie dochodzi.</p>
                            <p className="text-white/60 text-sm leading-relaxed mt-4">
                                Przykład: elektryk, który zbiera zlecenia z polecenia, zwykle potrzebuje tylko strony jednostronicowej z numerem telefonu i zdjęciami prac. Firma remontowa z pięcioma usługami lepiej wypadnie w Google z osobną podstroną dla każdej z nich. Sklep ma sens dopiero wtedy, gdy klient ma kupić bez dzwonienia do Ciebie.
                            </p>
                        </div>
                    </AnimatedSection>

                    <AnimatedSection className="mt-6">
                        <div className="glass-card p-6">
                            <h3 className="font-bold text-white mb-2">Tania strona www w Rzeszowie: na co uważać</h3>
                            <p className="text-white/60 text-sm leading-relaxed mb-4">
                                Strona z kreatora za kilkaset złotych kusi. Koszty wychodzą później. Szablon ma w sobie kod do funkcji, których nie używasz, więc strona ładuje się wolno na telefonie. Klient z wyników Google nie czeka, tylko wraca i klika konkurencję. Do tego każda zmiana poza szablonem to osobne zlecenie albo przenosiny na nową stronę. Za rok płacisz drugi raz.
                            </p>
                            <p className="text-white/60 text-sm leading-relaxed mb-2">Zanim dasz zaliczkę, zapytaj wykonawcę:</p>
                            <ul className="space-y-2 mb-4">
                                {[
                                    "Na kogo będzie zapisana domena? Dobra odpowiedź jest jedna: na Ciebie.",
                                    "Ile zapłacę za drugi rok? Poproś o kwotę na piśmie.",
                                    "Czy strona będzie moja, czy tylko wynajmuję ją w kreatorze na abonament?",
                                    "Czy to projekt pod moją firmę, czy gotowy szablon z podmienionym logo?",
                                ].map((q) => (
                                    <li key={q} className="flex items-start gap-2 text-white/60 text-sm">
                                        <CheckCircle2 size={14} className="text-green-400 shrink-0 mt-0.5" />
                                        {q}
                                    </li>
                                ))}
                            </ul>
                            <p className="text-white/60 text-sm leading-relaxed">
                                U mnie strona i domena po zapłacie są Twoje, a koszt drugiego roku masz w cenniku powyżej. Wszystkie 7 pułapek opisałem w tekście{" "}
                                <Link href="/blog/tania-strona-internetowa-na-co-uwazac" className="text-gold hover:underline">tania strona internetowa: na co uważać</Link>.
                            </p>
                        </div>
                    </AnimatedSection>

                    <AnimatedSection className="mt-6">
                        <div className="glass-card p-6 border-l-2 border-gold">
                            <h3 className="font-bold text-white mb-2">Tanie strony internetowe w Rzeszowie: kiedy wystarczy one-page za 2 699 zł</h3>
                            <p className="text-white/60 text-sm leading-relaxed">
                                Jeśli dopiero startujesz albo sprzedajesz jedną usługę, wystarczy strona jednostronicowa od 2 699 zł. Jedna strona, jeden cel, formularz kontaktowy i SEO od pierwszego dnia. Rozbudujesz ją później, gdy firma urośnie. Nie płacisz za podstrony, których dziś nikt nie czyta. Porównanie znajdziesz we wpisie{" "}
                                <Link href="/blog/strona-one-page-czy-multi-page" className="text-gold hover:underline">one page czy multi page</Link>.
                            </p>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* INTENCJE: STRONA WIZYTÓWKA I ODŚWIEŻENIE STAREJ STRONY */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">
                    <AnimatedSection>
                        <div id="strona-wizytowka" className="glass-card p-7 h-full scroll-mt-28">
                            <p className="eyebrow mb-3">Na start</p>
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Prosta strona wizytówka dla firmy z Rzeszowa</h2>
                            <p className="text-white/65 text-sm leading-relaxed mb-5">
                                Strona wizytówka to jedna przewijana strona: kim jesteś, co robisz, realizacje, opinie i kontakt z mapą.
                                Większości małych firm to wystarczy na start. Kosztuje od {"2\u00a0699"} zł, domena i serwer na pierwszy rok
                                są w cenie, bez abonamentu. Termin potwierdzam po uzgodnieniu zakresu prac.
                            </p>
                            <ul className="space-y-2">
                                {["Oferta, galeria i opinie klientów", "Mapa i formularz kontaktowy", "Wygodna na telefonie", "Podstawowe SEO lokalne, żeby Google pokazywał ją w Rzeszowie"].map((x) => (
                                    <li key={x} className="flex items-center gap-2 text-white/60 text-sm">
                                        <CheckCircle2 size={14} className="text-green-400 shrink-0" aria-hidden />
                                        {x}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </AnimatedSection>
                    <AnimatedSection delay={0.1}>
                        <div id="odswiezenie" className="glass-card p-7 h-full scroll-mt-28">
                            <p className="eyebrow mb-3">Masz już stronę</p>
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Odświeżenie starej strony</h2>
                            <p className="text-white/65 text-sm leading-relaxed mb-4">
                                Jeśli strona działa i wystarczy zmienić teksty, zdjęcia albo cennik, robię drobne poprawki za 169 zł
                                za godzinę. Kwotę podaję przed startem.
                            </p>
                            <p className="text-white/65 text-sm leading-relaxed mb-5">
                                Gdy strona wolno się ładuje, źle wygląda na telefonie albo stoi na starym systemie, którego nikt nie
                                aktualizuje, taniej wychodzi nowa: od {"2\u00a0699"} zł za jednostronicową albo {"3\u00a0999"} zł za stronę do 5 podstron.
                            </p>
                            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                                <Link href="/audyt" className="text-gold font-semibold hover:underline">Bezpłatny przegląd Twojej strony →</Link>
                                <Link href="/blog/przebudowa-strony-internetowej-ile-kosztuje" className="text-gold/80 hover:underline">Ile kosztuje przebudowa strony</Link>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* NEXT.JS CZY WORDPRESS */}
            <section className="py-20 px-6 md:px-12 bg-white/[0.02]">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-12">
                        <p className="eyebrow mb-4">WordPress w Rzeszowie</p>
                        <h2 className="text-3xl font-bold text-white">Strona na WordPressie czy pisana od zera?</h2>
                        <p className="text-white/50 max-w-2xl mx-auto mt-4">Robię obie, w tej samej cenie. Wybierasz po tym, czy chcesz sam zmieniać treść.</p>
                    </AnimatedSection>
                    <div className="grid md:grid-cols-3 gap-4">
                        {[
                            { icon: <Zap size={20} className="text-gold" />, title: "Next.js: szybkie ładowanie", desc: <span>Każda dodatkowa sekunda ładowania to -7% konwersji. Sprawdź swoją aktualną stronę w <a href="https://pagespeed.web.dev" target="_blank" rel="noopener noreferrer" className="text-gold/70 hover:text-gold underline decoration-dotted">PageSpeed Insights</a>. Jeśli wynik jest niższy niż 90, czas coś zmienić.</span> },
                            { icon: <Shield size={20} className="text-gold" />, title: "Next.js: nic do zhakowania", desc: <span>Nie ma bazy danych wystawionej na świat. <a href="https://nextjs.org" target="_blank" rel="noopener noreferrer" className="text-gold/70 hover:text-gold underline decoration-dotted">Next.js</a> generuje statyczne pliki, więc nie ma czego hakować ani aktualizować co tydzień.</span> },
                            { icon: <PenLine size={20} className="text-gold" />, title: "WordPress: sam zmieniasz treść", desc: "Wpisy, realizacje, oferta albo sklep WooCommerce edytujesz w panelu. Aktualizacje możesz robić sam albo zlecić mi." },
                        ].map((item, i) => (
                            <AnimatedSection key={i} delay={i * 0.08}>
                                <div className="glass-card p-6">
                                    <div className="w-9 h-9 rounded-lg bg-gold/10 flex items-center justify-center mb-3">{item.icon}</div>
                                    <h3 className="font-bold text-white mb-2 text-sm">{item.title}</h3>
                                    <p className="text-white/55 text-xs leading-relaxed">{item.desc}</p>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>

                    <AnimatedSection className="mt-8">
                        <div className="glass-card p-6 md:p-8">
                            <h3 className="text-xl font-bold text-white mb-3">Strony na WordPressie: co dostajesz i ile to kosztuje</h3>
                            <p className="text-white/60 text-sm leading-relaxed mb-4">
                                Tak, robię strony na WordPressie. Strona firmowa do 5 podstron kosztuje 3 999 zł, tyle samo co strona pisana od zera. Za panel nie dopłacasz. Sklep na WooCommerce do 30 produktów kosztuje od 8 489 zł. Do każdej strony na WordPressie dostajesz godzinę szkolenia z panelu. Nagrywam ją, więc za pół roku odtworzysz, jak dodać zdjęcie albo zmienić cennik.
                            </p>
                            <p className="text-white/60 text-sm leading-relaxed mb-4">
                                Różnica jest jedna. WordPress ma panel, w którym sam zmieniasz treść. Strona pisana od zera panelu nie ma, zmiany robię ja, gdy do mnie napiszesz. Za to ładuje się szybciej i nie trzeba jej co tydzień aktualizować. WordPress wymaga więc regularnych aktualizacji, strona pisana od zera prawie wcale.
                            </p>
                            <p className="text-white/60 text-sm leading-relaxed">
                                Restauracja z menu zmienianym co tydzień? Wybierz WordPress. Hydraulik, który cennik zmienia raz w roku? Strona pisana od zera wystarczy. Porównanie kosztów i przykłady masz we wpisie{" "}
                                <Link href="/blog/wordpress-czy-strona-pisana-od-zera" className="text-gold hover:underline">WordPress czy strona pisana od zera</Link>.
                            </p>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* KROK PO KROKU */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-12">
                        <p className="eyebrow mb-4">Jak to wygląda</p>
                        <h2 className="text-3xl font-bold text-white">Krok po kroku do własnej strony</h2>
                    </AnimatedSection>
                    <div className="grid md:grid-cols-4 gap-4">
                        {steps.map((step, i) => (
                            <AnimatedSection key={step.title} delay={i * 0.08}>
                                <div className="glass-card p-6 h-full">
                                    <p className="text-gold text-2xl font-bold mb-2">{i + 1}</p>
                                    <h3 className="font-bold text-white mb-2 text-sm">{step.title}</h3>
                                    <p className="text-white/55 text-xs leading-relaxed">{step.desc}</p>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* RZESZÓW I OKOLICE */}
            <section className="py-20 px-6 md:px-12 bg-white/[0.02]">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection>
                        <div className="glass-card p-6 md:p-8">
                            <p className="eyebrow mb-4">Rzeszów i okolice</p>
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">Strony dla firm z Rzeszowa i okolic</h2>
                            <p className="text-white/60 text-sm leading-relaxed mb-4">
                                Pracuję z Rzeszowa, więc znam lokalny rynek. Klient z Drabinianki czy Słociny zwykle wpisuje w Google „hydraulik Rzeszów”, a nie nazwę dzielnicy. Dlatego każdą stronę ustawiam pod miasto i usługę, a przy firmach spoza Rzeszowa także pod ich miejscowość.
                            </p>
                            <p className="text-white/60 text-sm leading-relaxed mb-5">
                                Robię strony dla firm z całego powiatu i okolic:
                            </p>
                            <ul className="flex flex-wrap gap-2 mb-6">
                                {["Rzeszów", ...NEARBY_TOWNS].map((town) => (
                                    <li key={town} className="text-xs text-white/70 border border-white/10 rounded-full px-3 py-1">{town}</li>
                                ))}
                            </ul>
                            <p className="text-white/60 text-sm leading-relaxed mb-6">
                                Masz firmę w Rzeszowie albo obok? Zadzwoń albo napisz. Powiesz mi, czym się zajmujesz, a ja w 24 godziny podam cenę i zakres.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <a href="tel:+48725182053" className="btn-gold px-6 py-3 rounded-full font-bold text-center text-sm">
                                    Zadzwoń: 725 182 053
                                </a>
                                <a href="https://wa.me/48725182053" target="_blank" rel="noopener noreferrer" className="px-6 py-3 rounded-full font-bold text-center border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-colors text-sm">
                                    Napisz na WhatsApp
                                </a>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* FAQ */}
            <PageFaq items={faqs} title="Pytania o strony internetowe w Rzeszowie" />

            {/* CROSS-SELL */}
            <section className="py-12 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection>
                        <div className="glass-card p-6 md:p-8 grid md:grid-cols-2 gap-6 text-center border border-white/5">
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Potrzebujesz też logo?</p>
                                <Link href="/logo" className="font-bold text-white hover:text-gold transition-colors text-sm">Logo dla firmy →</Link>
                                <p className="text-white/60 text-xs mt-1">od 1 299 zł · projekt od zera</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Grafik z Rzeszowa</p>
                                <Link href="/grafik-rzeszow" className="font-bold text-white hover:text-gold transition-colors text-sm">O studio WUYO →</Link>
                                <p className="text-white/60 text-xs mt-1">logo · strony · druk</p>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* BLOG */}
            <section className="py-16 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection>
                        <div className="glass-card p-6 flex flex-col md:flex-row items-start md:items-center gap-6">
                            <div className="flex-1">
                                <p className="text-white/60 text-xs mb-1">Z bloga</p>
                                <p className="font-bold text-white mb-1">Przeczytaj, zanim zdecydujesz</p>
                                <p className="text-white/50 text-sm">Jedna strona czy kilka podstron, ile kosztuje strona, WordPress czy strona od zera i jak wybrać wykonawcę.</p>
                            </div>
                            <div className="flex flex-col gap-2 shrink-0">
                                <Link href="/blog/strona-one-page-czy-multi-page" className="inline-flex items-center gap-2 text-gold text-sm font-bold hover:gap-3 transition-all">
                                    One page czy multi page? <ArrowRight size={14} />
                                </Link>
                                <Link href="/blog/ile-kosztuje-strona-internetowa" className="inline-flex items-center gap-2 text-gold text-sm font-bold hover:gap-3 transition-all">
                                    Ile kosztuje strona? <ArrowRight size={14} />
                                </Link>
                                <Link href="/blog/kto-robi-strony-internetowe-w-rzeszowie" className="inline-flex items-center gap-2 text-gold text-sm font-bold hover:gap-3 transition-all">
                                    Kto robi strony w Rzeszowie? <ArrowRight size={14} />
                                </Link>
                                <Link href="/blog/wordpress-czy-strona-pisana-od-zera" className="inline-flex items-center gap-2 text-gold text-sm font-bold hover:gap-3 transition-all">
                                    WordPress czy strona od zera? <ArrowRight size={14} />
                                </Link>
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

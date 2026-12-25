import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, Phone, Mail, Star } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { Spotlight } from "@/components/ui/spotlight";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { ContactBrief } from "@/components/ContactBrief";
import { Suspense } from "react";
import { BUSINESS_ID, BUSINESS_NAME } from "@/lib/business-schema";
import { alternatesFor } from "@/lib/i18n";
import { faqPageSchema } from "@/lib/faq-schema";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
const metadata: Metadata = {
    title: "Grafik Rzeszów: logo, strony, druk i koszulki",
    description: "Grafik z Rzeszowa dla małych firm: logo od 1 299 zł, strona od 2 699 zł, wizytówki laminowane od 99 zł, koszulki z nadrukiem od 99 zł. Wycena w 24 h.",
    keywords: [
        "grafika Rzeszów",
        "grafik Rzeszów",
        "studio graficzne Rzeszów",
        "projektant graficzny Rzeszów",
        "logo Rzeszów",
        "strony internetowe Rzeszów",
        "identyfikacja wizualna Rzeszów",
        "grafika reklamowa Rzeszów",
        "druk wizytówek Rzeszów",
        "web design Rzeszów",
        "grafik komputerowy Rzeszów",
    ],
    openGraph: {
        locale: "pl_PL",
        siteName: "WUYO",
        title: "Grafik Rzeszów: logo, strony, druk i koszulki | WUYO",
        description: "Grafik z Rzeszowa dla małych firm: logo od 1 299 zł, strona od 2 699 zł, wizytówki laminowane od 99 zł, koszulki z nadrukiem od 99 zł. Wycena w 24 h.",
        url: "https://wuyo.pl/grafik-rzeszow",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Grafik Rzeszów: logo, strony, druk i koszulki | WUYO",
        description: "Grafik z Rzeszowa dla małych firm: logo od 1 299 zł, strona od 2 699 zł, wizytówki laminowane od 99 zł, koszulki z nadrukiem od 99 zł. Wycena w 24 h.",
    },
    alternates: alternatesFor("designerRzeszow", "pl"),
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/grafik-rzeszow", metadata);
}

// Pełny opis firmy w layout.tsx (to samo @id), tu tylko ocena: strona pokazuje opinie.
const localSchema = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "ProfessionalService"],
    "@id": BUSINESS_ID,
    "name": BUSINESS_NAME,
};

// Jedna lista zasila widoczne FAQ i dane dla Google (muszą mieć tę samą treść).
const faqs = [
    {
        q: "Ile kosztuje grafik w Rzeszowie?",
        a: "Logo: od 1 299 zł. Logo z mini księgą znaku: 1 699 zł. Strona internetowa: od 2 699 zł. 100 wizytówek laminowanych z projektem: 299 zł, 50 sztuk z Twojego pliku: 99 zł. Tyle płacisz. Kwotę podaję przed startem, nie po.",
    },
    {
        q: "Czy obsługujesz firmy spoza Rzeszowa?",
        a: "Tak. Pracuję pod Rzeszowem i obsługuję firmy z Rzeszowa, Boguchwały, Łańcuta i całej Polski zdalnie. Kontaktujemy się przez WhatsApp, Messengera albo e-mail (kontakt@wuyo.pl). Druk wysyłam kurierem.",
    },
    {
        q: "Ile czekam na gotowy projekt?",
        a: "Termin potwierdzam po uzgodnieniu zakresu prac. Masz pilny termin? Napisz, sprawdzę, co się da zrobić.",
    },
    {
        q: "Co dostaję razem z logo?",
        a: "Pełen pakiet plików: SVG (wektor do skalowania), PNG z przezroczystym tłem, PDF gotowy do każdej drukarni. Prawa autorskie majątkowe przechodzą na Ciebie bez dodatkowej opłaty. Pliki źródłowe Figma lub AI na życzenie.",
    },
    {
        q: "Czy zrobisz też druk, czy muszę szukać drukarni?",
        a: "Zrobię. Wizytówki, ulotki, naklejki i vouchery drukuję u siebie, od 50 sztuk. Nadruki na koszulki i bluzy prasuję u siebie od 1 sztuki. Banery i szyldy projektuję i przygotowuję plik gotowy do druku, który przyjmie każda drukarnia wielkoformatowa.",
    },
    {
        q: "Jaka grafika jest potrzebna nowej firmie na start?",
        a: "Minimum to logo, wizytówki i jedna spójna grafika do profilu w Google i na Facebooku. Strona przyda się, gdy klienci szukają Cię w internecie. Ulotki i banery możesz dorobić później. Nie musisz zamawiać wszystkiego naraz.",
    },
    {
        q: "Gdzie w Rzeszowie zrobię logo, stronę i wizytówki w jednym miejscu?",
        a: "U mnie. Logo i stronę projektuję sam, wizytówki drukuję u siebie, robię też koszulki z logo. Wszystko jest w tych samych kolorach i tym samym stylu, bo robi to jedna osoba. Nie musisz szukać osobno grafika, programisty i drukarni.",
    },
    {
        q: "Czy mogę odebrać wydruki osobiście w Rzeszowie?",
        a: "Tak. Wizytówki, ulotki i naklejki odbierzesz osobiście w Rzeszowie, w umówionym miejscu i czasie, bez czekania na kuriera. Termin potwierdzam po uzgodnieniu zakresu prac. Jeśli wolisz, wyślę je kurierem.",
    },
    {
        q: "Studio graficzne czy agencja reklamowa: co wybrać?",
        a: "W agencji pracuje więcej osób. Zwykle rozmawiasz tam z opiekunem klienta, a projekt robi ktoś inny. W WUYO pracuję sam. Rozmawiasz z osobą, która projektuje, a cenę i termin znasz przed startem. Dla małej firmy, która potrzebuje logo, strony i druku, to zwykle prostsze.",
    },
];

// Co robię dla firm z Rzeszowa: treść do czytania, z linkami do podstron usług.
const localOffer = [
    {
        title: "Logo i identyfikacja",
        text: "Logo od 1 299 zł, zaprojektowane od zera. Dostajesz pliki do drukarni, na stronę i do mediów społecznościowych oraz prawa autorskie. Termin potwierdzam po uzgodnieniu zakresu prac.",
        href: "/logo",
        link: "Projektowanie logo",
    },
    {
        title: "Strony internetowe",
        text: "Strona jednostronicowa od 2 699 zł, strona do 5 podstron 3 999 zł. Piszę ją od zera albo robię na WordPressie, jeśli chcesz sam zmieniać treść. Domena i serwer na pierwszy rok są w cenie.",
        href: "/strony-www",
        link: "Strony internetowe",
    },
    {
        title: "Druk w Rzeszowie",
        text: "Wizytówki, ulotki, naklejki i vouchery drukuję u siebie, od 50 sztuk. 50 wizytówek laminowanych z Twojego pliku kosztuje 99 zł, pakiet 100 sztuk z projektem 299 zł. Wydruki odbierasz osobiście w Rzeszowie albo dostajesz kurierem.",
        href: "/druk-rzeszow",
        link: "Druk w Rzeszowie",
    },
    {
        title: "Odzież z nadrukiem DTF",
        text: "Koszulki i bluzy z logo dla ekipy, na event albo do sprzedaży. Nadruk w pełnym kolorze, bez minimum. Jedna koszulka z nadrukiem kosztuje 99 zł, przy 20 sztukach 60 zł za sztukę.",
        href: "/odziez",
        link: "Nadruki na odzieży",
    },
    {
        title: "Banery, roll-upy i szyldy",
        text: "Projektuję baner, roll-up albo szyld i przygotowuję plik, który przyjmie każda drukarnia wielkoformatowa. Projekt baneru od 439 zł, roll-up 409 zł. Drukarnię wybierasz sam i płacisz jej bezpośrednio.",
        href: "/banery-rzeszow",
        link: "Banery w Rzeszowie",
    },
];

// Współpraca na miejscu: kroki zgodne z procesem studia (wycena, zaliczka 50%, poprawki, odbiór).
const localSteps = [
    { title: "Rozmowa", desc: "Dzwonisz, piszesz na WhatsApp albo mailem. Jesteś z Rzeszowa i wolisz porozmawiać na żywo? Umówimy się na spotkanie." },
    { title: "Stała wycena w 24 godziny", desc: "Dostajesz kwotę, zakres i termin na piśmie. Przy większych zleceniach zaliczka 50% na start i reszta przy odbiorze, drobne opłacasz z góry." },
    { title: "Projekt i poprawki", desc: "Pokazuję projekt i nanoszę poprawki w ramach ustalonego zakresu. Przy druku dostajesz podgląd, zanim cokolwiek wydrukuję." },
    { title: "Odbiór", desc: "Pliki dostajesz mailem. Wydruki i koszulki przekazuję Ci osobiście w Rzeszowie, w umówionym miejscu, albo wysyłam kurierem." },
];

// Typowe sytuacje lokalnych firm: co zamawiają i gdzie o tym poczytać.
const situations = [
    {
        title: "Otwierasz firmę",
        desc: "Potrzebujesz logo, wizytówek i czegoś, co pokażesz w Google. Robię to w jednym zleceniu, żeby wszystko było w tych samych kolorach i tym samym stylu.",
        href: "/logo",
        link: "Projektowanie logo",
    },
    {
        title: "Masz firmę, ale nie ma Cię w internecie",
        desc: "Klienci pytają o stronę, a Ty odsyłasz ich na Facebooka. Robię prostą stronę z telefonem, mapą i cennikiem, którą Google znajdzie po nazwie miasta.",
        href: "/strony-internetowe-rzeszow",
        link: "Strony internetowe w Rzeszowie",
    },
    {
        title: "Potrzebujesz małej liczby ulotek albo wizytówek",
        desc: "Targi, otwarcie, nowa usługa. Projektuję i drukuję u siebie małe nakłady, więc nie zamawiasz 1000 sztuk, gdy wystarczy 100. Napisz, na kiedy, a sprawdzę kolejkę.",
        href: "/druk-rzeszow",
        link: "Druk w Rzeszowie",
    },
    {
        title: "Chcesz koszulki albo bluzy z logo",
        desc: "Dla ekipy, na event albo do sprzedaży. Nadruk prasuję u siebie, od jednej sztuki, w pełnym kolorze. Grafikę przygotuję pod nadruk, żeby dobrze wyglądała na materiale.",
        href: "/odziez",
        link: "Nadruki na odzieży",
    },
];

const faqSchema = faqPageSchema(faqs);

const services = [
    {
        title: "Logo i identyfikacja wizualna",
        price: "od 1 299 zł",
        desc: "Projekt od zera dla Twojej firmy, bez szablonów i Canvy. Dostajesz gotowe pliki do drukarni, na stronę i do mediów społecznościowych. Prawa autorskie w cenie, bez dodatkowych opłat.",
        href: "/logo",
        items: ["Logo, sam znak i warianty", "Pliki SVG, PNG i PDF do każdego użytku", "Kolory CMYK i HEX", "Prawa autorskie majątkowe"],
    },
    {
        title: "Strony internetowe",
        price: "od 2 699 zł",
        desc: "Robię strony od zera w Next.js albo na WordPressie, gdy chcesz sam zmieniać treść. Strona ładuje się szybko, działa na telefonie i Google ją widzi od pierwszego dnia.",
        href: "/strony-www",
        items: ["Szybka, wynik w PageSpeed sprawdzam przed oddaniem", "Ustawiona pod Google od startu", "Wygląda i działa na każdym telefonie", "Stawiam ją na Twoim serwerze"],
    },
    {
        title: "Druk i papeteria",
        price: "od 99 zł",
        desc: "Małe nakłady drukuję u siebie, od 50 sztuk. Wizytówki zawsze laminuję dwustronnie.",
        href: "/druk",
        items: ["Wizytówki, ulotki, vouchery, naklejki", "Projekt + druk w jednym miejscu", "Małe nakłady, od 50 sztuk", "Termin potwierdzam przy zamówieniu"],
    },
    {
        title: "Grafika reklamowa",
        price: "od 189 zł",
        desc: "Banery od 439 zł za projekt, roll-upy 409 zł, posty i karuzele od 189 zł za grafikę.",
        href: "/banery-rzeszow",
        items: ["Posty, stories, karuzele", "Banery, roll-upy i szyldy", "Opakowania i etykiety", "Prezentacje i infografiki"],
    },
];

const reasons = [
    { n: "01", title: "Wiesz, co dostajesz, zanim zapłacisz", desc: "Przed każdym projektem dostajesz stałą wycenę. Nie stawkę godzinową i nie „zależy od zakresu”, tylko konkretną kwotę i termin. Jeśli coś zmienisz w trakcie, mówię Ci o tym od razu, a nie dopiero na fakturze." },
    { n: "02", title: "Piszesz do mnie, nie do firmy", desc: "Nie ma tu działu obsługi klienta ani project managera. Piszesz do mnie, ja odpisuję i ja projektuję. Dzięki temu idzie szybciej i nie ma nieporozumień, które zdarzają się w agencjach." },
    { n: "03", title: "Logo, strona i druk w jednym zleceniu", desc: "Większość firm potrzebuje tych trzech rzeczy naraz. Możesz zlecić wszystko jednej osobie i nie szukać osobno grafika, programisty i drukarni." },
    { n: "04", title: "Małe nakłady drukuję u siebie", desc: "Wizytówki, ulotki i naklejki robię na własnym sprzęcie, od 50 sztuk. Możesz zamówić 50 sztuk zamiast 500." },
];

export default function GrafikRzeszowPage() {
    return (
        <div className="flex-1 w-full">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["Grafik Rzeszów", "/grafik-rzeszow"]])) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            {/* ── HERO ── */}
            <section className="relative min-h-[70vh] flex flex-col items-center justify-center text-center px-6 pt-40 pb-20 md:pt-48 overflow-hidden">
                <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />
                <AnimatedSection className="relative z-10 max-w-3xl" animateOnMount={true}>
                    <div className="inline-flex items-center gap-2 text-gold/80 text-sm font-medium mb-5 border border-gold/20 bg-gold/5 px-4 py-1.5 rounded-full">
                        <MapPin size={13} />
                        Rzeszów · Podkarpacie · cała Polska
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                        Grafik i studio graficzne{" "}<br className="hidden md:block" />
                        <span className="text-gold">w&nbsp;Rzeszowie</span>
                    </h1>
                    <p className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed">
                        Projektuję logo od 1 299 zł, ulotki od 239 zł, menu A4 za 349 zł, wizytówki i grafiki do internetu dla firm z Rzeszowa, Boguchwały, Łańcuta i okolic. Małe nakłady druku i nadruki na odzież robię u siebie. Cenę podaję przed startem, a rozmawiasz ze mną, nie z działem obsługi.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a href="/#kontakt" className="btn-gold px-8 py-3.5 rounded-full font-bold inline-block shadow-[0_0_20px_rgba(255,235,82,0.3)]">
                            Napisz. Wycena w 24 godziny
                        </a>
                        <Link href="/realizacje" className="px-8 py-3.5 rounded-full font-bold inline-block border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-colors">
                            Zobacz realizacje
                        </Link>
                    </div>
                </AnimatedSection>
            </section>

            {/* ── STATS ── */}
            <AnimatedSection>
                <div className="py-8 px-6 border-y border-white/5">
                    <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                        {[
                            { stat: "Rzeszów", label: "i cała Polska zdalnie" },
                            { stat: "2026", label: "realizacja zamówień" },
                            { stat: "24h", label: "i masz wycenę w skrzynce" },
                            { stat: "1 osoba", label: "piszesz do mnie, nie do działu" },
                        ].map((item, i) => (
                            <div key={i}>
                                <p className="text-2xl md:text-3xl font-bold text-gold">{item.stat}</p>
                                <p className="text-white/50 text-xs md:text-sm mt-1">{item.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </AnimatedSection>

            {/* ── USŁUGI ── */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <p className="eyebrow mb-4">Usługi graficzne · Rzeszów</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Studio graficzne w Rzeszowie: co możesz mi zlecić</h2>
                        <p className="text-white/50 max-w-xl mx-auto mt-4">Logo, strona i wizytówki to trzy rzeczy, których potrzebuje każda firma. U mnie zamawiasz wszystko w jednym miejscu i rozmawiasz z jedną osobą, a nie z trzema wykonawcami.</p>
                    </AnimatedSection>
                    <div className="grid md:grid-cols-2 gap-6">
                        {services.map((s, i) => (
                            <AnimatedSection key={i} delay={i * 0.08}>
                                <div className="glass-card p-7 h-full flex flex-col">
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="font-bold text-white text-lg">{s.title}</h3>
                                        <span className="text-gold font-bold text-sm shrink-0 ml-4">{s.price}</span>
                                    </div>
                                    <p className="text-white/55 text-sm leading-relaxed mb-5">{s.desc}</p>
                                    <ul className="space-y-2 flex-1">
                                        {s.items.map((item, ii) => (
                                            <li key={ii} className="flex items-center gap-2 text-white/60 text-xs">
                                                <CheckCircle2 size={12} className="text-green-400 shrink-0" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                    {s.href && (
                                        <Link href={s.href} className="mt-5 inline-flex items-center gap-1.5 text-gold text-xs font-bold hover:gap-2.5 transition-all">
                                            Więcej o usłudze <ArrowRight size={12} />
                                        </Link>
                                    )}
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── GRAFIKA DLA FIRM ── */}
            <section className="py-20 px-6 md:px-12 bg-white/[0.02]">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <p className="eyebrow mb-4">Grafika dla firm</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Grafika w Rzeszowie: co zrobię dla Twojej firmy</h2>
                        <p className="text-white/50 max-w-xl mx-auto mt-4">Grafika dla firmy to nie tylko logo. To wszystko, co klient widzi, zanim do Ciebie zadzwoni. Oto cztery sytuacje, z którymi najczęściej przychodzą lokalne firmy.</p>
                    </AnimatedSection>
                    <div className="grid md:grid-cols-2 gap-4">
                        {situations.map((s, i) => (
                            <AnimatedSection key={i} delay={i * 0.07}>
                                <div className="glass-card p-6 h-full flex flex-col">
                                    <h3 className="font-bold text-white mb-2">{s.title}</h3>
                                    <p className="text-white/55 text-sm leading-relaxed flex-1">{s.desc}</p>
                                    <Link href={s.href} className="mt-4 inline-flex items-center gap-1.5 text-gold text-xs font-bold hover:gap-2.5 transition-all">
                                        {s.link} <ArrowRight size={12} />
                                    </Link>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CO ROBIĘ DLA FIRM Z RZESZOWA ── */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-12">
                        <p className="eyebrow mb-4">Grafik w Rzeszowie</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Co robię dla firm z Rzeszowa</h2>
                        <p className="text-white/50 max-w-2xl mx-auto mt-4">Pięć rzeczy, które możesz u mnie zamówić. Ceny to kwoty do zapłaty, takie same dla firm z Rzeszowa i z reszty Polski.</p>
                    </AnimatedSection>
                    <div className="space-y-4">
                        {localOffer.map((item, i) => (
                            <AnimatedSection key={item.href} delay={i * 0.05}>
                                <div className="glass-card p-6">
                                    <h3 className="font-bold text-white mb-2">{item.title}</h3>
                                    <p className="text-white/60 text-sm leading-relaxed">
                                        {item.text}{" "}
                                        <Link href={item.href} className="text-gold hover:underline whitespace-nowrap">{item.link} →</Link>
                                    </p>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── WSPÓŁPRACA NA MIEJSCU ── */}
            <section className="py-20 px-6 md:px-12 bg-white/[0.02]">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-12">
                        <p className="eyebrow mb-4">Na miejscu w Rzeszowie</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Jak wygląda współpraca na miejscu w Rzeszowie</h2>
                        <p className="text-white/50 max-w-2xl mx-auto mt-4">Większość spraw załatwimy przez telefon i maila. Jeśli jesteś blisko, spotkamy się na rozmowę, a gotowe rzeczy przekażę Ci do ręki. Pracownia jest za Rzeszowem i nie ma lokalu z ladą. Spotkanie i odbiór umawiamy w wiadomości albo telefonicznie.</p>
                    </AnimatedSection>
                    <div className="grid md:grid-cols-4 gap-4">
                        {localSteps.map((step, i) => (
                            <AnimatedSection key={step.title} delay={i * 0.07}>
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

            {/* ── DLACZEGO JA ── */}
            <section className="py-20 px-6 md:px-12 bg-white/[0.02]">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <p className="eyebrow mb-4">Dlaczego WUYO</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">
                            Czego nie dostaniesz<br className="hidden md:block" /> w większości agencji w Rzeszowie
                        </h2>
                    </AnimatedSection>
                    <div className="grid md:grid-cols-2 gap-4">
                        {reasons.map((r, i) => (
                            <AnimatedSection key={i} delay={i * 0.07}>
                                <div className="glass-card p-6 flex gap-4">
                                    <div className="shrink-0 w-10 h-10 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center text-gold text-xs font-bold">
                                        {r.n}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-white mb-2 text-sm">{r.title}</h3>
                                        <p className="text-white/55 text-xs leading-relaxed">{r.desc}</p>
                                    </div>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── OPINIE ── */}
            <TestimonialsSection />

            {/* ── FAQ ── */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-3xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <p className="eyebrow mb-4">FAQ</p>
                        <h2 className="text-3xl font-bold text-white">Pytania o grafikę i studio graficzne w Rzeszowie</h2>
                    </AnimatedSection>
                    <div className="space-y-4">
                        {faqs.map((item, i) => (
                            <AnimatedSection key={i} delay={i * 0.06}>
                                <div className="glass-card p-6">
                                    <div className="flex items-start gap-3">
                                        <Star size={14} className="text-gold shrink-0 mt-0.5" />
                                        <div>
                                            <h3 className="font-bold text-white mb-2 text-sm">{item.q}</h3>
                                            <p className="text-white/55 text-sm leading-relaxed">{item.a}</p>
                                        </div>
                                    </div>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── KONTAKT / LOKALIZACJA ── */}
            <section className="py-16 px-6 md:px-12 bg-white/[0.02]">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection>
                        <div className="glass-card p-8 md:p-10 grid md:grid-cols-2 gap-8 items-center">
                            <div>
                                <p className="eyebrow mb-4">Napisz do mnie</p>
                                <h2 className="text-2xl md:text-3xl font-bold text-white mb-3">
                                    Opisz mi firmę.<br />Wycenię w 24h.
                                </h2>
                                <p className="text-white/50 text-sm leading-relaxed mb-6">
                                    Bez automatycznych odpowiedzi. Piszesz, ja czytam i odpisuję z konkretną propozycją, a nie z formularzem do wypełnienia.
                                </p>
                                <ul className="space-y-3">
                                    <li className="flex items-center gap-3 text-white/70 text-sm">
                                        <MapPin size={15} className="text-gold shrink-0" />
                                        Rzeszów, Podkarpacie
                                    </li>
                                    <li className="flex items-center gap-3 text-white/70 text-sm">
                                        <Phone size={15} className="text-gold shrink-0" />
                                        <a href="tel:+48725182053" className="hover:text-white transition-colors">+48 725 182 053</a>
                                    </li>
                                    <li className="flex items-center gap-3 text-white/70 text-sm">
                                        <Mail size={15} className="text-gold shrink-0" />
                                        <a href="mailto:kontakt@wuyo.pl" className="hover:text-white transition-colors">kontakt@wuyo.pl</a>
                                    </li>
                                </ul>
                            </div>
                            <div className="flex flex-col gap-3">
                                <a href="/#kontakt" className="btn-gold px-8 py-3.5 rounded-full font-bold text-center shadow-[0_0_20px_rgba(255,235,82,0.3)]">
                                    Napisz. Odpiszę w 24 godziny
                                </a>
                                <a href="https://wa.me/48725182053" target="_blank" rel="noopener noreferrer" className="px-8 py-3.5 rounded-full font-bold text-center border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-colors text-sm">
                                    WhatsApp
                                </a>
                                <a href="https://share.google/2xca9wmLz1mI5NvIX" target="_blank" rel="noopener noreferrer" className="px-8 py-3.5 rounded-full font-bold text-center border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-colors text-sm">
                                    Opinie na Google
                                </a>
                                <a href="https://www.instagram.com/wuyo.pl/" target="_blank" rel="noopener noreferrer" className="px-8 py-3.5 rounded-full font-bold text-center border border-white/10 text-white/70 hover:text-white hover:border-white/30 transition-colors text-sm">
                                    Portfolio na Instagramie →
                                </a>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ── BRIEF / KONTAKT ── */}
            <Suspense fallback={null}>
                <ContactBrief />
            </Suspense>
        </div>
    );
}

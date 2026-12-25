import { SECOND_PRINT_GROSZE, SHOP_LAUNCHED } from "@/lib/shop/config";
import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import { PageFaq, type FaqEntry } from "@/components/PageFaq";
import { faqPageSchema } from "@/lib/faq-schema";
import Link from "next/link";
import Image from "next/image";
import {
    ArrowRight,
    CheckCircle2,
    Clock,
    Eye,
    MessageCircle,
    Package,
    Shirt,
    Sparkles,
    Truck,
    Users,
    Gift,
    PartyPopper,
    Trophy,
    Briefcase,
    Bus,
    Heart,
} from "lucide-react";
import { Spotlight } from "@/components/ui/spotlight";
import { AnimatedSection } from "@/components/AnimatedSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { DeliveryPayment } from "@/components/DeliveryPayment";
import { TurnaroundNote } from "@/components/TurnaroundNote";
import { ContactBrief } from "@/components/ContactBrief";
import { Suspense } from "react";
import { BUSINESS_REF } from "@/lib/business-schema";
import { alternatesFor } from "@/lib/i18n";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
import { PauseOffscreenAnimations } from "@/components/home/PauseOffscreenAnimations";
const metadata: Metadata = {
    title: "Koszulki z nadrukiem Rzeszów: DTF od 1 sztuki",
    description: "Koszulka z nadrukiem 99 zł, od 5 sztuk 80 zł, od 20 sztuk 60 zł. Podgląd przed prasowaniem, odbiór w Rzeszowie albo kurier.",
    openGraph: {
        locale: "pl_PL",
        siteName: "WUYO",
        title: "Koszulki z nadrukiem Rzeszów: DTF od 1 sztuki | WUYO",
        description: "Koszulka z nadrukiem 99 zł, od 5 sztuk 80 zł, od 20 sztuk 60 zł. Podgląd przed prasowaniem, odbiór w Rzeszowie albo kurier.",
        images: ["/realizacje/blog-nadruk-na-koszulki-dtf-czy-sitodruk.webp"],
        url: "https://wuyo.pl/odziez",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "Koszulki z nadrukiem Rzeszów: DTF od 1 sztuki | WUYO",
        description: "Koszulka z nadrukiem 99 zł, od 5 sztuk 80 zł, od 20 sztuk 60 zł. Podgląd przed prasowaniem, odbiór w Rzeszowie albo kurier.",
        images: ["/realizacje/blog-nadruk-na-koszulki-dtf-czy-sitodruk.webp"],
    },
    alternates: alternatesFor("apparel", "pl"),
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/odziez", metadata);
}

// Kwoty: CENNIK.md, część 3C (brutto, tyle płaci klient). Ceny w groszach.
const NBSP = String.fromCharCode(160);
const pln = (grosze: number) =>
    `${String(grosze / 100).replace(/\B(?=(\d{3})+$)/g, NBSP)}${NBSP}zł`;

const WHATSAPP = "https://wa.me/48725182053";
const wa = (text: string) => `${WHATSAPP}?text=${encodeURIComponent(text)}`;

// Jedna tablica zasila widoczną sekcję FAQ i schemat FAQPage — Google
// wymaga, żeby dane strukturalne miały pokrycie w treści strony.
const faqs: FaqEntry[] = [
    {
        q: "Jaka jest minimalna ilość zamówienia?",
        a: "Koszulki i bluzy z nadrukiem DTF robię od 1 sztuki, bez minimum. Przy haftowaniu minimum to 5 sztuk, bo to inna technologia.",
    },
    {
        q: "Ile kosztują koszulki z własnym nadrukiem w Rzeszowie?",
        a: "Jedna koszulka z Twoim wzorem kosztuje 99 zł, od 5 sztuk 80 zł za sztukę, od 20 sztuk 60 zł. Wzór może być Twój: logo, zdjęcie, napis albo grafika z telefonu. Sprawdzam, czy plik nadaje się do druku, i pokazuję podgląd na koszulce, zanim cokolwiek wgrzeję.",
    },
    {
        q: "Gdzie zrobić nadruk na koszulce w Rzeszowie?",
        a: "Pracownia jest za Rzeszowem, odbiór w Rzeszowie po umówieniu: tak przekażesz odzież i odbierzesz gotowe koszulki. Do innych miast wysyłam kurierem albo do Paczkomatu. Wzór możesz wysłać na WhatsApp, a podgląd na koszulce dostajesz przed prasowaniem.",
    },
    {
        q: "Czy robisz nadruki na bluzach i torbach?",
        a: "Tak. Bluza z kapturem z nadrukiem kosztuje 249 zł za sztukę, od 5 sztuk 210 zł, od 20 sztuk 170 zł. Na Twojej bluzie albo bawełnianej torbie wprasuję wzór za 59 zł (do A5) albo 89 zł (cały przód).",
    },
    {
        q: "Czy mogę wysłać zdjęcie albo grafikę z telefonu?",
        a: "Tak. Wyślij zdjęcie na WhatsApp albo mailem. Sprawdzę, czy jakość wystarczy do nadruku. Jeśli plik jest za słaby, powiem to od razu i zaproponuję, jak go poprawić.",
    },
    {
        q: "Czy mogę dać własną koszulkę do nadruku?",
        a: "Tak. Przekazujesz mi swoją koszulkę, bluzę albo torbę, osobiście w Rzeszowie po umówieniu albo kurierem, a ja wprasowuję nadruk w Twoim wzorze. Cena zależy od wielkości nadruku, nie od ubrania.",
    },
    {
        q: "Ile czasu zajmuje realizacja?",
        a: "Termin potwierdzam po uzgodnieniu zakresu prac. Zależy od ilości, od tego, czy potrzebujesz projektu od zera, i od bieżących zleceń. Konkretną datę podaję przy wycenie, zanim potwierdzisz zamówienie.",
    },
    {
        q: "Czemu koszulka u Ciebie kosztuje więcej niż w niektórych drukarniach?",
        a: "Bo drukuję na grubszych koszulkach 200 g/m² ze 100% bawełny, a nie na najtańszych. Cienka koszulka po kilku praniach rozciąga się i traci kształt, nawet gdy nadruk jest dobry. Bluzy mają 320 g/m² i są miękkie w środku. Za kilka złotych więcej masz ubranie, które się nosi, a nie leży w szafie.",
    },
    {
        q: "Czy nadruk DTF wytrzyma pranie?",
        a: "Tak, jeśli dbasz o niego jak o dobrą koszulkę. Pierz na lewej stronie w 30–40°C, bez suszarki bębnowej i nie prasuj po samym nadruku. Wtedy wzór nie pęka i nie blaknie.",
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
    "@id": "https://wuyo.pl/odziez#service",
    "name": "Nadruki na odzieży i personalizacja",
    "serviceType": "Nadruk DTF na odzieży",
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
        { "@type": "Offer", "name": "Koszulka z nadrukiem DTF — od 5 szt.", "price": "80", "priceCurrency": "PLN", "eligibleQuantity": { "@type": "QuantitativeValue", "minValue": 5, "unitCode": "C62" } },
        { "@type": "Offer", "name": "Bluza z nadrukiem DTF — od 5 szt.", "price": "210", "priceCurrency": "PLN", "eligibleQuantity": { "@type": "QuantitativeValue", "minValue": 5, "unitCode": "C62" } },
        { "@type": "Offer", "name": "Haft na odzieży — od 5 szt.", "price": "59", "priceCurrency": "PLN", "eligibleQuantity": { "@type": "QuantitativeValue", "minValue": 5, "unitCode": "C62" } },
        { "@type": "Offer", "name": "Napis flex lub flock", "price": "49", "priceCurrency": "PLN" },
        { "@type": "Offer", "name": "Imię lub numer na koszulce (dopłata)", "price": "19", "priceCurrency": "PLN" },
    ],
};

// Drabinka ilościowa: najczęstsze pytanie to „ile za X sztuk”.
const ladders = [
    {
        name: "Koszulka z nadrukiem",
        spec: "100% bawełna, 200 g/m², unisex, rozmiary XS–5XL, nadruk w pełnym kolorze",
        tiers: [
            { qty: "1 szt.", grosze: 9900 },
            { qty: "od 5 szt.", grosze: 8000 },
            { qty: "od 20 szt.", grosze: 6000, best: true },
        ],
    },
    {
        name: "Bluza z nadrukiem",
        spec: "Bluza z kapturem, 320 g/m², 65% bawełna i 35% poliester, miękka w środku, nadruk w pełnym kolorze",
        tiers: [
            { qty: "1 szt.", grosze: 24900 },
            { qty: "od 5 szt.", grosze: 21000 },
            { qty: "od 20 szt.", grosze: 17000, best: true },
        ],
    },
];

const occasions = [
    { icon: Briefcase, label: "Koszulki firmowe", hint: "logo na piersi, nazwa na plecach" },
    { icon: PartyPopper, label: "Wieczór kawalerski i panieński", hint: "imiona, ksywki, data" },
    { icon: Trophy, label: "Drużyna i klub", hint: "numery, nazwiska, herb" },
    { icon: Gift, label: "Prezent dla jednej osoby", hint: "zdjęcie, napis, rysunek dziecka" },
    { icon: Bus, label: "Wyjazd i integracja", hint: "jeden wzór dla całej grupy" },
    { icon: Heart, label: "Urodziny, osiemnastka, rodzina", hint: "wspólne koszulki na zdjęcie" },
];

const products = [
    {
        icon: Package,
        name: "Nadruk na Twojej odzieży",
        desc: "Masz już koszulki, bluzy albo torby? Przekazujesz mi swoje, ja wprasowuję nadruk w Twoim wzorze.",
        price: `od ${pln(5900)}`,
        details: ["Mały wzór do A5: 59 zł, cały przód: 89 zł", "Bez minimum ilościowego", "Termin po uzgodnieniu zakresu"],
    },
    {
        icon: Users,
        name: "Imię i numer",
        desc: "Imię, numer albo inicjały na koszulce. Dla drużyn, na wyjazdy i na prezent dla jednej osoby.",
        price: `+${pln(1900)}/szt`,
        details: ["Dopłata do dowolnego nadruku", "Krój pisma dopasowany do wzoru", "Nawet pojedyncze sztuki"],
    },
    {
        icon: Sparkles,
        name: "Napisy flex i flock",
        desc: "Napisy flex i flock od 49 zł za sztukę: jeden kolor, prosty kształt, dobre do numerów, imion i prostych logo.",
        price: `od ${pln(4900)}/szt`,
        details: ["Flex gładki albo flock aksamitny", "Jeden kolor, prosty kształt", "Termin po uzgodnieniu zakresu"],
    },
    {
        icon: Shirt,
        name: "Haft",
        desc: "Haft od 59 zł, minimum 5 sztuk, sprawdza się na czapkach, polówkach i odzieży roboczej.",
        price: `od ${pln(5900)}/szt`,
        details: ["Czapki, polo, kurtki robocze", "Minimum 5 szt.", "Termin po uzgodnieniu zakresu"],
    },
];

// Nowe wpisy z klastra ODZIEŻ (narzedzia/nocna-zmiana/kolejka-tematow.md) dopisuj tutaj.
const guides = [
    { href: "/blog/ile-kosztuje-nadruk-na-koszulce", title: "Ile kosztuje nadruk na koszulce", desc: "Ceny za 1, 5 i 20 sztuk, dopłaty za imię i numer, przykłady wycen." },
    { href: "/blog/nadruk-na-koszulki-dtf-czy-sitodruk", title: "DTF, sitodruk czy haft", desc: "Co wybrać przy 10–50 sztukach: koszt przygotowania, cena za sztukę i trwałość." },
    { href: "/blog/koszulka-z-nadrukiem-na-prezent", title: "Koszulka z nadrukiem na prezent", desc: "Rysunek dziecka, zdjęcie psa, rodzinny żart. Jak dobrać rozmiar po cichu." },
    { href: "/blog/koszulki-na-urodziny-z-nadrukiem", title: "Koszulki na urodziny z nadrukiem", desc: "Pomysły na 18., 40. i 50. urodziny, zdjęcie jubilata, jubilat w innym kolorze." },
    { href: "/blog/koszulki-firmowe-z-logo", title: "Koszulki firmowe z logo", desc: "Gdzie logo, a gdzie telefon, ile sztuk na osobę i jak zebrać rozmiary ekipy." },
    { href: "/blog/koszulki-na-wieczor-kawalerski", title: "Koszulki na wieczór kawalerski", desc: "Napisy bez wstydu na zdjęciach, imiona na plecach, pan młody w innym kolorze." },
    { href: "/blog/koszulki-z-numerami-i-nazwiskami", title: "Koszulki z numerami i nazwiskami", desc: "Tabelka nazwisk i rozmiarów dla drużyny, flex czy DTF, herb klubu na piersi." },
    { href: "/blog/bluzy-z-nadrukiem", title: "Bluzy z nadrukiem", desc: "Bluza 320 g/m², gdzie dać wzór przy kieszeni, ceny za 1, 5 i 20 sztuk, pranie." },
    { href: "/blog/odziez-robocza-z-logo", title: "Odzież robocza z logo", desc: "Haft czy nadruk na polarze, softshellu i kurtce, co znosi częste pranie." },
    { href: "/blog/jak-prac-koszulki-z-nadrukiem", title: "Jak prać koszulki z nadrukiem", desc: "Lewa strona, 30 stopni, bez suszarki bębnowej. Skąd biorą się pęknięcia." },
    { href: "/blog/plik-do-nadruku-na-koszulke", title: "Plik do nadruku na koszulkę", desc: "PNG czy PDF, ile pikseli na wzór 25 cm, skąd białe obwódki na czarnej koszulce." },
    { href: "/blog/nadruk-na-wlasnej-koszulce", title: "Nadruk na własnej koszulce", desc: "Co się nada po metce, czego nie wezmę i jak przygotować odzież." },
    { href: "/blog/torby-bawelniane-z-nadrukiem", title: "Torby bawełniane z nadrukiem", desc: "Jaką torbę kupić pod nadruk, gdzie dać wzór, czego nie zadrukuję i ile to kosztuje." },
    { href: "/blog/koszulki-na-wyjazd-integracyjny", title: "Koszulki na wyjazd integracyjny", desc: "Jeden wzór dla grupy, inny kolor dla organizatora, tabelka rozmiarów." },
];

const promises = [
    { icon: Shirt, title: "Od 1 sztuki", desc: "Bez minimum i bez dopłat za kolory" },
    { icon: Eye, title: "Podgląd przed prasowaniem", desc: "Widzisz wzór na koszulce, zanim go wgrzeję" },
    { icon: Clock, title: "Termin po uzgodnieniu zakresu", desc: "Konkretną datę dostajesz przy wycenie" },
    { icon: Truck, title: "Odbiór lub kurier", desc: "W Rzeszowie po umówieniu albo kurierem w całej Polsce" },
];

export default function OdziezPage() {
    return (
        <div className="flex-1 w-full">
            <PauseOffscreenAnimations />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["Odzież z nadrukiem", "/odziez"]])) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(clothingSchema) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

            {/* ═══ HERO: tekst + ceny od razu, zdjęcie z pracowni ═══ */}
            <section className="relative px-6 md:px-12 pt-40 pb-16 md:pt-52 md:pb-24 overflow-hidden">
                <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />

                <div className="relative z-10 max-w-6xl mx-auto grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-16 items-center">
                    <AnimatedSection animateOnMount={true} hero>
                        <p className="eyebrow mb-4">Nadruk DTF · Rzeszów</p>
                        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-[1.05]">
                            Koszulki z nadrukiem w Rzeszowie,{" "}
                            <span className="bg-gradient-to-r from-[#FFEB52] to-[#e5d34a] bg-clip-text text-transparent">
                                od 1 sztuki
                            </span>
                        </h1>
                        <p className="text-lg text-white/70 max-w-xl mb-8 leading-relaxed">
                            Koszulki i bluzy z nadrukiem DTF robię od 1 sztuki, bez minimum. Koszulka 200 g/m² z nadrukiem
                            w pełnym kolorze kosztuje 99 zł, od 5 sztuk 80 zł, od 20 sztuk 60 zł. Przed prasowaniem dostajesz
                            podgląd wzoru na ubraniu. Nie masz wzoru? Przygotuję go jako grafik, wycena osobno.
                        </p>

                        {/* Ceny na wierzchu: klient pyta najpierw „ile” */}
                        <div className="flex flex-wrap gap-3 mb-8" aria-label="Ceny koszulek z nadrukiem">
                            {ladders[0].tiers.map((t) => (
                                <div
                                    key={t.qty}
                                    className={`rounded-2xl px-4 py-3 border ${t.best ? "border-gold/60 bg-gold/10" : "border-white/10 bg-white/[0.03]"}`}
                                >
                                    <p className="text-white/50 text-xs">{t.qty}</p>
                                    <p className={`font-bold text-xl ${t.best ? "text-gold" : "text-white"}`}>{pln(t.grosze)}</p>
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                            <a
                                href={wa("Dzień dobry, chcę zamówić koszulki z nadrukiem. Ilość: , wzór: ")}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-gold px-8 py-4 inline-flex items-center justify-center gap-3 group shadow-[0_0_20px_rgba(255,235,82,0.4)] hover:shadow-[0_0_40px_rgba(255,235,82,0.6)]"
                            >
                                <MessageCircle size={20} className="text-navy" />
                                <span className="font-bold text-navy">Wyślij wzór na WhatsApp</span>
                            </a>
                            <Link
                                href="#cennik"
                                className="px-8 py-4 inline-flex items-center justify-center gap-2 rounded-full border border-white/15 text-white font-semibold hover:border-gold/50 hover:text-gold transition-colors"
                            >
                                Zobacz cennik odzieży <ArrowRight size={18} />
                            </Link>
                        </div>
                    </AnimatedSection>

                    <AnimatedSection animateOnMount={true} hero delay={0.1}>
                        <div className="relative">
                            <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                                <Image
                                    src="/realizacje/blog-nadruk-na-koszulki-dtf-czy-sitodruk.webp"
                                    alt="Gotowa koszulka z kolorowym nadrukiem DTF zdjęta z prasy termotransferowej"
                                    fill
                                    priority
                                    sizes="(min-width: 1024px) 560px, 100vw"
                                    className="object-cover"
                                />
                            </div>
                            <div className="absolute -bottom-8 -left-4 md:-left-10 w-32 md:w-44 aspect-square rounded-2xl overflow-hidden border-4 border-[#1c1b17] shadow-xl rotate-[-4deg]">
                                <Image
                                    src="/realizacje/bluza-czystagablota.webp"
                                    alt="Bluza z kapturem z logo Czysta Gablota"
                                    fill
                                    sizes="176px"
                                    className="object-cover"
                                />
                            </div>
                            <div className="absolute -top-4 -right-2 md:-right-6 rounded-2xl bg-gold text-navy px-4 py-3 shadow-xl rotate-[3deg]">
                                <p className="text-xs font-semibold leading-none">bez minimum</p>
                                <p className="text-lg font-bold leading-tight">od 1 szt.</p>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══ OBIETNICE ═══ */}

            <section className="px-6 md:px-12 pb-16">
                <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {promises.map((p, i) => (
                        <AnimatedSection key={p.title} delay={i * 0.06}>
                            <div className="h-full rounded-2xl border border-white/10 bg-white/[0.03] p-5 flex gap-4 items-start">
                                <div className="w-10 h-10 rounded-xl bg-gold/10 border border-gold/30 flex items-center justify-center shrink-0">
                                    <p.icon size={18} className="text-gold" />
                                </div>
                                <div>
                                    <p className="font-bold text-white text-sm">{p.title}</p>
                                    <p className="text-white/55 text-xs leading-relaxed mt-1">{p.desc}</p>
                                </div>
                            </div>
                        </AnimatedSection>
                    ))}
                </div>
            </section>

            {/* ═══ CENNIK: drabinka ilościowa ═══ */}
            <section id="cennik" className="scroll-mt-28 py-20 px-6 md:px-12 relative">
                <div className="section-glow" />
                <div className="max-w-5xl mx-auto relative z-10">
                    <AnimatedSection className="text-center mb-12">
                        <p className="eyebrow mb-4">Cennik</p>
                        <h2 className="text-3xl md:text-5xl font-bold text-white">Cennik koszulek z nadrukiem: im więcej sztuk, tym taniej</h2>
                        <p className="text-white/60 mt-4 max-w-xl mx-auto">
                            Cena za sztukę z nadrukiem w pełnym kolorze. Liczba kolorów we wzorze nie zmienia ceny.
                            Tyle płacisz, bez dopisków drobnym drukiem. Drukuję na koszulkach 200 g/m² ze 100% bawełny.
                            Cienka koszulka jest tańsza, ale po kilku praniach traci kształt.
                        </p>
                    </AnimatedSection>

                    <div className="grid md:grid-cols-2 gap-6">
                        {ladders.map((l, i) => (
                            <AnimatedSection key={l.name} delay={i * 0.1}>
                                <div className="glass-card p-8 h-full">
                                    <h3 className="text-2xl font-bold text-white">{l.name}</h3>
                                    <p className="text-white/50 text-sm mt-1 mb-6">{l.spec}</p>
                                    <ul className="space-y-3">
                                        {l.tiers.map((t) => (
                                            <li
                                                key={t.qty}
                                                className={`flex items-center justify-between rounded-xl px-4 py-3 ${t.best ? "bg-gold/10 border border-gold/40" : "bg-white/[0.03] border border-white/5"}`}
                                            >
                                                <span className="text-white/80">
                                                    {t.qty}
                                                    {t.best && <span className="ml-2 text-[11px] uppercase tracking-wider text-gold font-semibold">najtaniej</span>}
                                                </span>
                                                <span className={`font-bold text-lg ${t.best ? "text-gold" : "text-white"}`}>
                                                    {pln(t.grosze)}
                                                    <span className="text-white/60 text-xs font-normal">/szt</span>
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>

                    <AnimatedSection delay={0.2}>
                        <p className="text-center text-white/50 text-sm mt-8">
                            Projekt wzoru od zera wyceniam osobno. Gotowy plik albo zdjęcie z telefonu wykorzystam od razu.
                        </p>
                        <p className="text-center text-white/60 text-xs mt-2">Ceny aktualne na: grudzień 2026.</p>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══ OKAZJE ═══ */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="text-center mb-12">
                        <p className="eyebrow mb-4">Po co ludzie zamawiają</p>
                        <h2 className="text-3xl md:text-5xl font-bold text-white">Na jaką okazję?</h2>
                    </AnimatedSection>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {occasions.map((o, i) => (
                            <AnimatedSection key={o.label} delay={i * 0.05}>
                                <a
                                    href={wa(`Dzień dobry, chcę zamówić koszulki z nadrukiem. Okazja: ${o.label.toLowerCase()}. Ilość: `)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group h-full flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 hover:border-gold/50 hover:bg-gold/[0.05] transition-colors"
                                >
                                    <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center shrink-0">
                                        <o.icon size={22} className="text-gold" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold text-white">{o.label}</p>
                                        <p className="text-white/50 text-sm">{o.hint}</p>
                                    </div>
                                    <ArrowRight size={18} className="text-white/60 group-hover:text-gold group-hover:translate-x-1 transition-all" />
                                </a>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══ REALIZACJA ═══ */}
            <section className="py-16 px-6 md:px-12">
                <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.4fr_1fr] gap-8 items-center">
                    <AnimatedSection>
                        <div className="relative aspect-[3/2] rounded-3xl overflow-hidden border border-white/10">
                            <Image
                                src="/realizacje/cg-tshirt.webp"
                                alt="Koszulka firmowa Czysta Gablota z logo na piersi i metka z rozmiarami"
                                fill
                                sizes="(min-width: 1024px) 640px, 100vw"
                                className="object-cover"
                            />
                        </div>
                    </AnimatedSection>
                    <AnimatedSection delay={0.1}>
                        <p className="eyebrow mb-4">Realizacja</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Czysta Gablota: odzież dla detailingu</h2>
                        <p className="text-white/70 leading-relaxed mb-6">
                            Najpierw logo, potem odzież dla ekipy. Małe logo na piersi, żeby wyglądało schludnie przy kliencie,
                            i metka w tych samych kolorach. Ten sam znak pasuje na koszulkę i na bluzę.
                        </p>
                        <ul className="space-y-2 mb-6">
                            {["Projekt logo i znakowania", "Wzór na koszulkę i bluzę", "Metka w kolorach marki"].map((d) => (
                                <li key={d} className="flex items-center gap-2 text-white/70 text-sm">
                                    <CheckCircle2 size={16} className="text-gold shrink-0" />
                                    {d}
                                </li>
                            ))}
                        </ul>
                        <Link href="/realizacje" className="text-gold font-semibold inline-flex items-center gap-2 hover:underline">
                            Więcej realizacji <ArrowRight size={16} />
                        </Link>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══ POZOSTAŁE USŁUGI ═══ */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="text-center mb-12">
                        <p className="eyebrow mb-4">Co jeszcze robię</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Druk na odzieży: nadruki, imiona, napisy, haft</h2>
                    </AnimatedSection>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        {products.map((product, i) => (
                            <AnimatedSection key={product.name} delay={i * 0.06}>
                                <div className="glass-card p-6 h-full flex flex-col gap-4">
                                    <product.icon size={22} className="text-gold" />
                                    <div>
                                        <h3 className="text-lg font-bold text-white">{product.name}</h3>
                                        <p className="text-gold font-bold text-sm mt-1">{product.price}</p>
                                    </div>
                                    <p className="text-white/60 text-sm leading-relaxed flex-1">{product.desc}</p>
                                    <ul className="space-y-1.5">
                                        {product.details.map((detail) => (
                                            <li key={detail} className="flex items-start gap-2 text-white/50 text-xs">
                                                <CheckCircle2 size={13} className="text-gold shrink-0 mt-0.5" />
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

            {/* ═══ JAK TO DZIAŁA ═══ */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-4xl mx-auto">
                    <AnimatedSection className="text-center mb-14">
                        <p className="eyebrow mb-4">Prosty proces</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Od pomysłu do gotowej koszulki</h2>
                    </AnimatedSection>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                        <div className="hidden md:block absolute top-7 left-[calc(16.5%+1rem)] right-[calc(16.5%+1rem)] h-px bg-gradient-to-r from-gold/30 via-white/10 to-gold/30" />
                        {[
                            { num: "1", title: "Wysyłasz wzór", desc: "Zdjęcie, logo albo sam pomysł. Do tego ilość i rozmiary. Wystarczy wiadomość na WhatsApp." },
                            { num: "2", title: "Akceptujesz podgląd", desc: "Pokazuję wzór na koszulce i cenę. Nic nie wgrzewam bez Twojego „tak”." },
                            { num: "3", title: "Odbierasz gotowe", desc: "Przekazuję osobiście w Rzeszowie po umówieniu albo wysyłam kurierem." },
                        ].map((step, i) => (
                            <AnimatedSection key={step.num} delay={i * 0.15} className="text-center">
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

            {/* ═══ DTF W RZESZOWIE ═══ */}
            {/* Tekst pod frazy „koszulki z nadrukiem / druk DTF Rzeszów” — Google musi mieć co czytać. */}
            <section className="py-16 px-6 md:px-12">
                <div className="max-w-3xl mx-auto">
                    <AnimatedSection>
                        <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">Nadruk DTF w Rzeszowie: jak to działa</h2>
                        <div className="space-y-4 text-white/70 leading-relaxed">
                            <p>
                                DTF to nadruk z folii w pełnym kolorze, wgrzewany w koszulkę, bluzę albo torbę. Nie płacisz za
                                przygotowanie sit jak przy sitodruku, więc jedna sztuka ma sens, a liczba kolorów we wzorze nie zmienia
                                ceny. Wzór przygotowuję i prasuję u siebie; najpierw akceptujesz podgląd, dopiero potem odpalam prasę.
                                Pierz koszulkę na lewej stronie w 30–40°C i nie prasuj po wzorze.
                            </p>
                            <p>
                                Gotowe koszulki przekażę Ci osobiście w Rzeszowie, w umówionym miejscu, albo wyślę kurierem. Termin potwierdzam po uzgodnieniu zakresu prac
                                przy wycenie. Jeśli masz już swoją odzież, przekaż mi ją, a ja wprasuję nadruk w Twoim wzorze.
                            </p>
                            <p>
                                Przy dużych ilościach, powyżej 100 sztuk, czasem taniej wychodzi sitodruk. Kiedy wybrać który,
                                rozpisałem we wpisie{" "}
                                <Link href="/blog/nadruk-na-koszulki-dtf-czy-sitodruk" className="text-gold underline">
                                    nadruk na koszulki: DTF czy sitodruk
                                </Link>
                                .
                            </p>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ═══ PORADNIKI: linki do wpisów o odzieży (grupa tematów wokół tej strony) ═══ */}
            <section className="py-12 px-6 md:px-12">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection className="mb-8">
                        <h2 className="text-2xl md:text-3xl font-bold text-white">Poradniki o nadrukach na koszulkach</h2>
                    </AnimatedSection>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {guides.map((g, i) => (
                            <AnimatedSection key={g.href} delay={i * 0.06}>
                                <Link
                                    href={g.href}
                                    className="group h-full flex flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-5 hover:border-gold/50 transition-colors"
                                >
                                    <p className="font-bold text-white group-hover:text-gold transition-colors">{g.title}</p>
                                    <p className="text-white/55 text-sm leading-relaxed">{g.desc}</p>
                                </Link>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ═══ KOSZULKI DLA EKIPY 10–30 SZT. (intencja: zamówienie dla firmy) ═══ */}
            <section id="ekipa" className="scroll-mt-28 py-16 px-6 md:px-12">
                <div className="max-w-5xl mx-auto">
                    <AnimatedSection>
                        <p className="eyebrow mb-4">Dla firm</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-5">Koszulki dla ekipy: 10–30 sztuk</h2>
                        <p className="text-white/70 max-w-3xl leading-relaxed mb-8">
                            Przy 10–30 koszulkach z logo najlepiej sprawdza się nadruk DTF: logo w pełnym kolorze, bez kosztów
                            przygotowania i bez minimum. Od 5 sztuk koszulka z nadrukiem kosztuje 80 zł, od 20 sztuk 60 zł.
                            Na polary, polówki i czapki robocze lepszy jest haft, od 5 sztuk, od 59 zł za sztukę.
                        </p>
                    </AnimatedSection>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {[
                            { qty: "10 koszulek", total: pln(10 * 8000), note: "80 zł za sztukę" },
                            { qty: "15 koszulek", total: pln(15 * 8000), note: "80 zł za sztukę" },
                            { qty: "20 koszulek", total: pln(20 * 6000), note: "60 zł za sztukę" },
                            { qty: "30 koszulek", total: pln(30 * 6000), note: "60 zł za sztukę" },
                        ].map((r) => (
                            <div key={r.qty} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                                <p className="text-white font-semibold">{r.qty}</p>
                                <p className="text-gold text-2xl font-bold mt-1">{r.total}</p>
                                <p className="text-white/50 text-sm mt-1">{r.note}, logo w pełnym kolorze</p>
                            </div>
                        ))}
                    </div>
                    <p className="mt-5 text-white/70 text-sm max-w-3xl">
                        Przy 15 sztukach zapłacisz tyle samo co przy 20, więc warto dobrać koszulki na zapas albo dla nowych osób.
                    </p>
                    <ul className="mt-6 space-y-2 text-white/65 text-sm max-w-3xl">
                        <li>Logo na piersi, nazwa firmy i telefon na plecach. {SHOP_LAUNCHED ? `Drugie miejsce nadruku: +${SECOND_PRINT_GROSZE / 100} zł za sztukę.` : "Drugie miejsce nadruku wyceniam przy zamówieniu."}</li>
                        <li>Rozmiary zbieram w tabelce: imię i rozmiar dla każdej osoby, od XS do 5XL.</li>
                        <li>Przed realizacją dostajesz podgląd nadruku na koszulce. Termin potwierdzam po uzgodnieniu zakresu prac.</li>
                    </ul>
                </div>
            </section>

            {/* ═══ PAKIET DLA EKIPY + CROSS-SELL ═══ */}
            <section className="py-12 px-6 md:px-12">
                <div className="max-w-5xl mx-auto grid md:grid-cols-[1.3fr_1fr] gap-6">
                    <AnimatedSection>
                        <div className="glass-card border border-gold/30 p-8 h-full flex flex-col">
                            <p className="eyebrow mb-3">Dla firm usługowych</p>
                            <h2 className="text-2xl font-bold text-white mb-2">Ekipa w Terenie: {pln(62900)}</h2>
                            <p className="text-white/60 text-sm mb-5">
                                5 koszulek 200 g/m² z Twoim logo i 100 wizytówek z projektem i drukiem. Przed realizacją
                                dostajesz podgląd nadruku.
                            </p>
                            <Link href="/cennik#pakiety" className="mt-auto text-gold font-semibold inline-flex items-center gap-2 hover:underline">
                                Zestawy w cenniku <ArrowRight size={16} />
                            </Link>
                        </div>
                    </AnimatedSection>
                    <AnimatedSection delay={0.1}>
                        <div className="glass-card p-8 h-full flex flex-col gap-5 border border-white/5">
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-1">Nie masz logo?</p>
                                <Link href="/logo" className="font-bold text-white hover:text-gold transition-colors">Logo dla firmy →</Link>
                                <p className="text-white/60 text-xs mt-1">od {pln(129900)}</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-1">Potrzebujesz wizytówek?</p>
                                <Link href="/druk" className="font-bold text-white hover:text-gold transition-colors">Druk i papeteria →</Link>
                                <p className="text-white/60 text-xs mt-1">wizytówki od {pln(9900)}</p>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            <DeliveryPayment />
            <TurnaroundNote ids={["odziez"]} className="max-w-5xl mx-auto px-6 md:px-12 pb-16" />

            {/* Opinie */}
            <TestimonialsSection />

            {/* Szybka wycena przez WhatsApp: ludzie czytają tę stronę ponad minutę, a nie piszą */}
            <section className="py-12 px-6 md:px-12">
                <div className="max-w-3xl mx-auto">
                    <AnimatedSection>
                        <div className="glass-card border border-gold/30 p-8 text-center">
                            <h2 className="text-2xl md:text-3xl font-bold text-white">Masz pomysł na koszulkę?</h2>
                            <p className="text-white/60 mt-3 max-w-xl mx-auto">
                                Wyślij zdjęcie albo opis, ilość i rozmiary. Odpiszę z podglądem i ceną.
                            </p>
                            <a
                                href={wa("Dzień dobry, chcę zamówić koszulki z nadrukiem. Ilość: , wzór: ")}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn-gold inline-flex items-center gap-2 mt-6 px-7 py-3 rounded-full font-bold"
                            >
                                Napisz na WhatsApp <ArrowRight size={18} />
                            </a>
                            <p className="text-white/60 text-xs mt-3">
                                Albo zadzwoń: <a href="tel:+48725182053" className="hover:text-gold">725 182 053</a> ·{" "}
                                <a href="https://www.instagram.com/wuyo.pl/" target="_blank" rel="noopener noreferrer" className="hover:text-gold">Instagram</a>
                            </p>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            <PageFaq items={faqs} title="Pytania o nadruki i personalizację" />

            <Suspense fallback={null}>
                <ContactBrief />
            </Suspense>
        </div>
    );
}

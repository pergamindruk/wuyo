import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Printer, Scissors, Thermometer, Zap } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { BUSINESS_REF, BUSINESS_SAME_AS } from "@/lib/business-schema";
import { alternatesFor } from "@/lib/i18n";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
const metadata: Metadata = {
    title: "Mateusz Machoś: grafik i twórca stron",
    description: "Cześć, jestem Mateusz. Projektant graficzny i web developer z Rzeszowa. Działam sam, co znaczy, że rozmawiasz bezpośrednio ze mną — bez agencyjnego ping-ponga.",
    alternates: alternatesFor("about", "pl"),
    keywords: [
        "grafik Rzeszów",
        "projektant graficzny Rzeszów",
        "web developer Rzeszów",
        "WUYO studio graficzne",
        "Mateusz Machoś",
        "projektowanie logo Rzeszów",
        "strony internetowe Rzeszów",
    ],
    openGraph: {
        type: "website",
        locale: "pl_PL",
        siteName: "WUYO",
        title: "O mnie: Mateusz Machoś | WUYO Dobra Grafa",
        description: "Kim jestem i jak pracuję. Mateusz Machoś — projektant graficzny, web developer, właściciel sprzętu poligraficznego.",
        url: "https://wuyo.pl/o-mnie",
    },
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/o-mnie", metadata);
}

const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Mateusz Machoś",
    "alternateName": "WUYO",
    "jobTitle": "Projektant graficzny i web developer",
    "description": "Projektant graficzny i web developer z Rzeszowa. Założyciel studia WUYO. Specjalizuje się w logo, identyfikacji wizualnej, stronach internetowych na Next.js oraz druku dla małych i średnich firm.",
    "url": "https://wuyo.pl/o-mnie",
    "image": "https://wuyo.pl/mateusz-machos.webp",
    "email": "kontakt@wuyo.pl",
    "telephone": "+48725182053",
    "address": {
        "@type": "PostalAddress",
        "addressLocality": "Rzeszów",
        "addressRegion": "Podkarpacie",
        "addressCountry": "PL",
    },
    "worksFor": BUSINESS_REF,
    "knowsAbout": [
        "Projektowanie logo",
        "Identyfikacja wizualna",
        "Web design",
        "Next.js",
        "React",
        "TypeScript",
        "Tailwind CSS",
        "SEO",
        "Druk cyfrowy",
        "Grafika reklamowa",
        "Social media design",
    ],
    "hasOccupation": {
        "@type": "Occupation",
        "name": "Projektant graficzny i web developer",
        "occupationLocation": {
            "@type": "City",
            "name": "Rzeszów",
        },
        "skills": "Logo design, Brand identity, Next.js, React, SEO, Druk cyfrowy",
    },
    "sameAs": BUSINESS_SAME_AS,
};

// Świadomie bez nazw i parametrów maszyn — konkurencja nie musi wiedzieć,
// na czym pracuję. Karty mówią, co klient dostaje, nie co stoi w pracowni.
const equipment = [
    {
        icon: <Printer size={22} />,
        name: "Druk do formatu A3+",
        desc: "Papiery zwykłe i specjalne, jakość fotograficzna. Wizytówki, ulotki, plakaty, naklejki.",
        tag: "Druk",
    },
    {
        icon: <Scissors size={22} />,
        name: "Cięcie w dowolnym kształcie",
        desc: "Naklejki i wykrojniki cięte po konturze, nie tylko prostokąty.",
        tag: "Wykrawanie",
    },
    {
        icon: <Thermometer size={22} />,
        name: "Laminowanie i cięcie",
        desc: "Wykończenie mat albo błysk do A3 i równe krawędzie zamiast nożyczek.",
        tag: "Wykończenie",
    },
    {
        icon: <Zap size={22} />,
        name: "Nadruk na odzieży",
        desc: "Koszulki, bluzy i torby. Personalizacja bez minimum nakładu, choćby jedna sztuka.",
        tag: "Odzież",
    },
];

const values = [
    { title: "Prosto z mostu", desc: "Nie owijam w bawełnę. Mówię, co jest możliwe, ile kosztuje i kiedy będzie gotowe. Przed startem, nie po." },
    { title: "Jeden człowiek", desc: "Nie ma asystentów, nie ma podwykonawców-niespodzianek. Wszystko robię osobiście, od briefu po pliki końcowe." },
    { title: "Druk na miejscu", desc: "Własny sprzęt poligraficzny skraca czas i eliminuje pośredników. Wizytówki i naklejki możesz mieć nawet jutro." },
    { title: "Konkretna cena", desc: "Zawsze stała wycena przed startem. Zero godzinowego billowania i niespodzianek na fakturze." },
];

export default function OmniePage() {
    return (
        <div className="w-full">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["O mnie", "/o-mnie"]])) }} />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
            />
            {/* ── Hero ── */}
            <section className="relative pt-40 pb-20 px-6 md:px-12 overflow-hidden">
                <div className="absolute inset-0 flex items-end justify-end pointer-events-none select-none overflow-hidden pr-8 pb-8" aria-hidden>
                    <span
                        className="font-black text-white/[0.025] tracking-tighter leading-none"
                        style={{ fontSize: "clamp(5rem,16vw,14rem)", fontFamily: "var(--font-ava-meridian)" }}
                    >
                        WUYO
                    </span>
                </div>

                <div className="max-w-6xl mx-auto relative z-10">
                    <AnimatedSection animateOnMount hero>
                        <Link href="/" className="inline-flex items-center gap-2 text-white/60 hover:text-white/70 text-sm font-medium transition-colors mb-8 group">
                            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                            Strona główna
                        </Link>

                        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-14 lg:gap-20 items-center">
                            {/* Zdjęcie */}
                            <div className="flex justify-center lg:justify-start">
                                <div className="relative w-72 h-72 md:w-96 md:h-96 group">
                                    <div className="absolute inset-0 bg-gold/15 blur-[60px] rounded-full scale-110 group-hover:scale-125 transition-transform duration-700" />
                                    <div className="relative w-full h-full rounded-[2rem] overflow-hidden border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.6)] transform -rotate-2 group-hover:rotate-0 transition-transform duration-500">
                                        <Image
                                            src="/mateusz-machos.webp"
                                            alt="Mateusz Machoś – projektant graficzny i web developer, WUYO Rzeszów"
                                            fill
                                            className="object-cover object-[center_30%] transition-transform duration-700 group-hover:scale-105"
                                            priority
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-navy-dark/60 to-transparent pointer-events-none" />
                                    </div>
                                    {/* Badge */}
                                    <div className="absolute -bottom-4 -right-4 bg-gold text-navy-dark font-bold text-xs px-4 py-2 rounded-full shadow-lg">
                                        Rzeszów · Podkarpacie
                                    </div>
                                </div>
                            </div>

                            {/* Tekst */}
                            <div>
                                <p className="eyebrow mb-4">Cześć, jestem</p>
                                <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
                                    Mateusz Machoś<br />
                                    <span className="text-gold">— Wuyo</span>
                                </h1>
                                <div className="space-y-4 text-white/65 leading-relaxed text-base md:text-lg">
                                    <p>
                                        Grafik i programista w jednym. Robię logo, strony internetowe i materiały drukowane dla firm, które chcą wyglądać poważnie i sprzedawać więcej. Robię też koszulki z nadrukiem dla osób prywatnych, na prezent albo na imprezę.
                                    </p>
                                    <p>
                                        Cenię sobie wolność i niezależność, dlatego działam sam, bez agencji, asystentów i ping-ponga. Rozmawiasz bezpośrednio ze mną i to ja siedzę przy komputerze, kiedy tworzę Twój projekt.
                                    </p>
                                    <p>
                                        Mam własny sprzęt do druku, więc od projektu do gotowego wydruku wystarczy jeden telefon. Nie czekasz na zewnętrzną drukarnię.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-4 mt-8">
                                    <Link href="/#kontakt" className="btn-gold px-8 py-3.5 inline-flex items-center gap-2 font-bold shadow-[0_0_20px_rgba(255,235,82,0.3)]">
                                        Napisz do mnie <ArrowRight size={16} />
                                    </Link>
                                    <Link href="/realizacje" className="px-8 py-3.5 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/40 transition-all font-bold">
                                        Zobacz realizacje
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ── Wartości / jak pracuję ── */}
            <section className="py-20 px-6 md:px-12 relative">
                <div className="section-glow" />
                <div className="max-w-6xl mx-auto relative z-10">
                    <AnimatedSection className="mb-14">
                        <p className="eyebrow mb-3">Jak to działa</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Moje zasady roboty</h2>
                    </AnimatedSection>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {values.map((v, i) => (
                            <AnimatedSection key={i} delay={i * 0.07}>
                                <div className="glass-card p-8 h-full">
                                    <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                                        <span className="w-6 h-6 rounded-lg bg-gold/15 border border-gold/25 flex items-center justify-center text-gold text-xs font-black">{i + 1}</span>
                                        {v.title}
                                    </h3>
                                    <p className="text-white/55 leading-relaxed text-sm">{v.desc}</p>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Sprzęt poligraficzny ── */}
            <section className="py-20 px-6 md:px-12">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="mb-14">
                        <p className="eyebrow mb-3">Pod ręką, nie na zewnątrz</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Własny sprzęt poligraficzny</h2>
                        <p className="text-white/55 mt-4 max-w-2xl leading-relaxed">
                            Większość grafików zleca druk na zewnątrz, a ja drukuję sam. Dzięki temu jest szybciej, taniej i sam pilnuję jakości. Już od 50 sztuk, bez tygodnia czekania.
                        </p>
                    </AnimatedSection>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {equipment.map((eq, i) => (
                            <AnimatedSection key={i} delay={i * 0.08}>
                                <div className="glass-card p-6 h-full">
                                    <div className="w-10 h-10 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center text-gold mb-4">
                                        {eq.icon}
                                    </div>
                                    <span className="text-xs font-bold text-gold/60 uppercase tracking-widest mb-2 block">{eq.tag}</span>
                                    <h3 className="font-bold text-white mb-2 text-sm">{eq.name}</h3>
                                    <p className="text-white/45 text-xs leading-relaxed">{eq.desc}</p>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                    <AnimatedSection className="mt-6">
                        <div className="rounded-2xl border border-gold/20 bg-gold/5 px-8 py-6 flex flex-col sm:flex-row items-center gap-4">
                            <p className="text-white/70 text-sm flex-1 text-center sm:text-left">
                                <strong className="text-white">Oszczędzasz 40–60%</strong> w porównaniu do zamawiania druku w zewnętrznej drukarni przy małych nakładach.
                            </p>
                            <Link href="/druk" className="btn-gold px-6 py-2.5 text-sm font-bold shrink-0 whitespace-nowrap">
                                Oferta druku →
                            </Link>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ── Fakty o mnie — widoczne dla AI ── */}
            <section className="py-16 px-6 md:px-12">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection className="mb-10">
                        <p className="eyebrow mb-3">Kim jestem</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white">Kilka konkretów</h2>
                    </AnimatedSection>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                            { label: "Lokalizacja", value: "Rzeszów, Podkarpacie" },
                            { label: "Realizacja zamówień", value: "2026" },
                            { label: "Specjalizacja", value: "Logo, strony WWW, druk" },
                            { label: "Technologia webowa", value: "Next.js, React, TypeScript" },
                            { label: "Obsługuję", value: "Małe i średnie firmy, lokalne firmy" },
                            { label: "Zasięg", value: "Rzeszów i cała Polska (zdalnie)" },
                        ].map((fact, i) => (
                            <AnimatedSection key={i} delay={i * 0.06}>
                                <div className="glass-card px-6 py-5 flex flex-col gap-1">
                                    <span className="text-white/50 text-xs uppercase tracking-widest font-semibold">{fact.label}</span>
                                    <span className="text-white font-bold text-base">{fact.value}</span>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Usługi — linki ── */}
            <section className="py-6 px-6 md:px-12">
                <div className="max-w-6xl mx-auto">
                    <AnimatedSection>
                        <div className="glass-card p-6 grid sm:grid-cols-3 gap-4 text-center">
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Logo i branding</p>
                                <Link href="/logo" className="font-bold text-white hover:text-gold transition-colors text-sm">Projektowanie logo →</Link>
                                <p className="text-white/60 text-xs mt-1">od 1 099 zł</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Strony internetowe</p>
                                <Link href="/strony-internetowe-rzeszow" className="font-bold text-white hover:text-gold transition-colors text-sm">Strony dla firm →</Link>
                                <p className="text-white/60 text-xs mt-1">od 2 449 zł</p>
                            </div>
                            <div>
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Druk i wykończenie</p>
                                <Link href="/druk" className="font-bold text-white hover:text-gold transition-colors text-sm">Druk własny →</Link>
                                <p className="text-white/60 text-xs mt-1">wizytówki, naklejki, ulotki</p>
                            </div>
                        </div>
                    </AnimatedSection>
                </div>
            </section>

            {/* ── CTA ── */}
            <section className="py-20 px-6 md:px-12">
                <AnimatedSection>
                    <div className="max-w-2xl mx-auto text-center">
                        <p className="eyebrow mb-4">Gotowy do rozmowy?</p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
                            Daj mi 15 minut.<br />Dam Ci konkretny plan.
                        </h2>
                        <p className="text-white/55 mb-10 leading-relaxed">
                            Opisz, czego potrzebujesz, a w 24 godziny dostaniesz wycenę. Bez zobowiązań i bez pitu-pitu.
                        </p>
                        <Link href="/#kontakt" className="btn-gold px-12 py-4 inline-flex items-center gap-3 font-bold text-lg shadow-[0_0_25px_rgba(255,235,82,0.35)]">
                            Zaczynamy <ArrowRight size={20} />
                        </Link>
                    </div>
                </AnimatedSection>
            </section>
        </div>
    );
}

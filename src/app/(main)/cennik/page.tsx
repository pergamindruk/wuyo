import { CARD } from "@/data/price-tokens";
import { NEXT_PRINT_DISCOUNT_FROM_GROSZE, NEXT_PRINT_DISCOUNT_PERCENT, SECOND_PRINT_GROSZE, SHOP_LAUNCHED } from "@/lib/shop/config";
import { BackHomeButton } from "@/components/BackHomeButton";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, FileCheck2, QrCode, ShieldCheck, Tag } from "lucide-react";
import { Spotlight } from "@/components/ui/spotlight";
import { AnimatedSection } from "@/components/AnimatedSection";
import { PageFaq } from "@/components/PageFaq";
import { PrintModeSwitch } from "@/components/home/PrintModeSwitch";
import { DrawnIcon } from "@/components/home/DrawnIcon";
import { PRICE_LIST_FROM } from "@/data/offer";
import { FINISHING_AVAILABLE, PRINT_EXTRAS } from "@/data/print-products";
import { DeliveryPayment } from "@/components/DeliveryPayment";
import { faqPageSchema } from "@/lib/faq-schema";
import { whatsappLink } from "@/lib/whatsapp";
import {
    AFTER_FIRST_YEAR,
    APPAREL_EXTRAS,
    APPAREL_TIER_LABELS,
    APPAREL_TIERS,
    COMBO_PACKAGES,
    DESIGN_ROWS,
    HOURLY_RATE,
    OWN_GARMENT,
    OWN_GARMENT_CLAUSE,
    OWN_GARMENT_CONFIRM,
    PRICING_FAQ,
    VAT_NOTE,
    WEBSITES,
    formatPln,
    printRows,
} from "@/data/offer";
import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import { alternatesFor } from "@/lib/i18n";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
import { PauseOffscreenAnimations } from "@/components/home/PauseOffscreenAnimations";
const metadata: Metadata = {
    title: "Cennik: odzież z nadrukiem, druk, logo i strony",
    description: `Koszulka z nadrukiem od 99 zł, wizytówki laminowane od ${CARD.f50} zł, logo od 1 299 zł, strona od 2 699 zł. Ceny ostateczne, bez abonamentu. Rzeszów.`,
    openGraph: {
        type: "website",
        locale: "pl_PL",
        siteName: "WUYO",
        title: "Cennik: odzież z nadrukiem, druk, logo i strony | WUYO",
        description: `Koszulka z nadrukiem od 99 zł, wizytówki laminowane od ${CARD.f50} zł, logo od 1 299 zł, strona od 2 699 zł. Ceny ostateczne, bez abonamentu. Rzeszów.`,
        url: "https://wuyo.pl/cennik",
    },
    twitter: {
        card: "summary_large_image",
        title: "Cennik: odzież z nadrukiem, druk, logo i strony | WUYO",
        description: `Koszulka z nadrukiem od 99 zł, wizytówki laminowane od ${CARD.f50} zł, logo od 1 299 zł, strona od 2 699 zł. Ceny ostateczne, bez abonamentu. Rzeszów.`,
    },
    alternates: alternatesFor("pricing", "pl"),
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/cennik", metadata);
}

const ANCHORS = [
    { id: "odziez", label: "Odzież" },
    { id: "druk", label: "Druk" },
    { id: "pakiety", label: "Pakiety" },
    { id: "grafika", label: "Grafika" },
    { id: "www", label: "Strony WWW" },
];

function SectionTitle({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
    return (
        <AnimatedSection className="mb-8">
            <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-12" />
            <p className="eyebrow mb-3">{eyebrow}</p>
            <h2 className="text-2xl md:text-4xl font-bold text-white mb-3">{title}</h2>
            {lead && <p className="text-white/55 text-sm md:text-base max-w-2xl">{lead}</p>}
        </AnimatedSection>
    );
}

function PriceList({ title, items }: { title: string; items: { name: string; note?: string; price: string }[] }) {
    return (
        <div className="rounded-2xl border border-white/10 bg-navy-dark/80 overflow-hidden h-full">
            <div className="px-5 py-4 bg-gradient-to-br from-gold/10 to-transparent border-b border-white/5">
                <h3 className="font-bold text-white text-base leading-tight">{title}</h3>
            </div>
            <div className="divide-y divide-white/5">
                {items.map((item) => (
                    <div key={item.name} className="flex items-start justify-between gap-3 px-5 py-3 hover:bg-white/5 transition-colors group">
                        <span className="text-sm leading-snug">
                            <span className="text-white/75 group-hover:text-white transition-colors">{item.name}</span>
                            {item.note && <span className="block text-white/60 text-xs mt-0.5">{item.note}</span>}
                        </span>
                        <span className="text-gold font-bold text-sm shrink-0 whitespace-nowrap">{item.price}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function PricingPage() {
    const rows = printRows();
    return (
        <div className="min-h-screen w-full bg-navy-dark pt-36 md:pt-56 pb-10 px-4 md:px-8 relative overflow-hidden">
            <PauseOffscreenAnimations />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["Cennik", "/cennik"]])) }} />
            <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />

            <div className="max-w-6xl mx-auto relative z-10">

                {/* NAGŁÓWEK */}
                <AnimatedSection animateOnMount>
                    <div className="mb-16">
                        <BackHomeButton className="mb-6" />
                        <p className="eyebrow mb-2">tyle płacisz</p>
                        <h1 className="text-3xl md:text-5xl font-bold text-white max-w-3xl leading-tight">
                            Cennik
                        </h1>
                        <p className="mt-4 max-w-3xl text-white/70 leading-relaxed">
                            Wszystkie ceny są cenami ostatecznymi, tyle płacisz. Koszulka z nadrukiem od 99 zł, od 20 sztuk 60 zł.
                            Nadruk na Twojej odzieży od 59 zł. 50 wizytówek laminowanych od {CARD.f50} zł, 100 sztuk z projektem {CARD.d100} zł.
                            Logo od 1 299 zł. Strona jednostronicowa od 2 699 zł, do 5 podstron 3 999 zł. Bez abonamentów.
                            Cennik obowiązuje od {PRICE_LIST_FROM.pl}.
                        </p>
                        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/5 px-4 py-2 text-sm text-white/80">
                            <ShieldCheck size={16} className="text-gold shrink-0" aria-hidden />
                            {VAT_NOTE}
                        </p>
                        <nav aria-label="Działy cennika" className="mt-8 flex flex-wrap gap-2">
                            {ANCHORS.map((a) => (
                                <a key={a.id} href={`#${a.id}`} className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-white/70 hover:border-gold hover:text-gold transition-colors">
                                    {a.label}
                                </a>
                            ))}
                        </nav>
                    </div>
                </AnimatedSection>

                {/* ── ODZIEŻ ─────────────────────────────────────────── */}
                <section id="odziez" className="scroll-mt-28 mb-16">
                    <SectionTitle
                        eyebrow="Odzież z nadrukiem"
                        title="Koszulki, bluzy i nadruk na Twojej odzieży"
                        lead={`Cena za sztukę z nadrukiem w pełnym kolorze. Drugi nadruk, np. logo na piersi i duży wzór na plecach, ${SHOP_LAUNCHED ? `kosztuje ${SECOND_PRINT_GROSZE / 100} zł za sztukę` : "wyceniam przy zamówieniu"}. Podgląd na koszulce dostajesz przed prasowaniem, za darmo. Drukuję na grubszych koszulkach 200 g/m², nie na najtańszych, więc nie tracą kształtu po kilku praniach.`}
                    />
                    <AnimatedSection className="mb-5">
                        <div className="rounded-2xl border border-white/10 bg-navy-dark/80 overflow-x-auto" tabIndex={0} role="region" aria-label="Ceny odzieży z nadrukiem">
                            <table className="w-full text-sm min-w-[480px]">
                                <caption className="sr-only">Ceny odzieży z nadrukiem w zależności od liczby sztuk</caption>
                                <thead>
                                    <tr className="text-left text-white/50 text-xs uppercase tracking-wider border-b border-white/5">
                                        <th scope="col" className="px-5 py-3 font-bold">Odzież z nadrukiem</th>
                                        {APPAREL_TIER_LABELS.map((l) => (
                                            <th key={l} scope="col" className="px-4 py-3 font-bold text-right">{l}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {APPAREL_TIERS.map((t) => (
                                        <tr key={t.name} className="hover:bg-white/5 transition-colors">
                                            <th scope="row" className="px-5 py-3 text-left font-normal">
                                                <span className="text-white font-bold">{t.name}</span>
                                                <span className="block text-white/60 text-xs">{t.spec}</span>
                                            </th>
                                            {t.prices.map((p, i) => (
                                                <td key={i} className={`px-4 py-3 text-right font-bold whitespace-nowrap ${i === 2 ? "text-gold" : "text-white/85"}`}>{formatPln(p)}</td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </AnimatedSection>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                        <AnimatedSection delay={0.05}>
                            <PriceList
                                title="Nadruk na Twojej odzieży (odzież powierzona)"
                                items={[
                                    { name: "Mały nadruk", note: "do A5, np. logo na piersi", price: `${formatPln(OWN_GARMENT.small)}/szt.` },
                                    { name: "Duży nadruk", note: "cały przód albo plecy", price: `${formatPln(OWN_GARMENT.large)}/szt.` },
                                    { name: "Próba i ustawienie prasy pod materiał", note: "bez osobnej opłaty, także przy 1 sztuce", price: "w cenie" },
                                ]}
                            />
                        </AnimatedSection>
                        <AnimatedSection delay={0.1}>
                            <PriceList title="Dodatki" items={APPAREL_EXTRAS.map((e) => ({ name: e.name, price: e.price }))} />
                        </AnimatedSection>
                    </div>

                    {/* Zasady dla odzieży klienta */}
                    <AnimatedSection>
                        <div className="rounded-2xl border border-gold/25 bg-gold/[0.04] p-6 md:p-8">
                            <div className="flex items-center gap-4 mb-5">
                                <DrawnIcon name="apparel" />
                                <h3 className="text-lg md:text-xl font-bold text-white">Zasady przy nadruku na Twojej odzieży</h3>
                            </div>
                            <ul className="space-y-3 mb-5">
                                {OWN_GARMENT_CLAUSE.map((c) => (
                                    <li key={c} className="flex gap-3 text-sm text-white/70 leading-relaxed">
                                        <Check size={16} className="text-gold shrink-0 mt-0.5" aria-hidden />
                                        {c}
                                    </li>
                                ))}
                            </ul>
                            <p className="text-sm text-white/55 border-t border-white/10 pt-4">{OWN_GARMENT_CONFIRM}</p>
                        </div>
                    </AnimatedSection>
                </section>

                {/* ── DRUK ───────────────────────────────────────────── */}
                <section id="druk" className="scroll-mt-28 mb-16">
                    <SectionTitle
                        eyebrow="Druk firmowy"
                        title="Mam gotowy plik czy potrzebuję projektu?"
                        lead={`Wybierz, co masz. Projekt zostaje u Ciebie, więc kolejny dodruk płacisz już jak za sam druk. Wizytówki laminuję dwustronnie: brzegi się nie strzępią, a kolory nie ścierają się w portfelu. Projekt wizytówki to ${CARD.fee} zł z dwiema rundami poprawek.`}
                    />
                    <AnimatedSection className="mb-6">
                        <PrintModeSwitch rows={rows} />
                        <p className="text-white/60 text-xs mt-3">Plakaty A4 od 39 zł/szt., A3 od 49 zł/szt. Większe nakłady wyceniam po jednej wiadomości. Laminaty porównasz na stronie <Link href="/wizytowki-laminowane" className="text-gold underline underline-offset-4">wizytówki laminowane</Link>.</p>
                    </AnimatedSection>
                    {FINISHING_AVAILABLE && (
                        <AnimatedSection className="mb-6">
                            <PriceList title="Dodatki do wizytówek" items={PRINT_EXTRAS.map((e) => ({ name: e.label, price: e.priceLabel }))} />
                        </AnimatedSection>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                        <AnimatedSection delay={0.05} className="h-full">
                            <div className="glass-card h-full p-6">
                                <FileCheck2 size={24} className="text-gold mb-4" aria-hidden />
                                <h3 className="font-bold text-white mb-2">Kiedy przechodzi „gotowy plik”?</h3>
                                <p className="text-white/60 text-sm leading-relaxed">
                                    Gdy masz PDF albo plik wektorowy w wymiarze produktu, ze spadami i bez tekstu przy samej krawędzi. Sprawdzam każdy plik przed drukiem za darmo. Jeśli wymaga tylko drobnej poprawki, mówię ile to kosztuje, zanim cokolwiek zrobię.
                                </p>
                            </div>
                        </AnimatedSection>
                        <AnimatedSection delay={0.1} className="h-full">
                            <div className="glass-card h-full p-6">
                                <QrCode size={24} className="text-gold mb-4" aria-hidden />
                                <h3 className="font-bold text-white mb-2">Jak działa dodruk i kod QR?</h3>
                                <p className="text-white/60 text-sm leading-relaxed">
                                    Po projekcie plik produkcyjny zostaje u Ciebie i u mnie. Przy dodruku płacisz jak za sam druk z gotowego pliku. Na wizytówce mogę dodać kod QR, który prowadzi do Twojej strony albo wizytówki w Google.
                                </p>
                            </div>
                        </AnimatedSection>
                    </div>
                    <AnimatedSection>
                        <Link href="/#pakiety" className="group inline-flex items-center gap-2 text-gold font-bold text-sm">
                            Druk w zestawie wychodzi taniej: zobacz pakiety łączone
                            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden />
                        </Link>
                    </AnimatedSection>
                </section>

                {/* ── PAKIETY ────────────────────────────────────────── */}
                <section id="pakiety" className="scroll-mt-28 mb-6">
                    <SectionTitle eyebrow="Pakiety łączone" title="Zestawy pod konkretną sytuację" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {COMBO_PACKAGES.map((p, i) => (
                            <AnimatedSection key={p.id} delay={0.05 * i} className="h-full">
                                <div className={`pricing-card h-full p-6 flex flex-col ${p.bridge ? "pricing-card-featured" : ""}`}>
                                    <h3 className="text-lg font-bold text-white mb-1">{p.name}</h3>
                                    <p className="text-white/50 text-sm mb-4">{p.forWho}</p>
                                    <ul className="space-y-1.5 mb-5">
                                        {p.items.map((it) => (
                                            <li key={it} className="flex gap-2 text-sm text-white/75">
                                                <Check size={15} className="text-gold shrink-0 mt-0.5" aria-hidden />
                                                {it}
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="mt-auto pt-4 border-t border-white/10">
                                        <p className="text-2xl font-bold text-white">{formatPln(p.price)}</p>
                                        <p className="text-white/60 text-xs mt-1">osobno {formatPln(p.separately)}</p>
                                    </div>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                </section>

                <AnimatedSection className="mb-16">
                    <div className="bg-[#ffeb52] text-[#1c1b17] rounded-2xl p-5 flex items-start gap-4">
                        <Tag size={22} className="shrink-0 mt-0.5" aria-hidden />
                        <div>
                            <p className="font-bold text-base leading-snug">Przy zamówieniu od {NEXT_PRINT_DISCOUNT_FROM_GROSZE / 100} zł każdy kolejny produkt druku jest {NEXT_PRINT_DISCOUNT_PERCENT}% taniej.</p>
                            <p className="font-medium text-sm mt-1 opacity-80">Najdroższy druk jest w pełnej cenie. Rabat nie łączy się z pakietami. Projekty spójne wizualnie, druk w jednej partii, jeden kontakt.</p>
                        </div>
                    </div>
                </AnimatedSection>

                {/* ── GRAFIKA ────────────────────────────────────────── */}
                <section id="grafika" className="scroll-mt-28 mb-16">
                    <SectionTitle
                        eyebrow="Projekty graficzne"
                        title="Sam projekt, bez druku u mnie"
                        lead="Dostajesz plik gotowy do produkcji, który zaniesiesz do dowolnej drukarni. Przy banerach i dużym formacie robię tylko projekt, druk zamawiasz sam."
                    />
                    <AnimatedSection>
                        <PriceList title="Projekty graficzne" items={DESIGN_ROWS} />
                        <p className="text-white/60 text-xs mt-3">Prace spoza listy liczę godzinowo: {HOURLY_RATE} za godzinę. Kwotę podaję przed startem.</p>
                    </AnimatedSection>
                </section>

                {/* ── WWW ────────────────────────────────────────────── */}
                <section id="www" className="scroll-mt-28 mb-16">
                    <SectionTitle eyebrow="Strony internetowe" title="Strona WWW i co dalej po pierwszym roku" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                        {WEBSITES.map((w, i) => (
                            <AnimatedSection key={w.name} delay={0.05 * i} className="h-full">
                                <div className="glass-card h-full p-6">
                                    <h3 className="font-bold text-white mb-1">{w.name}</h3>
                                    <p className="text-gold font-bold text-xl mb-2">{w.price}</p>
                                    <p className="text-white/55 text-sm">{w.note}</p>
                                </div>
                            </AnimatedSection>
                        ))}
                    </div>
                    <AnimatedSection className="mb-6">
                        <PriceList
                            title="Po pierwszym roku, bez abonamentu"
                            items={AFTER_FIRST_YEAR.map((v) => ({ name: v.name, note: v.note, price: v.price }))}
                        />
                    </AnimatedSection>
                    <AnimatedSection>
                        <Link href="/strony-internetowe-rzeszow" className="group inline-flex items-center gap-2 px-7 py-3 rounded-full border border-gold/40 text-white font-bold hover:border-gold hover:bg-gold/10 hover:text-gold transition-all">
                            Szczegóły stron WWW
                            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden />
                        </Link>
                    </AnimatedSection>
                </section>

                {/* CTA */}
                <AnimatedSection>
                    <div className="flex flex-col items-center text-center gap-5 py-6">
                        <p className="text-white/60 max-w-2xl text-sm md:text-base">
                            Nie widzisz swojej rzeczy w cenniku? Napisz, co potrzebujesz i na kiedy. Odpowiadam z konkretną kwotą.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <a href={whatsappLink("order")} target="_blank" rel="noopener noreferrer" className="btn-gold px-9 py-4 rounded-full font-bold inline-flex items-center gap-2 shadow-[0_0_25px_rgba(255,235,82,0.3)]">
                                Zapytaj o odzież lub druk
                            </a>
                            <a href={whatsappLink("design")} target="_blank" rel="noopener noreferrer" className="px-9 py-4 rounded-full font-bold border border-gold/40 text-white hover:border-gold hover:text-gold transition-colors">
                                Zapytaj o projekt lub stronę
                            </a>
                        </div>
                    </div>
                </AnimatedSection>
            </div>

            <DeliveryPayment className="px-2 md:px-4 pb-12 relative z-10" />
            <PageFaq items={PRICING_FAQ} title="Najczęstsze pytania o zamówienie" />

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPageSchema(PRICING_FAQ)) }}
            />
        </div>
    );
}

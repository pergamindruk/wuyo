import Link from "next/link";
import { ArrowRight, MessageCircle, Phone, Star } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { HeroAmbientOrbs, HeroClientEffects } from "@/components/HeroClientEffects";
import { HeroProducts } from "@/components/HeroProducts";
import { HeroWebThreads } from "@/components/HeroWebThreads";
import { staticGoogleReviews } from "@/data/google-reviews-static";
import { whatsappLink } from "@/lib/whatsapp";
import type { Locale } from "@/lib/i18n";

interface Props {
    /** Trzy linie nagłówka: złota, biała, przygaszona. */
    lines: [string, string, string];
    tiles: { name: string; price: string; href: string }[];
    cta: { href: string; label: string };
    /** Akapit pod nagłówkiem. Bez niego zostaje opis odzieży i druku (sklep). */
    subtitle?: string;
    /** Drugi przycisk. Bez niego prowadzi na WhatsApp. */
    secondary?: { href: string; label: string };
    /** Sklep: bez pełnej wysokości ekranu, żeby produkty były bliżej. */
    shop?: boolean;
    locale?: Locale;
}

const T: Record<Locale, { prices: string; whatsapp: string; google: string; message?: string }> = {
    pl: { prices: "Ceny startowe", whatsapp: "Napisz na WhatsApp", google: "w Google" },
    en: { prices: "Starting prices", whatsapp: "Message on WhatsApp", google: "on Google", message: "Hi! I'm writing from wuyo.pl. I need: " },
};

/** Hero strony głównej. Ten sam widok otwiera sklep, różni się tylko nagłówkiem, kafelkami i przyciskiem. */
export function HomeHero({ lines, tiles, cta, subtitle, secondary, shop = false, locale = "pl" }: Props) {
    const t = T[locale];
    const rating = staticGoogleReviews.rating.toFixed(1);
    return (
    <section className={`relative overflow-hidden ${shop ? "-mt-[var(--shop-top)]" : "md:min-h-[90vh] lg:min-h-screen"}`}>
        {/* Oliwkowa poświata u góry (Figma) */}
        <div
            className="absolute inset-x-0 top-0 pointer-events-none z-0"
            style={{
                height: "65%",
                background: "radial-gradient(ellipse 85% 70% at 50% 0%, rgba(95, 115, 5, 0.72) 0%, transparent 70%)",
            }}
            aria-hidden
        />
        <HeroClientEffects />
        <HeroAmbientOrbs />
        <HeroWebThreads />
        {/* Przyciemnienie pod tekstem: na telefonie nitki i poświata wchodzą pod nagłówek */}
        <div className="absolute inset-0 z-[1] pointer-events-none bg-gradient-to-r from-navy/80 via-navy/40 to-transparent lg:hidden" aria-hidden />

        <div className={`relative z-10 max-w-[1400px] mx-auto px-6 md:px-12 grid grid-cols-1 xl:grid-cols-[1.1fr_1fr] gap-8 xl:gap-12 items-center justify-items-center xl:justify-items-stretch ${shop ? "pt-[calc(var(--shop-top)+2rem)] pb-14 xl:pb-20" : "md:min-h-[90vh] lg:min-h-screen pt-32 md:pt-44 lg:pt-48 pb-24 md:pb-20"}`}>

            {/* Tekst + CTA: na telefonie do lewej, na tablecie na środku, od xl obok bluzy */}
            <AnimatedSection className="text-left md:text-center xl:text-left min-w-0 w-full max-w-5xl" animateOnMount={true} hero={true}>
                <h1 className="mb-6 text-[2.15rem] leading-[1.1] sm:text-5xl lg:text-[3.2rem] xl:text-[2.55rem] min-[1440px]:text-[2.8rem] 2xl:text-[3rem] lg:whitespace-nowrap font-bold text-white tracking-tight">
                    <span className="hero-word block gold-flow">{lines[0]}</span>{" "}
                    <span className="hero-word block" style={{ animationDelay: "0.06s" }}>{lines[1]}</span>{" "}
                    <span className="hero-word block text-white/85" style={{ animationDelay: "0.12s" }}>{lines[2]}</span>
                </h1>
                <p className="hero-word text-white/75 text-base md:text-lg leading-relaxed max-w-xl md:mx-auto xl:mx-0 mb-7" style={{ animationDelay: "0.16s" }}>
                    {subtitle ?? "Koszulki 200 g/m² i bluzy 320 g/m² z Twoim nadrukiem. Wizytówki z laminatem błysk, mat albo soft-touch, do tego ulotki, vouchery i naklejki w stylu Twojej firmy."}
                </p>
                {/* Ceny startowe z @/data/offer, jak w cenniku. Kafelki 2×2 na telefonie, 4 w rzędzie na komputerze. */}
                <ul className="hero-word grid grid-cols-2 md:grid-cols-4 gap-2.5 max-w-3xl md:mx-auto xl:mx-0 xl:max-w-2xl mb-7 md:text-left" style={{ animationDelay: "0.2s" }} aria-label={t.prices}>
                    {tiles.map((c) => (
                        <li key={c.href}>
                            <Link href={c.href} className="flex h-full min-h-[64px] flex-col justify-center rounded-2xl border border-gold/25 bg-gold/[0.07] px-4 py-2.5 transition-colors hover:border-gold hover:bg-gold/10">
                                <span className="text-xs text-white/65">{c.name}</span>
                                <span className="text-base font-bold text-gold whitespace-nowrap">{c.price}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
                <div className="hero-word grid grid-cols-1 sm:grid-cols-[auto_auto] sm:justify-start md:justify-center xl:justify-start gap-3 mb-5" style={{ animationDelay: "0.24s" }}>
                    <Link href={cta.href} className="btn-gold whitespace-nowrap px-8 py-4 inline-flex items-center justify-center gap-2 group shadow-[0_0_20px_rgba(255,235,82,0.4)] hover:shadow-[0_0_40px_rgba(255,235,82,0.6)]">
                        <span className="font-bold text-lg text-navy">{cta.label}</span>
                        <ArrowRight size={20} className="text-navy transition-transform group-hover:translate-x-1" aria-hidden />
                    </Link>
                    {secondary ? (
                        <Link href={secondary.href} className="whitespace-nowrap px-8 py-4 rounded-full inline-flex items-center justify-center gap-2 border border-gold/40 font-bold text-lg text-white hover:border-gold hover:text-gold transition-colors">
                            {secondary.label}
                        </Link>
                    ) : (
                        <a href={whatsappLink("order", t.message)} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap px-8 py-4 rounded-full inline-flex items-center justify-center gap-2 border border-gold/40 font-bold text-lg text-white hover:border-gold hover:text-gold transition-colors">
                            <MessageCircle size={20} className="text-gold" aria-hidden /> {t.whatsapp}
                        </a>
                    )}
                </div>
                <div className="hero-word flex flex-wrap items-center md:justify-center xl:justify-start gap-x-6 gap-y-1 text-sm" style={{ animationDelay: "0.28s" }}>
                    <a href="tel:+48725182053" className="inline-flex min-h-[44px] items-center gap-2 font-bold text-white hover:text-gold">
                        <Phone size={16} className="text-gold" aria-hidden /> 725 182 053
                    </a>
                    <a href={staticGoogleReviews.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1.5 text-white/80 underline underline-offset-4 hover:text-gold">
                        <Star size={15} className="text-gold fill-gold" aria-hidden />
                        {locale === "pl" ? rating.replace(".", ",") : rating} {t.google}
                    </a>
                </div>
            </AnimatedSection>

            {/* PRAWA: zdjęcie odzieży i druku ze światłem z lewej góry (tylko od xl) */}
            <div className="hidden xl:flex min-w-0 w-full items-center justify-start">
                <HeroProducts />
            </div>
        </div>

    </section>
    );
}

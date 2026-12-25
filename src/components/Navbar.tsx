"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu, X, House, ChevronDown } from "lucide-react";
import { useState, useEffect, useRef, useId } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useMountTransition } from "@/lib/useMountTransition";
import { counterpartPath, localeFromPath, route, type Locale } from "@/lib/i18n";
import { ServiceIcon, type ServiceIconName } from "@/components/offer/ServiceIcon";
import { useCart } from "@/lib/cart-store";
import { CartNavButton } from "@/components/print/CartNavButton";
import { SHOP_HOME, SHOP_LAUNCHED } from "@/lib/shop/config";

const SCROLL_DELAY_SAME_PAGE = 300; // czas na aktualizację DOM przed scrollem
const SCROLL_DELAY_CROSS_PAGE = 600; // czas na załadowanie nowej strony przed scrollem

// Usługi w menu — te same i w tej samej kolejności co w sekcji „Oferta” na stronie
// głównej (OfferTabs). Usługi bez własnej podstrony otwierają tę sekcję z wybraną
// zakładką (adres /#oferta-<ikona>, obsługa w OfferTabs).
type Usluga = { href: string; label: string; icon: ServiceIconName; sekcja?: boolean };
const USLUGI: Record<Locale, Usluga[]> = {
    pl: [
        { href: route("logo", "pl"), label: "Logo", icon: "logo" },
        { href: route("websites", "pl"), label: "Strona internetowa", icon: "www" },
        { href: route("print", "pl"), label: "Druk", icon: "print" },
        { href: route("apparel", "pl"), label: "Odzież z nadrukiem", icon: "apparel" },
        { href: "/#oferta-social", label: "Posty i grafiki", icon: "social", sekcja: true },
        { href: "/#oferta-design", label: "Etykiety i banery", icon: "design", sekcja: true },
    ],
    en: [
        { href: route("logo", "en"), label: "Logo", icon: "logo" },
        { href: route("websites", "en"), label: "Website", icon: "www" },
        { href: route("print", "en"), label: "Print", icon: "print" },
        { href: route("apparel", "en"), label: "Printed apparel", icon: "apparel" },
        { href: "/en#oferta-social", label: "Social posts", icon: "social", sekcja: true },
        { href: "/en#oferta-design", label: "Labels and banners", icon: "design", sekcja: true },
    ],
};

// Polski pasek według priorytetu oferty (odzież i druk na przodzie).
// Kontakt to osobny przycisk po prawej, „O mnie” jest w menu na telefonie i w stopce.
type PozycjaPl = { label: string; href: string; icon?: ServiceIconName; sekcja?: string };
const MENU_PL: PozycjaPl[] = [
    { label: "Odzież", href: "/odziez", icon: "apparel" },
    { label: "Druk", href: "/druk", icon: "print" },
    { label: "Logo", href: "/logo", icon: "design" },
    { label: "Strony WWW", href: "/strony-www", icon: "www" },
    { label: "Realizacje", href: "/realizacje" },
    // Cennik na górze od 20.12.2026: audyt pokazał, że /cennik był nie do znalezienia.
    { label: "Cennik", href: "/cennik" },
    { label: "Blog", href: "/blog" },
];
const MENU_PL_MOBILE_EXTRA: PozycjaPl[] = [
    { label: "O mnie", href: "/o-mnie" },
];
// Sklep zawsze na końcu, także w menu na telefonie.
const MENU_PL_SKLEP: PozycjaPl[] = SHOP_LAUNCHED ? [{ label: "Sklep", href: SHOP_HOME }] : [];

/** Na stronie głównej przełącza zakładkę w sekcji „Oferta” bez przeładowania. */
function wybierzWOfercie(e: React.MouseEvent<HTMLAnchorElement>, u: Usluga, pathname: string, locale: Locale) {
    if (!u.sekcja || pathname !== route("home", locale)) return;
    e.preventDefault();
    window.history.replaceState(null, "", `#oferta-${u.icon}`);
    window.dispatchEvent(new CustomEvent("oferta:wybierz", { detail: u.icon }));
}

const TEKSTY = {
    pl: {
        oferta: "Oferta", realizacje: "Realizacje", blog: "Blog", oMnie: "O mnie", kontakt: "Kontakt",
        napisz: "Kontakt / Wyceń", glowna: "Strona główna", logoLabel: "WUYO Dobra Grafa, strona główna",
        nawigacja: "Nawigacja główna", menuMobilne: "Menu mobilne", otworz: "Otwórz menu", zamknij: "Zamknij menu",
        jezyk: "English version",
    },
    en: {
        oferta: "Services", realizacje: "Portfolio", blog: "Blog", oMnie: "About", kontakt: "Contact",
        napisz: "Get in touch", glowna: "Home", logoLabel: "WUYO Dobra Grafa, home page",
        nawigacja: "Main navigation", menuMobilne: "Mobile menu", otworz: "Open menu", zamknij: "Close menu",
        jezyk: "Wersja polska",
    },
} as const;

// Flagi jako SVG, nie emoji: Windows zamiast emoji flag pokazuje same litery „PL” / „GB”.
function FlagPL() {
    return (
        <svg viewBox="0 0 16 10" width="22" height="14" preserveAspectRatio="none" aria-hidden="true" className="rounded-[3px] shrink-0 ring-1 ring-white/40 shadow-sm">
            <rect width="16" height="5" fill="#ffffff" />
            <rect y="5" width="16" height="5" fill="#dc143c" />
        </svg>
    );
}

function FlagGB() {
    // Przełącznik bywa na stronie dwa razy (pasek i menu mobilne) — id musi być unikalne.
    const clipId = useId();
    return (
        <svg viewBox="0 0 60 30" width="22" height="14" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="rounded-[3px] shrink-0 ring-1 ring-white/40 shadow-sm">
            <clipPath id={clipId}><rect width="60" height="30" /></clipPath>
            <g clipPath={`url(#${clipId})`}>
                <rect width="60" height="30" fill="#012169" />
                <path d="M0,0 L60,30 M60,0 L0,30" stroke="#ffffff" strokeWidth="6" />
                <path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2" />
                <path d="M30,0 V30 M0,15 H60" stroke="#ffffff" strokeWidth="10" />
                <path d="M30,0 V30 M0,15 H60" stroke="#C8102E" strokeWidth="6" />
            </g>
        </svg>
    );
}

// Po najechaniu wyróżniona jest flaga języka, na który przełącza link.
const FLAGA_HOVER =
    "inline-flex transition-[transform,filter] duration-200 ease-out group-hover:scale-125 group-hover:-rotate-3 group-hover:drop-shadow-[0_0_6px_rgba(255,214,10,0.7)] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-hover:rotate-0";

/**
 * Przełącznik PL / EN. Strony stałe mają pary w lib/i18n.ts. Wpis bloga ma inny adres
 * w każdym języku, więc odpowiednik czytamy z <link rel="alternate" hreflang> w <head>
 * w chwili kliknięcia (po nawigacji metadane są już nowe). Brak tłumaczenia = strona
 * główna drugiego języka.
 */
function LanguageSwitch({ locale, onNavigate, className = "" }: { locale: Locale; onNavigate?: () => void; className?: string }) {
    const pathname = usePathname() ?? "/";
    const router = useRouter();
    const target: Locale = locale === "pl" ? "en" : "pl";
    const pair = counterpartPath(pathname, target);

    const naKlikniecie = (e: React.MouseEvent<HTMLAnchorElement>) => {
        onNavigate?.();
        if (pair) return; // zwykły Link wystarczy
        const hreflang = target === "pl" ? "pl-PL" : "en";
        const alt = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${hreflang}"]`);
        if (alt?.href) {
            e.preventDefault();
            router.push(new URL(alt.href).pathname);
        }
    };

    return (
        <Link
            href={pair ?? route("home", target)}
            hrefLang={target}
            onClick={naKlikniecie}
            aria-label={TEKSTY[locale].jezyk}
            className={`group inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-xs font-bold tracking-wider text-white/60 transition-colors hover:border-gold/50 hover:text-white ${className}`}
        >
            <span className={`inline-flex items-center gap-1.5 transition-colors ${locale === "pl" ? "text-gold" : "group-hover:text-white"}`}>
                <span className={locale === "pl" ? "inline-flex" : FLAGA_HOVER}><FlagPL /></span> PL
            </span>
            <span aria-hidden="true" className="text-white/60">/</span>
            <span className={`inline-flex items-center gap-1.5 transition-colors ${locale === "en" ? "text-gold" : "group-hover:text-white"}`}>
                <span className={locale === "en" ? "inline-flex" : FLAGA_HOVER}><FlagGB /></span> EN
            </span>
        </Link>
    );
}

/** Rozwijana „Oferta" w pasku na desktopie. Na telefonie usługi idą płaską listą. */
function OfertaMenu({ locale }: { locale: Locale }) {
    const [otwarte, setOtwarte] = useState(false);
    const { wDrzewie: listaWDrzewie, aktywny: listaAktywna } = useMountTransition(otwarte, 180);
    const obszarRef = useRef<HTMLDivElement>(null);
    const pathname = usePathname();

    // Wejście na podstronę zamyka listę — inaczej zostaje rozwinięta po kliknięciu.
    useEffect(() => {
        setOtwarte(false);
    }, [pathname]);

    useEffect(() => {
        if (!otwarte) return;

        const naKlawiszu = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOtwarte(false);
        };
        // mousedown, nie click — inaczej kliknięcie w link zamykałoby listę
        // dopiero po nawigacji.
        const naKlikniecieObok = (e: MouseEvent) => {
            if (!obszarRef.current?.contains(e.target as Node)) setOtwarte(false);
        };

        document.addEventListener("keydown", naKlawiszu);
        document.addEventListener("mousedown", naKlikniecieObok);
        return () => {
            document.removeEventListener("keydown", naKlawiszu);
            document.removeEventListener("mousedown", naKlikniecieObok);
        };
    }, [otwarte]);

    const uslugi = USLUGI[locale];
    const naUsludze = uslugi.some((u) => pathname === u.href);

    return (
        <div
            ref={obszarRef}
            className="relative"
            onMouseEnter={() => setOtwarte(true)}
            onMouseLeave={() => setOtwarte(false)}
        >
            <button
                type="button"
                aria-expanded={otwarte}
                aria-haspopup="true"
                onClick={() => setOtwarte((v) => !v)}
                className={`relative group flex items-center gap-1 cursor-pointer transition-colors hover:text-white whitespace-nowrap ${naUsludze ? "text-white" : ""}`}
            >
                {TEKSTY[locale].oferta}
                <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className={`transition-transform duration-200 ${otwarte ? "rotate-180" : ""}`}
                />
                <span
                    className={`absolute -bottom-1 left-0 h-0.5 bg-gold transition-all duration-300 ${naUsludze ? "w-full" : "w-0 group-hover:w-full"}`}
                />
            </button>

            {listaWDrzewie && (
                <div
                    data-widoczny={listaAktywna ? "tak" : undefined}
                    // pt-4 to mostek dla kursora między przyciskiem a listą —
                    // bez niego lista zamykałaby się w drodze do niej.
                    // Przesunięcie o -50% siedzi w .menu-rozwijane razem z animacją,
                    // bo jedna właściwość `transform` nie pomieści dwóch źródeł.
                    className="menu-rozwijane absolute left-1/2 top-full pt-4"
                >
                    <ul className="min-w-[15rem] rounded-2xl border border-white/10 bg-navy-dark p-2 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)]">
                        {uslugi.map((u) => (
                            <li key={u.href}>
                                <Link
                                    href={u.href}
                                    onClick={(e) => {
                                        setOtwarte(false);
                                        wybierzWOfercie(e, u, pathname, locale);
                                    }}
                                    className={`menu-usluga flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors hover:bg-white/5 hover:text-white ${pathname === u.href ? "text-gold" : "text-white/70"}`}
                                >
                                    <span className="menu-usluga-ikona" aria-hidden>
                                        <ServiceIcon name={u.icon} />
                                    </span>
                                    {u.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

export function Navbar() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { wDrzewie: menuWDrzewie, aktywny: menuAktywne } = useMountTransition(isMobileMenuOpen, 200);
    const [scrolled, setScrolled] = useState(false);
    const router = useRouter();
    const pathname = usePathname();
    const locale = localeFromPath(pathname);
    const t = TEKSTY[locale];
    const home = route("home", locale);
    const wSklepie = pathname.startsWith(SHOP_HOME);
    const maKoszyk = useCart().length > 0;

    // Przejście PL ↔ EN bez przeładowania nie odpala ponownie skryptu z layoutu /en,
    // więc lang na <html> ustawiamy też tutaj (Navbar jest na każdej stronie publicznej).
    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 30);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Zamknij menu i zescrolluj do sekcji na tej samej stronie
    // lub przejdź na stronę główną, a po załadowaniu zescrolluj
    const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
        e.preventDefault();
        setIsMobileMenuOpen(false);

        const scrollToSection = () => {
            const el = document.getElementById(sectionId);
            if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        };

        if (pathname === home) {
            // Jesteśmy już na stronie głównej – zaktualizuj hash i scrolluj
            window.history.pushState(null, "", `${home}#${sectionId}`);
            setTimeout(scrollToSection, SCROLL_DELAY_SAME_PAGE);
        } else {
            // Inny URL – zaktualizuj URL i nawiguj
            router.push(`${home}#${sectionId}`, { scroll: false });
            setTimeout(scrollToSection, SCROLL_DELAY_CROSS_PAGE);
        }
    };

    const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        e.preventDefault();
        setIsMobileMenuOpen(false);
        if (pathname === home) {
            window.history.pushState(null, "", home);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
            router.push(home, { scroll: false });
            setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), SCROLL_DELAY_SAME_PAGE);
        }
    };

    const hamburgerRef = useRef<HTMLButtonElement>(null);

    // Znacznik na <html> dla elementów stałych spoza Navbara: dymek czatu
    // i „na górę" leżały na dole otwartego menu i zasłaniały przełącznik PL/EN.
    // Chowa je reguła w globals.css.
    useEffect(() => {
        if (!isMobileMenuOpen) return;
        const root = document.documentElement;
        root.dataset.menuMobilne = "otwarte";
        return () => {
            delete root.dataset.menuMobilne;
        };
    }, [isMobileMenuOpen]);

    useEffect(() => {
        if (!isMobileMenuOpen) return;
        const menu = document.getElementById("mobile-menu");
        const focusable = menu?.querySelectorAll<HTMLElement>(
            'a, button, [tabindex]:not([tabindex="-1"])'
        );
        focusable?.[0]?.focus();

        const handleTrap = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setIsMobileMenuOpen(false);
                hamburgerRef.current?.focus();
                return;
            }
            if (e.key !== "Tab" || !focusable?.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault(); last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault(); first.focus();
            }
        };
        document.addEventListener("keydown", handleTrap);
        return () => document.removeEventListener("keydown", handleTrap);
    }, [isMobileMenuOpen]);

    const closeMenu = () => setIsMobileMenuOpen(false);
    const toggleMenu = () => setIsMobileMenuOpen((prev) => !prev);

    return (
        <>
            <header className="fixed top-0 left-0 right-0 z-50 h-20 md:h-24 px-6 md:px-12 lg:px-10 xl:px-16 min-[1400px]:px-24 bg-navy/80 backdrop-blur-2xl border-b border-white/5 flex items-center justify-between">

                {/* Lewa strona - Wielkie Logo (wystające za Header) */}
                <div className="flex-1 md:flex-none md:w-44 lg:flex-1 lg:w-auto flex items-center justify-start">
                    {/* Zwykły <a> z animacją w CSS, nie motion.a. Framer Motion startował
                        logo z opacity:0, a to jest element LCP strony — nic się nie pokazywało,
                        dopóki nie ruszył JavaScript. Ten sam zabieg co przy hero. */}
                    <a
                        href={home}
                        onClick={handleHomeClick}
                        aria-label={t.logoLabel}
                        className={`logo-in absolute left-6 md:left-12 lg:left-10 xl:left-16 min-[1400px]:left-24 z-50 block cursor-pointer transition-[top,height,width] duration-300 ease-out origin-top-left ${scrolled
                            ? "top-3 md:top-4 h-14 w-14 md:h-14 md:w-14"
                            : "top-4 md:top-6 h-16 w-32 max-[374px]:w-28 md:h-32 md:w-44 lg:h-24 lg:w-48 xl:h-36 xl:w-72 min-[1400px]:h-40 min-[1400px]:w-[22rem]"
                            }`}
                    >
                        {scrolled ? (
                            <Image
                                src="/favicon-wuyo.png"
                                alt="WUYO Dobra Grafa logo"
                                fill
                                sizes="56px"
                                className="object-contain"
                            />
                        ) : (
                            <Image
                                src="/logo_wuya2.webp"
                                alt="WUYO Dobra Grafa logo"
                                fill
                                sizes="(max-width: 768px) 128px, (max-width: 1024px) 256px, 384px"
                                className="object-contain object-left"
                                priority
                            />
                        )}
                    </a>
                </div>

                {/* Środek - nawigacja od 1024 px. Na tablecie sześć pozycji, język i przycisk
                    nie mieszczą się obok logo, więc tam działa menu pod przyciskiem. */}
                <div className="hidden lg:flex flex-1 items-center justify-center pr-5 min-[1400px]:pr-0">
                    <nav aria-label={t.nawigacja} className="flex items-center gap-3 xl:gap-6 min-[1700px]:gap-8 text-sm font-medium text-white/70">
                        <a
                            href={home}
                            onClick={handleHomeClick}
                            aria-label={t.glowna}
                            className={`hidden ${locale === "pl" ? "min-[1700px]:block" : "xl:block"} text-white/50 hover:text-gold transition-colors duration-200`}
                        >
                            <House size={18} aria-hidden="true" />
                        </a>
                        {locale === "pl" ? (
                            [...MENU_PL, ...MENU_PL_SKLEP].map((m) => {
                                const aktywny = pathname === m.href || (m.href === SHOP_HOME && wSklepie);
                                // Przy 1024–1279 px siedem pozycji nachodzi na logo, więc Blog zostaje wtedy w stopce.
                                const klasy = `${m.href === "/blog" ? "hidden xl:block " : ""}relative group transition-colors hover:text-white whitespace-nowrap ${aktywny ? "text-white" : ""}`;
                                const kreska = <span className={`absolute -bottom-1 left-0 h-0.5 bg-gold transition-all duration-300 ${aktywny ? "w-full" : "w-0 group-hover:w-full"}`} />;
                                return m.sekcja ? (
                                    <a key={m.href} href={m.href} onClick={(e) => handleAnchorClick(e, m.sekcja!)} className={klasy}>
                                        {m.label}
                                        {kreska}
                                    </a>
                                ) : (
                                    <Link key={m.href} href={m.href} className={klasy}>
                                        {m.label}
                                        {kreska}
                                    </Link>
                                );
                            })
                        ) : (
                            <>
                                <OfertaMenu locale={locale} />
                                <Link href={route("portfolio", locale)} className="relative group transition-colors hover:text-white whitespace-nowrap">
                                    {t.realizacje}
                                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gold transition-all duration-300 group-hover:w-full"></span>
                                </Link>
                                <Link href={route("blog", locale)} className="relative group transition-colors hover:text-white whitespace-nowrap">
                                    {t.blog}
                                    <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gold transition-all duration-300 group-hover:w-full"></span>
                                </Link>
                            </>
                        )}
                    </nav>
                </div>

                {/* Prawa strona - Przycisk / Mobile Menu */}
                <div className="flex-1 md:flex-none lg:flex-1 flex justify-end items-center gap-3 md:gap-4">
                    {/* Koszyk druku działa tylko po polsku (/druk). */}
                    {locale === "pl" && <CartNavButton />}
                    {/* Koszyk i język razem nie mieszczą się obok logo na telefonie, więc przy widocznym koszyku język zostaje w menu. */}
                    <LanguageSwitch locale={locale} className={wSklepie || (locale === "pl" && maKoszyk) ? "max-sm:hidden" : ""} />
                    <a
                        href={`${home}#kontakt`}
                        onClick={(e) => handleAnchorClick(e, "kontakt")}
                        className="hidden md:inline-flex whitespace-nowrap btn-gold px-5 lg:px-4 xl:px-6 py-2.5 rounded-full font-bold text-sm shadow-[0_0_15px_rgba(255,235,82,0.15)] hover:shadow-[0_0_25px_rgba(255,235,82,0.3)]"
                    >
                        {t.napisz}
                    </a>

                    <button
                        ref={hamburgerRef}
                        className="lg:hidden text-white p-2 hover:text-gold transition-colors"
                        onClick={toggleMenu}
                        aria-label={isMobileMenuOpen ? t.zamknij : t.otworz}
                        aria-expanded={isMobileMenuOpen}
                        aria-controls="mobile-menu"
                    >
                        {isMobileMenuOpen ? <X size={28} aria-hidden="true" /> : <Menu size={28} aria-hidden="true" />}
                    </button>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            {menuWDrzewie && (
                <div
                    id="mobile-menu"
                    role="dialog"
                    aria-modal="true"
                    aria-label={t.menuMobilne}
                    data-widoczny={menuAktywne ? "tak" : undefined}
                    className="menu-mobilne fixed inset-0 z-[45] overflow-y-auto overscroll-contain bg-navy backdrop-blur-3xl pt-32 px-6 pb-[max(2rem,env(safe-area-inset-bottom))] flex flex-col lg:hidden border-b border-white/10"
                >
                    {/* z-[45]: nad paskiem kontaktu (z-40), pod nagłówkiem (z-50). Wcześniej
                        pasek leżał na dole menu i zasłaniał Blog, a na niskim ekranie
                        nie dało się przewinąć do końca listy. */}
                    <nav aria-label={t.menuMobilne} className="flex flex-col gap-6 text-xl font-medium text-white/90">
                        <a href={home} onClick={handleHomeClick} className="hover:text-gold transition-colors border-b border-white/5 pb-4 flex items-center gap-3">
                            <House size={20} aria-hidden="true" />
                            {t.glowna}
                        </a>
                        {locale === "pl" ? (
                            [...MENU_PL, ...MENU_PL_MOBILE_EXTRA, ...MENU_PL_SKLEP].map((m) =>
                                m.sekcja ? (
                                    <a key={m.href} href={m.href} onClick={(e) => handleAnchorClick(e, m.sekcja!)} className="menu-usluga hover:text-gold transition-colors border-b border-white/5 pb-4 flex items-center gap-3">
                                        {m.icon && <span className="menu-usluga-ikona" aria-hidden><ServiceIcon name={m.icon} /></span>}
                                        {m.label}
                                    </a>
                                ) : (
                                    <Link key={m.href} href={m.href} onClick={closeMenu} className="menu-usluga hover:text-gold transition-colors border-b border-white/5 pb-4 flex items-center gap-3">
                                        {m.icon && <span className="menu-usluga-ikona" aria-hidden><ServiceIcon name={m.icon} /></span>}
                                        {m.label}
                                    </Link>
                                ),
                            )
                        ) : (<>
                        {/* Na telefonie usługi idą płaską listą pod nagłówkiem —
                            rozwijane menu w szufladzie to jedno kliknięcie za dużo. */}
                        <p className="text-xs font-bold uppercase tracking-widest text-white/50 -mb-2">{t.oferta}</p>
                        {USLUGI[locale].map((u) => (
                            <Link
                                key={u.href}
                                href={u.href}
                                onClick={(e) => {
                                    closeMenu();
                                    wybierzWOfercie(e, u, pathname, locale);
                                }}
                                className="hover:text-gold transition-colors border-b border-white/5 pb-4 pl-4"
                            >
                                {u.label}
                            </Link>
                        ))}
                        <Link href={route("portfolio", locale)} onClick={closeMenu} className="hover:text-gold transition-colors border-b border-white/5 pb-4">{t.realizacje}</Link>
                        <Link href={route("blog", locale)} onClick={closeMenu} className="hover:text-gold transition-colors border-b border-white/5 pb-4">{t.blog}</Link>
                        <Link href={route("about", locale)} onClick={closeMenu} className="hover:text-gold transition-colors border-b border-white/5 pb-4">{t.oMnie}</Link>
                        </>)}
                        <a href={`${home}#kontakt`} onClick={(e) => handleAnchorClick(e, "kontakt")} className="hover:text-gold transition-colors border-b border-white/5 pb-4">{t.kontakt}</a>
                    </nav>
                    <div className="mt-10 mx-auto flex items-center gap-4">
                        <a
                            href={`${home}#kontakt`}
                            onClick={(e) => handleAnchorClick(e, "kontakt")}
                            className="btn-gold px-8 py-3 text-sm rounded-full"
                        >
                            {t.napisz}
                        </a>
                        {/* min-h-11: 44 px pod palec — wcześniej 30 px. */}
                        <LanguageSwitch locale={locale} onNavigate={closeMenu} className="min-h-11" />
                    </div>
                    {/* Kontakt wprost w menu: klienci szukali maila, a był tylko w stopce. */}
                    {/* py-2.5 zamiast odstępu: ten sam wygląd, a link ma 44 px wysokości pod palec. */}
                    <div className="mt-6 flex flex-col items-center text-sm">
                        <a href="mailto:kontakt@wuyo.pl" className="py-2.5 text-gold font-bold text-base hover:text-white transition-colors">kontakt@wuyo.pl</a>
                        <a href="tel:+48725182053" className="py-3 text-white/70 hover:text-white transition-colors">+48 725 182 053</a>
                        <a href="https://wa.me/48725182053" target="_blank" rel="noopener noreferrer" className="py-3 text-white/70 hover:text-white transition-colors">WhatsApp</a>
                    </div>
                </div>
            )}
        </>
    );
}

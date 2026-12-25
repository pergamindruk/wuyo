import Link from "next/link";
import Image from "next/image";
import { Instagram, Facebook, MessageCircle, Mail } from "lucide-react";
import { TrackedLink } from "@/components/TrackedLink";
import { ConsentSettingsLink } from "@/components/ConsentSettingsLink";
import { route, type Locale, type RouteKey } from "@/lib/i18n";
import { COMPANY } from "@/lib/company";
import { SALES_TERMS_PATH, SHOP_HOME, SHOP_LAUNCHED, TERMS_PATH } from "@/lib/shop/config";

const T = {
    pl: {
        opis: "Odzież z nadrukiem, druk firmowy i projekty graficzne z Rzeszowa. Odbiór w Rzeszowie po umówieniu albo wysyłka w całej Polsce.",
        szybkie: "Szybkie linki", glowna: "Główna", logo: "Projektowanie logo", www: "Strony internetowe",
        druk: "Druk & papeteria", odziez: "Odzież & personalizacja", oMnie: "O mnie", realizacje: "Realizacje", cennik: "Cennik",
        lokalnie: "Rzeszów i okolice", grafikRz: "Grafik Rzeszów", wwwRz: "Strony internetowe Rzeszów", drukRz: "Druk wizytówek Rzeszów",
        znajdziesz: "Znajdziesz mnie", pogadajmy: "Pogadajmy", prywatnosc: "Polityka prywatności",
    },
    en: {
        opis: "Graphic design studio in Rzeszów, Poland. Logos, websites and print for businesses across Poland. I turn good ideas into brands that make money.",
        szybkie: "Quick links", glowna: "Home", logo: "Logo design", www: "Websites",
        druk: "Print & stationery", odziez: "Apparel printing", oMnie: "About", realizacje: "Portfolio", cennik: "Pricing",
        lokalnie: "Rzeszów area", grafikRz: "Graphic designer Rzeszów", wwwRz: "Web design Rzeszów", drukRz: "Printing Rzeszów",
        znajdziesz: "Find me", pogadajmy: "Let's talk", prywatnosc: "Privacy policy",
    },
} as const;

export function Footer({ locale = "pl" }: { locale?: Locale }) {
    const t = T[locale];
    const r = (key: RouteKey) => route(key, locale);
    // Krótka stopka (22.12.2026): linki w poziomych rzędach zamiast długiej kolumny.
    const oferta: [string, string][] = [
        ...(SHOP_LAUNCHED && locale === "pl" ? ([[SHOP_HOME, "Sklep"], [TERMS_PATH, "Regulamin sklepu"]] as [string, string][]) : []),
        [r("apparel"), t.odziez], [r("print"), t.druk], [r("logo"), t.logo], [r("websites"), t.www],
        [r("pricing"), t.cennik], [r("portfolio"), t.realizacje], [r("blog"), "Blog"], [r("about"), t.oMnie],
        ...(locale === "pl" ? ([["/wizytowki-laminowane", "Wizytówki laminowane"], ["/kontakt", "Kontakt"], [r("calculator"), "Kalkulator wyceny"]] as [string, string][]) : []),
    ];
    // Strony lokalne zostają w stopce, bo walczą o frazy z „rzeszów”.
    const lokalne: [string, string][] = [
        [r("designerRzeszow"), t.grafikRz], [r("websitesRzeszow"), t.wwwRz], [r("printRzeszow"), t.drukRz],
        ...(locale === "pl" ? ([["/banery-rzeszow", "Projekt banerów"]] as [string, string][]) : []),
    ];
    const link = "text-white/60 hover:text-white transition-colors";
    return (
        <footer className="bg-navy-dark border-t border-white/5 px-6 pt-12 pb-28 md:pb-10 md:px-12">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-white/5">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
                        <Link href={r("home")} className="relative block h-12 w-36 shrink-0 transition-opacity hover:opacity-80" aria-label="WUYO">
                            <Image src="/logo_wuya2.webp" alt="WUYO" fill sizes="144px" className="object-contain object-left" />
                        </Link>
                        <p className="text-white/55 text-xs sm:text-sm max-w-md leading-relaxed">{t.opis}</p>
                    </div>
                    {/* Kontakt na środku, między opisem a ikonami */}
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm md:flex-1 md:justify-center">
                        <TrackedLink href="https://wa.me/48725182053" trackAs="whatsapp" target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-[40px] items-center gap-2 ${link}`}>
                            <MessageCircle size={18} className="text-gold" /> WhatsApp
                        </TrackedLink>
                        <Link href="mailto:kontakt@wuyo.pl" className="inline-flex min-h-[40px] items-center gap-2 text-gold hover:text-white transition-colors">
                            <Mail size={18} /> kontakt@wuyo.pl
                        </Link>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link href="https://www.instagram.com/wuyo.pl/" target="_blank" aria-label="Instagram" className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 ${link}`}>
                            <Instagram size={18} />
                        </Link>
                        <Link href="https://www.facebook.com/wuyo.dobra.grafa" target="_blank" aria-label="Facebook" className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 ${link}`}>
                            <Facebook size={18} />
                        </Link>
                        <Link href="https://m.me/wuyo.dobra.grafa" target="_blank" aria-label="Messenger" className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 ${link}`}>
                            <svg viewBox="0 0 24 24" fill="currentColor" className="w-[18px] h-[18px]" aria-hidden><path d="M12 0C5.373 0 0 4.974 0 11.111c0 3.498 1.744 6.614 4.469 8.652V24l4.088-2.242c1.092.3 2.246.464 3.443.464C18.627 22.222 24 17.247 24 11.111 24 4.974 18.627 0 12 0zm1.191 14.963l-3.055-3.26-5.963 3.26L10.732 8l3.131 3.259L19.752 8l-6.561 6.963z" /></svg>
                        </Link>
                    </div>
                </div>

                <nav aria-label={t.szybkie} className="py-7 space-y-3 text-sm">
                    <ul className="flex flex-wrap gap-x-6 gap-y-2">
                        {oferta.map(([href, label]) => (
                            <li key={href}><Link href={href} className={link}>{label}</Link></li>
                        ))}
                    </ul>
                    <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                        <li className="uppercase tracking-widest text-white/60 font-bold">{t.lokalnie}</li>
                        {lokalne.map(([href, label]) => (
                            <li key={href}><Link href={href} className="text-white/50 hover:text-white transition-colors">{label}</Link></li>
                        ))}
                    </ul>
                </nav>

                <div className="border-t border-white/5 pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-white/60">
                    <p className="text-center md:text-left">&copy; 2026 WUYO Dobra Grafa · NIP {COMPANY.nip.replace(/-/g, "")} · REGON {COMPANY.regon}</p>
                    {/* Na telefonie jeden pod drugim: w jednym wierszu „Ustawienia ciasteczek"
                        sięgały prawego rogu, gdzie leżą dymek czatu i „na górę". */}
                    <div className="flex flex-col items-center sm:flex-row sm:gap-6">
                        <Link href={r("privacy")} className="py-2 hover:text-white/60 transition-colors">{t.prywatnosc}</Link>
                        {locale === "pl" && (
                            <Link href={SALES_TERMS_PATH} className="py-2 hover:text-white transition-colors">Regulamin sprzedaży i reklamacji</Link>
                        )}
                        <ConsentSettingsLink className="cursor-pointer py-2 hover:text-white/60 transition-colors" label={locale === "en" ? "Cookie settings" : "Ustawienia ciasteczek"} />
                    </div>
                </div>
            </div>
        </footer>
    );
}

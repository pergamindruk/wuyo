"use client";

import { useEffect, useRef, useState } from "react";
import { Calculator, Mail, MessageCircle, Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { localeFromPath } from "@/lib/i18n";
import { whatsappLink } from "@/lib/whatsapp";

const TELEFON = "+48725182053";

/** WhatsApp z gotowym szablonem zależnym od podstrony: odzież i druk = zamówienie, reszta = projekt. */
function whatsappFor(pathname: string): string {
    if (/^\/(en\/)?(odziez|druk|apparel-printing|printing)/.test(pathname)) return whatsappLink("order");
    if (/^\/(logo|strony|grafik|banery)/.test(pathname)) return whatsappLink("design");
    return whatsappLink();
}

/**
 * Stały pasek kontaktu na telefonie.
 *
 * Formularz jest na dole strony, więc klient, który zdecydował się w połowie
 * czytania, musiałby przewijać do końca. Pasek daje mu kontakt bez przewijania.
 *
 * Pojawia się dopiero po opuszczeniu sekcji hero — na samej górze klient ma
 * przyciski w treści i nie warto mu zasłaniać ekranu. Znika przy formularzu
 * kontaktowym i przy stopce, żeby nie dublować tego, co i tak ma przed oczami.
 *
 * Pasek zgłasza swoją wysokość przez zmienną --mobile-bar-h, dzięki czemu
 * dymek chatbota podnosi się dokładnie o tyle, ile trzeba, zamiast chować się
 * pod paskiem.
 */
export function MobileContactBar() {
    const pathname = usePathname();
    const locale = localeFromPath(pathname);
    const [widoczny, setWidoczny] = useState(false);
    // Otwarta szuflada koszyka albo okno czatu ustawia data-overlay-open na <html>.
    const [nakladka, setNakladka] = useState(false);

    useEffect(() => {
        const root = document.documentElement;
        const sprawdz = () => setNakladka(Boolean(root.dataset.overlayOpen));
        sprawdz();
        const obserwator = new MutationObserver(sprawdz);
        obserwator.observe(root, { attributes: true, attributeFilter: ["data-overlay-open"] });
        return () => obserwator.disconnect();
    }, []);
    const pasekRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const kontakt = document.getElementById("kontakt");
        const stopka = document.querySelector("footer");

        const wZasiegu = (el: Element | null) => {
            if (!el) return false;
            const box = el.getBoundingClientRect();
            return box.top < window.innerHeight && box.bottom > 0;
        };

        const przelicz = () => {
            const poHero = window.scrollY > window.innerHeight * 0.9;

            // Formularz w zasięgu wzroku — pasek jest wtedy zbędny.
            const przyFormularzu = wZasiegu(kontakt);
            // Stopka ma własne WhatsApp, mail i telefon, a pasek leżał na jej
            // ostatnim wierszu i zasłaniał „Politykę prywatności" i „Ustawienia ciasteczek".
            const przyStopce = wZasiegu(stopka);

            setWidoczny(poHero && !przyFormularzu && !przyStopce);
        };

        przelicz();
        window.addEventListener("scroll", przelicz, { passive: true });
        window.addEventListener("resize", przelicz);
        return () => {
            window.removeEventListener("scroll", przelicz);
            window.removeEventListener("resize", przelicz);
        };
    }, []);

    // Wysokość mierzona z DOM, a nie wpisana na sztywno — zmiana paddingu czy
    // rozmiaru czcionki nie rozjedzie odstępu pod chatbotem.
    const pokaz = widoczny && !nakladka;

    useEffect(() => {
        const root = document.documentElement;

        if (!pokaz) {
            root.style.setProperty("--mobile-bar-h", "0px");
            return;
        }

        const ustaw = () => {
            const wysokosc = pasekRef.current?.offsetHeight ?? 0;
            root.style.setProperty("--mobile-bar-h", `${wysokosc}px`);
        };

        ustaw();
        window.addEventListener("resize", ustaw);
        return () => {
            window.removeEventListener("resize", ustaw);
            root.style.setProperty("--mobile-bar-h", "0px");
        };
    }, [pokaz]);

    return (
        <div
            ref={pasekRef}
            className={`md:hidden fixed inset-x-0 bottom-0 z-40 px-3 pb-3 pt-2 transition-all duration-300 ${
                pokaz ? "translate-y-0 opacity-100" : "translate-y-full opacity-0 pointer-events-none"
            }`}
            style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
            aria-hidden={!pokaz}
        >
            <div className="flex gap-2 rounded-2xl bg-navy-light/95 backdrop-blur-md border border-white/10 p-2 shadow-[0_-4px_24px_rgba(0,0,0,0.45)]">
                <a
                    href={whatsappFor(pathname)}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={pokaz ? 0 : -1}
                    className="flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[48px] py-2 rounded-xl bg-white/5 text-white font-bold text-xs active:bg-white/10 transition-colors"
                >
                    <MessageCircle size={17} aria-hidden="true" />
                    WhatsApp
                </a>
                {/* Mail na pasku, bo klienci pytali, gdzie jest adres — był tylko w stopce. */}
                <a
                    href="mailto:kontakt@wuyo.pl"
                    tabIndex={pokaz ? 0 : -1}
                    className="flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[48px] py-2 rounded-xl bg-white/5 text-white font-bold text-xs active:bg-white/10 transition-colors"
                >
                    <Mail size={17} aria-hidden="true" />
                    Mail
                </a>
                {/* Wycena: formularz na tej samej stronie (#kontakt) albo strona /kontakt. */}
                <a
                    href={locale === "en" ? "#kontakt" : "/kontakt#kontakt"}
                    onClick={(e) => {
                        const brief = document.getElementById("kontakt");
                        if (brief) {
                            e.preventDefault();
                            brief.scrollIntoView({ behavior: "smooth" });
                        }
                    }}
                    tabIndex={pokaz ? 0 : -1}
                    className="flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[48px] py-2 rounded-xl bg-white/5 text-white font-bold text-xs active:bg-white/10 transition-colors"
                >
                    <Calculator size={17} aria-hidden="true" />
                    {locale === "en" ? "Quote" : "Wycena"}
                </a>
                <a
                    href={`tel:${TELEFON}`}
                    tabIndex={pokaz ? 0 : -1}
                    className="flex-1 flex flex-col items-center justify-center gap-0.5 min-h-[48px] py-2 rounded-xl bg-[#ffeb52] text-[#1c1b17] font-bold text-xs active:bg-[#ffe000] transition-colors"
                >
                    <Phone size={17} aria-hidden="true" />
                    {locale === "en" ? "Call" : "Zadzwoń"}
                </a>
            </div>
        </div>
    );
}

"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Zap, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { route, type Locale } from "@/lib/i18n";
import { calcPrice, PRINTED_IN_HOUSE, type Selection, type ServiceKey } from "./calc-price";

const INIT: Selection = {
    service: null,
    logoType: null,
    brandbook: false,
    wwwType: null,
    wwwPages: null,
    drukType: null,
    drukPrint: false,
    socialPosts: null,
    timeline: "standard",
};

const SERVICES = [
    { key: "logo" as ServiceKey, label: "Logo i identyfikacja", emoji: "✦", desc: "Logo, księga znaku, spójny wygląd firmy" },
    { key: "www" as ServiceKey, label: "Strona internetowa", emoji: "⬡", desc: "Jedna strona, kilka podstron albo sklep" },
    { key: "druk" as ServiceKey, label: "Wizytówki, ulotki i druk", emoji: "◈", desc: "Także plakaty i projekty banerów" },
    { key: "social" as ServiceKey, label: "Grafiki do internetu", emoji: "◉", desc: "Posty i karuzele na Facebooka i Instagram" },
];

// Teksty w dwóch językach. Kwoty i liczenie: calc-price.ts.
const T = {
    pl: {
        services: [
            ["Logo i identyfikacja", "Logo, księga znaku, spójny wygląd firmy"],
            ["Strona internetowa", "Jedna strona, kilka podstron albo sklep"],
            ["Wizytówki, ulotki i druk", "Także plakaty i projekty banerów"],
            ["Grafiki do internetu", "Posty i karuzele na Facebooka i Instagram"],
        ],
        krok: (n: number) => `Krok ${n} z 3`, czego: "Czego potrzebujesz?", wroc: "Wróć", doprecyzuj: "Doprecyzuj szczegóły",
        typLogo: "Rodzaj logo", logoTypes: [["Napis", "Sama nazwa firmy"], ["Monogram", "Inicjały albo znak"], ["Znak i napis", "Znak razem z nazwą"]],
        brandbook: "Dodaj księgę znaku", brandbookDesc: "Zasady marki: kolory, fonty, jak używać logo",
        zobacz: "Zobacz wycenę", typStrony: "Typ strony",
        wwwTypes: [["Jedna strona", "Podzielona na sekcje. Dobra na start"], ["Kilka podstron", "Osobna podstrona dla każdej usługi"], ["Sklep internetowy", "Sklep z koszykiem i płatnościami"]],
        podstrony: "Liczba podstron", pages: ["Do 5 podstron", "Powyżej 5"],
        rodzaj: "Rodzaj materiału", druk: ["Wizytówka", "Ulotka / folder", "Plakat / billboard", "Baner / roll-up (projekt)"],
        drukU: "Druk u mnie (do A3+)", drukUDesc: "Małe nakłady robię u siebie. Cena za najmniejszy i największy nakład z cennika",
        ilePostow: "Ile grafik potrzebujesz?",
        posts: [["4 grafiki", "np. 1 post w tygodniu przez miesiąc"], ["8 grafik", "np. 2 posty w tygodniu przez miesiąc"], ["12 i więcej grafik", "np. 3 posty w tygodniu przez miesiąc"]],
        zmien: "Zmień szczegóły", termin: "Termin realizacji",
        timelines: [["Zwykły", "termin potwierdzam po uzgodnieniu zakresu prac", "Bez dopłat"], ["Ekspres", "szybszy termin, ustalany przy wycenie", "+30% do ceny"]],
        orient: "Orientacyjna wycena", waluta: "zł", od: "od", liczby: "pl-PL",
        finalna: "To cena orientacyjna na podstawie Twoich odpowiedzi. Dokładną kwotę podaję po zobaczeniu zakresu: pliku, nakładu albo liczby podstron. Jeśli zakres się nie zmieni, cena z wyceny jest ceną końcową.",
        wyslij: "Wyślij zapytanie", odNowa: "Zacznij od nowa", stopka: "Kwotę i termin potwierdzam zwykle w ciągu 24 godzin w dni robocze",
    },
    en: {
        services: [
            ["Logo & identity", "Logo, brand book, visual system"],
            ["Website", "One-page, multi-page or online shop"],
            ["Print materials", "Business cards, flyers, posters, banners"],
            ["Social media", "Graphics and carousels for Facebook and Instagram"],
        ],
        krok: (n: number) => `Step ${n} of 3`, czego: "What do you need?", wroc: "Back", doprecyzuj: "Fine-tune the details",
        typLogo: "Logo type", logoTypes: [["Lettering", "Just the business name"], ["Monogram", "Initials or a symbol"], ["Symbol and name", "A symbol together with the name"]],
        brandbook: "Add a brand book", brandbookDesc: "Brand rules: colours, fonts, how to use the logo",
        zobacz: "See the estimate", typStrony: "Type of website",
        wwwTypes: [["One-page", "One page split into sections. Good to start with"], ["Multi-page", "A website with several subpages"], ["Online shop", "A shop with a cart and payments"]],
        podstrony: "Number of pages", pages: ["Up to 5 pages", "More than 5"],
        rodzaj: "Type of material", druk: ["Business card", "Flyer / brochure", "Poster / billboard", "Banner / roll-up (design)"],
        drukU: "Printed by me (up to A3+)", drukUDesc: "I print it myself, no subcontractors. Price for the smallest and largest run on the price list",
        ilePostow: "How many graphics do you need?",
        posts: [["4 graphics", "e.g. 1 post a week for a month"], ["8 graphics", "e.g. 2 posts a week for a month"], ["12 or more graphics", "e.g. 3 posts a week for a month"]],
        zmien: "Change details", termin: "Turnaround",
        timelines: [["Standard", "deadline confirmed once we agree the scope", "No extra charge"], ["Express", "faster deadline, agreed with the quote", "+30% to the price"]],
        orient: "Estimated price", waluta: "PLN", od: "from", liczby: "en-GB",
        finalna: "The final quote follows a short chat about your project. It's always fixed, with no surprises.",
        wyslij: "Send an enquiry", odNowa: "Start again", stopka: "The calculator is a guide. The exact quote always comes by email",
    },
} as const;

function getStep(s: Selection): number {
    if (!s.service) return 1;
    if (s.service === "logo" && !s.logoType) return 2;
    if (s.service === "www" && !s.wwwType) return 2;
    if (s.service === "www" && s.wwwType === "multipage" && !s.wwwPages) return 2;
    if (s.service === "druk" && !s.drukType) return 2;
    if (s.service === "social" && !s.socialPosts) return 2;
    if (s.service && calcPrice(s) === null) return 2;
    return 3;
}

const stepVariants = {
    enter: { opacity: 0, x: 24 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -24 },
};

export function PriceCalculator({ locale = "pl" }: { locale?: Locale }) {
    const t = T[locale];
    const services = SERVICES.map((s, i) => ({ ...s, label: t.services[i][0], desc: t.services[i][1] }));
    const [sel, setSel] = useState<Selection>(INIT);
    const [done, setDone] = useState(false);

    const step = getStep(sel);
    const price = calcPrice(sel);

    function update(patch: Partial<Selection>) {
        setSel(prev => ({ ...prev, ...patch }));
    }

    function reset() {
        setSel(INIT);
        setDone(false);
    }

    const briefQuery = sel.service
        ? `?usluga=${encodeURIComponent(services.find(s => s.key === sel.service)?.label ?? "")}`
        : "";

    return (
        <div className="glass-card rounded-3xl overflow-hidden">
            {/* Progress bar */}
            <div className="h-1 bg-white/5">
                <motion.div
                    className="h-full bg-gold"
                    animate={{ width: done ? "100%" : step === 1 ? "0%" : step === 2 ? "50%" : "85%" }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                />
            </div>

            <div className="p-8 md:p-12">
                <AnimatePresence mode="wait">
                    {/* ── Krok 1: Wybór usługi ── */}
                    {step === 1 && !done && (
                        <motion.div key="step1" variants={stepVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                            <p className="text-white/60 text-xs uppercase tracking-widest mb-2">{t.krok(1)}</p>
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-8">{t.czego}</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {services.map(s => (
                                    <button
                                        key={s.key}
                                        onClick={() => update({ service: s.key })}
                                        className="group text-left p-5 rounded-2xl border border-white/10 bg-white/[0.03] hover:border-gold/40 hover:bg-gold/5 transition-all duration-200"
                                    >
                                        <span className="text-2xl mb-3 block text-gold/70 group-hover:text-gold transition-colors">{s.emoji}</span>
                                        <p className="font-bold text-white group-hover:text-gold transition-colors mb-1">{s.label}</p>
                                        <p className="text-white/60 text-xs leading-relaxed">{s.desc}</p>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* ── Krok 2: Szczegóły usługi ── */}
                    {step === 2 && !done && (
                        <motion.div key="step2" variants={stepVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                            <button onClick={() => update({ service: null, logoType: null, wwwType: null, drukType: null, socialPosts: null, wwwPages: null })} className="inline-flex items-center gap-1.5 text-white/60 hover:text-white/70 text-sm mb-6 transition-colors group">
                                <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" /> {t.wroc}
                            </button>
                            <p className="text-white/60 text-xs uppercase tracking-widest mb-2">{t.krok(2)}</p>
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-8">{t.doprecyzuj}</h2>

                            {/* Logo options */}
                            {sel.service === "logo" && (
                                <div className="space-y-6">
                                    <div>
                                        <p className="text-white/60 text-sm font-medium mb-3">{t.typLogo}</p>
                                        <div className="grid grid-cols-3 gap-3">
                                            {(["wordmark", "monogram", "combo"] as const).map((k, i) => [k, t.logoTypes[i][0], t.logoTypes[i][1]] as const).map(([k, l, d]) => (
                                                <button key={k} onClick={() => update({ logoType: k })} className={`p-4 rounded-xl border text-left transition-all text-sm ${sel.logoType === k ? "border-gold bg-gold/10 text-white" : "border-white/10 text-white/60 hover:border-white/30"}`}>
                                                    <span className="font-bold block mb-1">{l}</span>
                                                    <span className="text-xs text-white/60">{d}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <label className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${sel.brandbook ? "border-gold bg-gold/5" : "border-white/10 hover:border-white/20"}`}>
                                        <input type="checkbox" checked={sel.brandbook} onChange={e => update({ brandbook: e.target.checked })} className="mt-0.5 accent-yellow-400" />
                                        <div>
                                            <p className="text-white font-semibold text-sm">{t.brandbook}</p>
                                            <p className="text-white/60 text-xs mt-0.5">{t.brandbookDesc}</p>
                                        </div>
                                    </label>
                                    {sel.logoType && (
                                        <button onClick={() => setDone(false)} className="w-full btn-gold py-3.5 font-bold flex items-center justify-center gap-2 mt-2">
                                            {t.zobacz} <ArrowRight size={16} />
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* WWW options */}
                            {sel.service === "www" && (
                                <div className="space-y-6">
                                    <div>
                                        <p className="text-white/60 text-sm font-medium mb-3">{t.typStrony}</p>
                                        <div className="space-y-2">
                                            {(["onepage", "multipage", "shop"] as const).map((k, i) => [k, t.wwwTypes[i][0], t.wwwTypes[i][1]] as const).map(([k, l, d]) => (
                                                <button key={k} onClick={() => update({ wwwType: k, wwwPages: k !== "multipage" ? null : sel.wwwPages })} className={`w-full p-4 rounded-xl border text-left transition-all ${sel.wwwType === k ? "border-gold bg-gold/10" : "border-white/10 hover:border-white/30"}`}>
                                                    <span className="font-bold text-white block">{l}</span>
                                                    <span className="text-white/60 text-xs">{d}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    {sel.wwwType === "multipage" && (
                                        <div>
                                            <p className="text-white/60 text-sm font-medium mb-3">{t.podstrony}</p>
                                            <div className="grid grid-cols-2 gap-3">
                                                {(["1-5", "5+"] as const).map((k, i) => [k, t.pages[i]] as const).map(([k, l]) => (
                                                    <button key={k} onClick={() => update({ wwwPages: k })} className={`p-3.5 rounded-xl border text-sm font-semibold transition-all ${sel.wwwPages === k ? "border-gold bg-gold/10 text-white" : "border-white/10 text-white/60 hover:border-white/30"}`}>{l}</button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {sel.wwwType && (sel.wwwType !== "multipage" || sel.wwwPages) && (
                                        <button onClick={() => setDone(false)} className="w-full btn-gold py-3.5 font-bold flex items-center justify-center gap-2 mt-2">
                                            {t.zobacz} <ArrowRight size={16} />
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Druk options */}
                            {sel.service === "druk" && (
                                <div className="space-y-6">
                                    <div>
                                        <p className="text-white/60 text-sm font-medium mb-3">{t.rodzaj}</p>
                                        <div className="grid grid-cols-2 gap-3">
                                            {(["wizytowka", "ulotka", "plakat", "banner"] as const).map((k, i) => [k, t.druk[i]] as const).map(([k, l]) => (
                                                <button key={k} onClick={() => update({ drukType: k })} className={`p-4 rounded-xl border text-sm font-semibold text-left transition-all ${sel.drukType === k ? "border-gold bg-gold/10 text-white" : "border-white/10 text-white/60 hover:border-white/30"}`}>{l}</button>
                                            ))}
                                        </div>
                                    </div>
                                    {(!sel.drukType || PRINTED_IN_HOUSE[sel.drukType]) && <label className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${sel.drukPrint ? "border-gold bg-gold/5" : "border-white/10 hover:border-white/20"}`}>
                                        <input type="checkbox" checked={sel.drukPrint} onChange={e => update({ drukPrint: e.target.checked })} className="mt-0.5 accent-yellow-400" />
                                        <div>
                                            <p className="text-white font-semibold text-sm">{t.drukU}</p>
                                            <p className="text-white/60 text-xs mt-0.5">{t.drukUDesc}</p>
                                        </div>
                                    </label>}
                                    {sel.drukType && (
                                        <button onClick={() => setDone(false)} className="w-full btn-gold py-3.5 font-bold flex items-center justify-center gap-2 mt-2">
                                            {t.zobacz} <ArrowRight size={16} />
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Social options */}
                            {sel.service === "social" && (
                                <div className="space-y-6">
                                    <div>
                                        <p className="text-white/60 text-sm font-medium mb-3">{t.ilePostow}</p>
                                        <div className="space-y-2">
                                            {(["4", "8", "12+"] as const).map((k, i) => [k, t.posts[i][0], t.posts[i][1]] as const).map(([k, l, d]) => (
                                                <button key={k} onClick={() => update({ socialPosts: k })} className={`w-full p-4 rounded-xl border text-left transition-all ${sel.socialPosts === k ? "border-gold bg-gold/10" : "border-white/10 hover:border-white/30"}`}>
                                                    <span className="font-bold text-white block">{l}</span>
                                                    <span className="text-white/60 text-xs">{d}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    {sel.socialPosts && (
                                        <button onClick={() => setDone(false)} className="w-full btn-gold py-3.5 font-bold flex items-center justify-center gap-2 mt-2">
                                            {t.zobacz} <ArrowRight size={16} />
                                        </button>
                                    )}
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* ── Krok 3: Termin + Wynik ── */}
                    {step === 3 && !done && price && (
                        <motion.div key="step3" variants={stepVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                            <button
                                onClick={() => update({ logoType: null, wwwType: null, drukType: null, socialPosts: null, wwwPages: null })}
                                className="inline-flex items-center gap-1.5 text-white/60 hover:text-white/70 text-sm mb-6 transition-colors group"
                            >
                                <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" /> {t.zmien}
                            </button>
                            <p className="text-white/60 text-xs uppercase tracking-widest mb-2">{t.krok(3)}</p>
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-8">{t.termin}</h2>

                            <div className="space-y-2 mb-8">
                                {(["standard", "express"] as const).map((k, i) => [k, t.timelines[i][0], t.timelines[i][1], t.timelines[i][2]] as const).map(([k, l, time, note]) => (
                                    <button key={k} onClick={() => update({ timeline: k })} className={`w-full p-4 rounded-xl border text-left transition-all flex items-center gap-4 ${sel.timeline === k ? "border-gold bg-gold/10" : "border-white/10 hover:border-white/30"}`}>
                                        <div className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${sel.timeline === k ? "border-gold bg-gold" : "border-white/30"}`}>
                                            {sel.timeline === k && <div className="w-1.5 h-1.5 bg-navy rounded-full" />}
                                        </div>
                                        <div className="flex-1">
                                            <span className="font-bold text-white flex items-center gap-2">
                                                {l}
                                                {k !== "standard" && <Zap size={12} className="text-gold" />}
                                            </span>
                                            <span className="text-white/60 text-xs">{time} · {note}</span>
                                        </div>
                                    </button>
                                ))}
                            </div>

                            {/* Price reveal */}
                            <div className="rounded-2xl border border-gold/30 bg-gold/5 p-6 mb-6">
                                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">{t.orient}</p>
                                <p className="text-4xl font-black text-gold" style={{ fontFamily: "var(--font-ava-meridian)" }}>
                                    {price[0] === price[1] ? `${t.od} ${price[0].toLocaleString(t.liczby)}` : `${price[0].toLocaleString(t.liczby)} – ${price[1].toLocaleString(t.liczby)}`} {t.waluta}
                                </p>
                                <p className="text-white/60 text-xs mt-2">
                                    {t.finalna}
                                </p>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3">
                                <Link
                                    href={`${route("home", locale)}${briefQuery}#kontakt`}
                                    className="btn-gold flex-1 py-3.5 font-bold text-center flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(255,235,82,0.25)]"
                                >
                                    {t.wyslij} <ArrowRight size={16} />
                                </Link>
                                <button onClick={reset} className="flex-1 py-3.5 rounded-full border border-white/20 text-white/60 hover:text-white hover:border-white/40 transition-all font-semibold text-sm">
                                    {t.odNowa}
                                </button>
                            </div>

                            <p className="text-center text-white/50 text-xs mt-6 flex items-center justify-center gap-1.5">
                                <CheckCircle2 size={12} className="text-green-500/60" />
                                {t.stopka}
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

"use client";

// "use client": kalkulator prowadzi przez kroki i liczy kwotę od razu po wyborze.

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Zap, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { route, type Locale } from "@/lib/i18n";
import { formatGrosze, PACZKOMAT_B_GROSZE, deliveryPriceGrosze } from "@/lib/print-order";
import { availableExtras, printPriceFor } from "@/data/print-products";
import {
    APPAREL_QTY_MAX,
    apparelUnit,
    calcPrice,
    drukModes,
    printProduct,
    printVariants,
    type ApparelType,
    type DrukMode,
    type DrukType,
    type Selection,
    type ServiceKey,
} from "./calc-price";

const INIT: Selection = {
    service: null, logoType: null, brandbook: false, wwwType: null, wwwPages: null,
    drukType: null, drukQty: null, drukFinish: null, drukMode: "design", drukExtras: [],
    apparelType: null, apparelQty: 1, socialPosts: null, timeline: "standard",
};

const SERVICES: { key: ServiceKey; emoji: string }[] = [
    { key: "odziez", emoji: "◆" },
    { key: "druk", emoji: "◈" },
    { key: "logo", emoji: "✦" },
    { key: "www", emoji: "⬡" },
    { key: "social", emoji: "◉" },
];

const DRUK_TYPES: DrukType[] = ["wizytowki", "ulotki", "vouchery", "naklejki", "magnesy", "koperty", "plakaty", "banner"];
const APPAREL_TYPES: ApparelType[] = ["koszulka", "bluza", "ownSmall", "ownLarge"];

type Pair = readonly [string, string];
type Texts = {
    services: Record<ServiceKey, Pair>;
    krok: (n: number) => string;
    czego: string; wroc: string; doprecyzuj: string; zobacz: string;
    typLogo: string; logoTypes: Record<NonNullable<Selection["logoType"]>, Pair>; brandbook: string; brandbookDesc: string;
    typStrony: string; wwwTypes: Record<NonNullable<Selection["wwwType"]>, Pair>; podstrony: string; pages: Pair;
    rodzaj: string; druk: Record<DrukType, string>; tryb: string; modes: Record<DrukMode, string>;
    naklad: string; qty: (q: string) => string; laminat: string; finishes: Record<string, string>; dodatki: string;
    odziez: string; apparel: Record<ApparelType, Pair>; sztuk: string; sztukHint: string;
    ilePostow: string; posts: Record<NonNullable<Selection["socialPosts"]>, Pair>;
    zmien: string; termin: string; timelines: Record<Selection["timeline"], readonly [string, string, string]>;
    dokladna: string; orient: string; waluta: string; od: string; liczby: string;
    finalnaDokladna: string; finalna: string; dostawa: string; koszyk: string;
    wyslij: string; odNowa: string; stopka: string;
};

const deliveryPln = (id: "paczkomat" | "kurier") => `${((deliveryPriceGrosze(id) ?? 0) / 100).toFixed(2)} PLN`;
const wysylka = (id: "paczkomat" | "kurier") => formatGrosze(deliveryPriceGrosze(id) ?? 0);

// Teksty w dwóch językach. Kwoty i liczenie: calc-price.ts.
const T: Record<Locale, Texts> = {
    pl: {
        services: {
            odziez: ["Odzież z nadrukiem", "Koszulki, bluzy albo nadruk na Twoich ubraniach"],
            druk: ["Wizytówki, ulotki i druk", "Także vouchery, naklejki i projekty banerów"],
            logo: ["Logo i identyfikacja", "Logo, księga znaku, spójny wygląd firmy"],
            www: ["Strona internetowa", "Jedna strona, kilka podstron albo sklep"],
            social: ["Grafiki do internetu", "Posty i karuzele na Facebooka i Instagram"],
        },
        krok: (n) => `Krok ${n} z 3`, czego: "Czego potrzebujesz?", wroc: "Wróć", doprecyzuj: "Doprecyzuj szczegóły", zobacz: "Zobacz cenę",
        typLogo: "Rodzaj logo", logoTypes: { wordmark: ["Napis", "Sama nazwa firmy"], monogram: ["Monogram", "Inicjały albo znak"], combo: ["Znak i napis", "Znak razem z nazwą"] },
        brandbook: "Dodaj księgę znaku", brandbookDesc: "Zasady marki: kolory, fonty, jak używać logo",
        typStrony: "Typ strony",
        wwwTypes: { onepage: ["Jedna strona", "Podzielona na sekcje. Dobra na start"], multipage: ["Kilka podstron", "Osobna podstrona dla każdej usługi"], shop: ["Sklep internetowy", "Sklep z koszykiem i płatnościami"] },
        podstrony: "Liczba podstron", pages: ["Do 5 podstron", "Powyżej 5"],
        rodzaj: "Rodzaj materiału",
        druk: { wizytowki: "Wizytówki", ulotki: "Ulotki A5", vouchery: "Vouchery", naklejki: "Naklejki", magnesy: "Magnesy", koperty: "Koperty", plakaty: "Plakat", banner: "Baner albo roll-up (projekt)" },
        tryb: "Co mam zrobić", modes: { file: "Druk z mojego pliku", design: "Projekt i druk", designOnly: "Sam projekt" },
        naklad: "Nakład", qty: (q) => q, laminat: "Laminat", finishes: {}, dodatki: "Dodatki",
        odziez: "Rodzaj odzieży",
        apparel: {
            koszulka: ["Koszulka", "100% bawełna, 200 g/m²"], bluza: ["Bluza z kapturem", "320 g/m², miękka w środku"],
            ownSmall: ["Twoje ubranie, mały nadruk", "do A5, np. logo na piersi"], ownLarge: ["Twoje ubranie, duży nadruk", "cały przód albo plecy"],
        },
        sztuk: "Liczba sztuk", sztukHint: `Od 1 do ${APPAREL_QTY_MAX}. Koszulki i bluzy tanieją od 5 i od 20 sztuk.`,
        ilePostow: "Ile grafik potrzebujesz?",
        posts: { "4": ["4 grafiki", "np. 1 post w tygodniu przez miesiąc"], "8": ["8 grafik", "np. 2 posty w tygodniu przez miesiąc"], "12+": ["12 i więcej grafik", "np. 3 posty w tygodniu przez miesiąc"] },
        zmien: "Zmień szczegóły", termin: "Termin realizacji",
        timelines: { standard: ["Zwykły", "termin potwierdzam po uzgodnieniu zakresu prac", "bez dopłat"], express: ["Ekspres", "szybszy termin, jeśli kolejka pozwoli", "+30% do ceny"] },
        dokladna: "Cena z cennika", orient: "Orientacyjna wycena", waluta: "zł", od: "od", liczby: "pl-PL",
        finalnaDokladna: "Tyle płacisz przy tym zakresie. Termin potwierdzam przy zamówieniu.",
        finalna: "To cena orientacyjna na podstawie Twoich odpowiedzi. Dokładną kwotę podaję po zobaczeniu zakresu. Jeśli zakres się nie zmieni, cena z wyceny jest ceną końcową.",
        dostawa: `Dostawa osobno: odbiór w Rzeszowie po umówieniu 0 zł, Paczkomat ${wysylka("paczkomat")} (większa paczka ${formatGrosze(PACZKOMAT_B_GROSZE)}), kurier ${wysylka("kurier")}.`,
        koszyk: "Zamów w koszyku", wyslij: "Wyślij zapytanie", odNowa: "Zacznij od nowa", stopka: "Odpisuję zwykle w ciągu 24 godzin w dni robocze",
    },
    en: {
        services: {
            odziez: ["Printed apparel", "T-shirts, hoodies or a print on your own clothes"],
            druk: ["Print materials", "Business cards, flyers, stickers, banner designs"],
            logo: ["Logo & identity", "Logo, brand book, visual system"],
            www: ["Website", "One-page, multi-page or online shop"],
            social: ["Social media", "Graphics and carousels for Facebook and Instagram"],
        },
        krok: (n) => `Step ${n} of 3`, czego: "What do you need?", wroc: "Back", doprecyzuj: "Fine-tune the details", zobacz: "See the price",
        typLogo: "Logo type", logoTypes: { wordmark: ["Lettering", "Just the business name"], monogram: ["Monogram", "Initials or a symbol"], combo: ["Symbol and name", "A symbol together with the name"] },
        brandbook: "Add a brand book", brandbookDesc: "Brand rules: colours, fonts, how to use the logo",
        typStrony: "Type of website",
        wwwTypes: { onepage: ["One-page", "One page split into sections. Good to start with"], multipage: ["Multi-page", "A website with several subpages"], shop: ["Online shop", "A shop with a cart and payments"] },
        podstrony: "Number of pages", pages: ["Up to 5 pages", "More than 5"],
        rodzaj: "Type of material",
        druk: { wizytowki: "Business cards", ulotki: "A5 flyers", vouchery: "Vouchers", naklejki: "Stickers", magnesy: "Magnets", koperty: "Envelopes", plakaty: "Poster", banner: "Banner or roll-up (design)" },
        tryb: "What should I do", modes: { file: "Print from my file", design: "Design and print", designOnly: "Design only" },
        naklad: "Quantity", qty: (q) => q.replace("szt.", "pcs"), laminat: "Lamination", finishes: { "błysk": "gloss", mat: "matt" }, dodatki: "Extras",
        odziez: "Type of garment",
        apparel: {
            koszulka: ["T-shirt", "100% cotton, 200 gsm"], bluza: ["Hoodie", "320 gsm, soft inside"],
            ownSmall: ["Your garment, small print", "up to A5, e.g. a chest logo"], ownLarge: ["Your garment, large print", "full front or back"],
        },
        sztuk: "Number of pieces", sztukHint: `From 1 to ${APPAREL_QTY_MAX}. T-shirts and hoodies get cheaper from 5 and from 20 pieces.`,
        ilePostow: "How many graphics do you need?",
        posts: { "4": ["4 graphics", "e.g. 1 post a week for a month"], "8": ["8 graphics", "e.g. 2 posts a week for a month"], "12+": ["12 or more graphics", "e.g. 3 posts a week for a month"] },
        zmien: "Change details", termin: "Turnaround",
        timelines: { standard: ["Standard", "deadline confirmed once we agree the scope", "no extra charge"], express: ["Express", "faster deadline, if the queue allows", "+30% to the price"] },
        dokladna: "Price-list price", orient: "Estimated price", waluta: "PLN", od: "from", liczby: "en-GB",
        finalnaDokladna: "This is what you pay for this scope. I confirm the deadline with your order.",
        finalna: "This is an estimate based on your answers. You get the exact price once I see the scope. If the scope stays the same, the quoted price is final.",
        dostawa: `Delivery is extra: ${deliveryPln("paczkomat")} to an InPost locker, ${deliveryPln("kurier")} by courier, free pickup in Rzeszów by arrangement.`,
        koszyk: "", wyslij: "Send an enquiry", odNowa: "Start again", stopka: "I usually reply within 24 hours on working days",
    },
};

const stepVariants = {
    enter: { opacity: 0, x: 24 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -24 },
};

function Choice({ active, title, desc, onClick }: { active: boolean; title: string; desc?: string; onClick: () => void }) {
    return (
        <button
            type="button"
            aria-pressed={active}
            onClick={onClick}
            className={`min-h-[44px] rounded-xl border p-4 text-left text-sm transition-colors ${active ? "border-gold bg-gold/10" : "border-white/10 hover:border-white/30"}`}
        >
            <span className="block font-bold text-white">{title}</span>
            {desc && <span className="mt-0.5 block text-xs text-white/60">{desc}</span>}
        </button>
    );
}

function Group({ label, cols = "grid-cols-2", children }: { label: string; cols?: string; children: React.ReactNode }) {
    return (
        <div role="group" aria-label={label}>
            <p className="mb-3 text-sm font-medium text-white/60">{label}</p>
            <div className={`grid gap-2 ${cols}`}>{children}</div>
        </div>
    );
}

function Tick({ checked, title, desc, onChange }: { checked: boolean; title: string; desc?: string; onChange: () => void }) {
    return (
        <label className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${checked ? "border-gold bg-gold/5" : "border-white/10 hover:border-white/30"}`}>
            <input type="checkbox" checked={checked} onChange={onChange} className="mt-0.5 accent-yellow-400" />
            <span>
                <span className="block text-sm font-semibold text-white">{title}</span>
                {desc && <span className="mt-0.5 block text-xs text-white/60">{desc}</span>}
            </span>
        </label>
    );
}

export function PriceCalculator({ locale = "pl" }: { locale?: Locale }) {
    const t = T[locale];
    const [sel, setSel] = useState<Selection>(INIT);
    // Osobna zgoda na krok 3: inaczej pierwszy klik przeskakiwał dodatki i laminat.
    const [showPrice, setShowPrice] = useState(false);

    const price = calcPrice(sel);
    const step = !sel.service ? 1 : showPrice && price ? 3 : 2;
    const update = (patch: Partial<Selection>) => setSel((prev) => ({ ...prev, ...patch }));
    const reset = () => {
        setSel(INIT);
        setShowPrice(false);
    };

    const product = printProduct(sel.drukType);
    const variants = printVariants(sel.drukType);
    const variant = variants.find((v) => v.qty === sel.drukQty) ?? null;
    const finish = sel.drukFinish ?? product?.finishes?.[0] ?? null;
    const extras = product && sel.drukMode !== "designOnly" ? availableExtras(product, variant) : [];
    const withPrint = sel.service === "druk" && sel.drukType !== null && sel.drukMode !== "designOnly";

    const finishName = (f: string) => t.finishes[f] ?? f;
    const money = (n: number) => `${n.toLocaleString(t.liczby)} ${t.waluta}`;

    /** Jedno zdanie o tym, co policzone. Trafia pod kwotę i do formularza. */
    function summary(): string {
        switch (sel.service) {
            case "druk":
                if (!sel.drukType) return "";
                return [
                    t.druk[sel.drukType],
                    ...(withPrint && sel.drukQty ? [t.qty(sel.drukQty)] : []),
                    ...(withPrint && product?.finishes && finish ? [`${t.laminat.toLowerCase()}: ${finishName(finish)}`] : []),
                    ...extras.filter((e) => sel.drukExtras.includes(e.id)).map((e) => e.label.toLowerCase()),
                    t.modes[sel.drukMode].toLowerCase(),
                ].join(", ");
            case "odziez":
                return sel.apparelType ? `${t.apparel[sel.apparelType][0]}: ${sel.apparelQty} × ${money(apparelUnit(sel.apparelType, sel.apparelQty))}` : "";
            case "logo":
                return sel.logoType ? [t.logoTypes[sel.logoType][0], ...(sel.brandbook ? [t.brandbook] : [])].join(", ") : "";
            case "www":
                return sel.wwwType ? [t.wwwTypes[sel.wwwType][0], ...(sel.wwwType === "multipage" && sel.wwwPages ? [t.pages[sel.wwwPages === "1-5" ? 0 : 1]] : [])].join(", ") : "";
            case "social":
                return sel.socialPosts ? t.posts[sel.socialPosts][0] : "";
            default:
                return "";
        }
    }

    const query = sel.service ? `?usluga=${sel.service}&opis=${encodeURIComponent(summary())}` : "";
    const formHref = locale === "pl" ? `/kontakt${query}#kontakt` : `${route("home", locale)}${query}#kontakt`;
    const inCart = locale === "pl" && withPrint && sel.timeline === "standard";

    return (
        <div className="glass-card rounded-3xl overflow-hidden">
            <div className="h-1 bg-white/5">
                <motion.div className="h-full bg-gold" animate={{ width: ["0%", "50%", "100%"][step - 1] }} transition={{ duration: 0.4, ease: "easeOut" }} />
            </div>

            <div className="p-6 md:p-12">
                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div key="step1" variants={stepVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                            <p className="text-white/60 text-xs uppercase tracking-widest mb-2">{t.krok(1)}</p>
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-8">{t.czego}</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {SERVICES.map((s) => (
                                    <button
                                        key={s.key}
                                        type="button"
                                        onClick={() => update({ service: s.key })}
                                        className="group text-left p-5 rounded-2xl border border-white/10 bg-white/[0.03] hover:border-gold/40 hover:bg-gold/5 transition-colors"
                                    >
                                        <span className="text-2xl mb-3 block text-gold/70 group-hover:text-gold transition-colors" aria-hidden="true">{s.emoji}</span>
                                        <span className="block font-bold text-white group-hover:text-gold transition-colors mb-1">{t.services[s.key][0]}</span>
                                        <span className="block text-white/60 text-xs leading-relaxed">{t.services[s.key][1]}</span>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div key="step2" variants={stepVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                            <button type="button" onClick={reset} className="inline-flex min-h-[44px] items-center gap-1.5 text-white/60 hover:text-white text-sm mb-4 transition-colors">
                                <ArrowLeft size={13} aria-hidden="true" /> {t.wroc}
                            </button>
                            <p className="text-white/60 text-xs uppercase tracking-widest mb-2">{t.krok(2)}</p>
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-8">{t.doprecyzuj}</h2>

                            <div className="space-y-6">
                                {sel.service === "logo" && (
                                    <>
                                        <Group label={t.typLogo} cols="grid-cols-1 sm:grid-cols-3">
                                            {(["wordmark", "monogram", "combo"] as const).map((k) => (
                                                <Choice key={k} active={sel.logoType === k} title={t.logoTypes[k][0]} desc={t.logoTypes[k][1]} onClick={() => update({ logoType: k })} />
                                            ))}
                                        </Group>
                                        <Tick checked={sel.brandbook} title={t.brandbook} desc={t.brandbookDesc} onChange={() => update({ brandbook: !sel.brandbook })} />
                                    </>
                                )}

                                {sel.service === "www" && (
                                    <>
                                        <Group label={t.typStrony} cols="grid-cols-1">
                                            {(["onepage", "multipage", "shop"] as const).map((k) => (
                                                <Choice key={k} active={sel.wwwType === k} title={t.wwwTypes[k][0]} desc={t.wwwTypes[k][1]} onClick={() => update({ wwwType: k })} />
                                            ))}
                                        </Group>
                                        {sel.wwwType === "multipage" && (
                                            <Group label={t.podstrony}>
                                                {(["1-5", "5+"] as const).map((k, i) => (
                                                    <Choice key={k} active={sel.wwwPages === k} title={t.pages[i]} onClick={() => update({ wwwPages: k })} />
                                                ))}
                                            </Group>
                                        )}
                                    </>
                                )}

                                {sel.service === "druk" && (
                                    <>
                                        <Group label={t.rodzaj}>
                                            {DRUK_TYPES.map((k) => (
                                                <Choice
                                                    key={k}
                                                    active={sel.drukType === k}
                                                    title={t.druk[k]}
                                                    onClick={() => update({ drukType: k, drukQty: null, drukFinish: null, drukExtras: [], drukMode: drukModes(k).includes(sel.drukMode) ? sel.drukMode : drukModes(k)[0] })}
                                                />
                                            ))}
                                        </Group>
                                        {sel.drukType && drukModes(sel.drukType).length > 1 && (
                                            <Group label={t.tryb} cols="grid-cols-1 sm:grid-cols-3">
                                                {drukModes(sel.drukType).map((m) => (
                                                    <Choice key={m} active={sel.drukMode === m} title={t.modes[m]} onClick={() => update({ drukMode: m })} />
                                                ))}
                                            </Group>
                                        )}
                                        {withPrint && (
                                            <Group label={t.naklad} cols="grid-cols-2 sm:grid-cols-3">
                                                {variants.map((v) => (
                                                    <Choice key={v.qty} active={sel.drukQty === v.qty} title={t.qty(v.qty)} onClick={() => update({ drukQty: v.qty })} />
                                                ))}
                                            </Group>
                                        )}
                                        {withPrint && product?.finishes && (
                                            <Group label={t.laminat} cols="grid-cols-1 sm:grid-cols-3">
                                                {product.finishes.map((f) => {
                                                    const more = variant ? printPriceFor(variant, f) - variant.priceNum : 0;
                                                    return <Choice key={f} active={finish === f} title={finishName(f)} desc={more > 0 ? `+${money(more)}` : undefined} onClick={() => update({ drukFinish: f })} />;
                                                })}
                                            </Group>
                                        )}
                                        {extras.length > 0 && (
                                            <Group label={t.dodatki} cols="grid-cols-1">
                                                {extras.map((e) => (
                                                    <Tick
                                                        key={e.id}
                                                        checked={sel.drukExtras.includes(e.id)}
                                                        title={`${e.label} +${money(e.price)}`}
                                                        onChange={() => update({ drukExtras: sel.drukExtras.includes(e.id) ? sel.drukExtras.filter((x) => x !== e.id) : [...sel.drukExtras, e.id] })}
                                                    />
                                                ))}
                                            </Group>
                                        )}
                                    </>
                                )}

                                {sel.service === "odziez" && (
                                    <>
                                        <Group label={t.odziez} cols="grid-cols-1 sm:grid-cols-2">
                                            {APPAREL_TYPES.map((k) => (
                                                <Choice key={k} active={sel.apparelType === k} title={t.apparel[k][0]} desc={t.apparel[k][1]} onClick={() => update({ apparelType: k })} />
                                            ))}
                                        </Group>
                                        <div>
                                            <label htmlFor="calc-qty" className="mb-3 block text-sm font-medium text-white/60">{t.sztuk}</label>
                                            <input
                                                id="calc-qty"
                                                type="number"
                                                inputMode="numeric"
                                                min={1}
                                                max={APPAREL_QTY_MAX}
                                                value={sel.apparelQty || ""}
                                                onChange={(e) => update({ apparelQty: Number(e.target.value) })}
                                                aria-describedby="calc-qty-hint"
                                                className="w-32 rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-base text-white"
                                            />
                                            <p id="calc-qty-hint" className="mt-2 text-xs text-white/60">{t.sztukHint}</p>
                                        </div>
                                    </>
                                )}

                                {sel.service === "social" && (
                                    <Group label={t.ilePostow} cols="grid-cols-1">
                                        {(["4", "8", "12+"] as const).map((k) => (
                                            <Choice key={k} active={sel.socialPosts === k} title={t.posts[k][0]} desc={t.posts[k][1]} onClick={() => update({ socialPosts: k })} />
                                        ))}
                                    </Group>
                                )}

                                <button
                                    type="button"
                                    disabled={!price}
                                    onClick={() => setShowPrice(true)}
                                    className="w-full btn-gold py-3.5 font-bold flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    {t.zobacz} <ArrowRight size={16} aria-hidden="true" />
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {step === 3 && price && (
                        <motion.div key="step3" variants={stepVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.25 }}>
                            <button type="button" onClick={() => setShowPrice(false)} className="inline-flex min-h-[44px] items-center gap-1.5 text-white/60 hover:text-white text-sm mb-4 transition-colors">
                                <ArrowLeft size={13} aria-hidden="true" /> {t.zmien}
                            </button>
                            <p className="text-white/60 text-xs uppercase tracking-widest mb-2">{t.krok(3)}</p>
                            <h2 className="text-2xl md:text-3xl font-bold text-white mb-8">{t.termin}</h2>

                            <div className="grid gap-2 mb-8">
                                {(["standard", "express"] as const).map((k) => (
                                    <button
                                        key={k}
                                        type="button"
                                        aria-pressed={sel.timeline === k}
                                        onClick={() => update({ timeline: k })}
                                        className={`w-full p-4 rounded-xl border text-left transition-colors ${sel.timeline === k ? "border-gold bg-gold/10" : "border-white/10 hover:border-white/30"}`}
                                    >
                                        <span className="font-bold text-white flex items-center gap-2">
                                            {t.timelines[k][0]}
                                            {k === "express" && <Zap size={12} className="text-gold" aria-hidden="true" />}
                                        </span>
                                        <span className="text-white/60 text-xs">{t.timelines[k][1]} · {t.timelines[k][2]}</span>
                                    </button>
                                ))}
                            </div>

                            <div className="rounded-2xl border border-gold/30 bg-gold/5 p-6 mb-6" aria-live="polite">
                                <p className="text-white/60 text-xs uppercase tracking-widest mb-2">{price.exact ? t.dokladna : t.orient}</p>
                                <p className="text-4xl font-black text-gold" style={{ fontFamily: "var(--font-ava-meridian)" }}>
                                    {price.exact
                                        ? money(price.low)
                                        : price.low === price.high
                                          ? `${t.od} ${money(price.low)}`
                                          : `${price.low.toLocaleString(t.liczby)} – ${money(price.high)}`}
                                </p>
                                <p className="text-white/80 text-sm mt-2">{summary()}</p>
                                <p className="text-white/60 text-xs mt-2">{price.exact ? t.finalnaDokladna : t.finalna}</p>
                                {(withPrint || sel.service === "odziez") && <p className="text-white/60 text-xs mt-2">{t.dostawa}</p>}
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3">
                                {inCart && (
                                    <Link href="/druk#pakiety" className="btn-gold flex-1 py-3.5 font-bold text-center flex items-center justify-center gap-2">
                                        {t.koszyk} <ArrowRight size={16} aria-hidden="true" />
                                    </Link>
                                )}
                                <Link
                                    href={formHref}
                                    className={inCart
                                        ? "flex-1 py-3.5 rounded-full border border-gold/40 text-white hover:border-gold transition-colors font-semibold text-sm text-center"
                                        : "btn-gold flex-1 py-3.5 font-bold text-center flex items-center justify-center gap-2"}
                                >
                                    {t.wyslij}
                                </Link>
                                <button type="button" onClick={reset} className="flex-1 py-3.5 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/40 transition-colors font-semibold text-sm">
                                    {t.odNowa}
                                </button>
                            </div>

                            <p className="text-center text-white/60 text-xs mt-6 flex items-center justify-center gap-1.5">
                                <CheckCircle2 size={12} className="text-green-500/60" aria-hidden="true" />
                                {t.stopka}
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

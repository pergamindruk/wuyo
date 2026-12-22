"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";

/**
 * Prawa kolumna hero: wideo z lewitującą bluzą (8 s w pętli, bez dźwięku).
 * "use client", bo wideo montujemy dopiero na szerokim ekranie (xl, 1280 px):
 * na telefonie i tablecie hero nie ma prawej kolumny, a sam ukryty <video autoPlay>
 * i tak pobrałby ~0,7 MB. Przy prefers-reduced-motion zamiast filmu stoi pierwsza klatka.
 * Maska radialna rozpuszcza krawędzie, żeby czerń filmu zlała się z tłem sekcji.
 */
const DESKTOP = "(min-width: 1280px)";
const REDUCE = "(prefers-reduced-motion: reduce)";

function subscribe(cb: () => void) {
    const a = window.matchMedia(DESKTOP);
    const b = window.matchMedia(REDUCE);
    a.addEventListener("change", cb);
    b.addEventListener("change", cb);
    return () => {
        a.removeEventListener("change", cb);
        b.removeEventListener("change", cb);
    };
}

function snapshot(): "none" | "video" | "still" {
    if (!window.matchMedia(DESKTOP).matches) return "none";
    return window.matchMedia(REDUCE).matches ? "still" : "video";
}

// Czerń filmu jest ciemniejsza niż tło hero, więc sama maska zostawiała widoczny prostokąt.
// mix-blend-lighten wycina czarne tło (zostaje jaśniejsze z dwóch), maska dogasza brzegi.
const MASK = "radial-gradient(ellipse 66% 66% at 50% 50%, black 45%, transparent 85%)";

export function HeroHoodie() {
    const mode = useSyncExternalStore(subscribe, snapshot, () => "none" as const);
    if (mode === "none") return null;

    return (
        <div className="relative flex w-full items-center justify-center select-none pointer-events-none">
            {/* Poświata za bluzą: spina czerń filmu z tłem hero */}
            <div aria-hidden className="absolute inset-8 rounded-full bg-gold/[0.07] blur-[90px]" />
            <div
                className="relative aspect-[5/4] w-full max-w-[620px] overflow-hidden mix-blend-lighten"
                style={{ maskImage: MASK, WebkitMaskImage: MASK }}
            >
                {mode === "video" ? (
                    <video
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="auto"
                        poster="/video/hero-hoodie-poster.webp"
                        aria-label="Czarna bluza z nadrukiem Dream Bigger"
                        className="h-full w-full object-cover"
                    >
                        <source src="/video/hero-hoodie.webm" type="video/webm" />
                        <source src="/video/hero-hoodie.mp4" type="video/mp4" />
                    </video>
                ) : (
                    <Image src="/video/hero-hoodie-poster.webp" alt="Czarna bluza z nadrukiem Dream Bigger" fill sizes="620px" className="object-cover" />
                )}
            </div>
        </div>
    );
}

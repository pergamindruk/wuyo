"use client";

import { useEffect } from "react";

/**
 * Zatrzymuje animacje CSS w sekcjach, których nie widać na ekranie.
 *
 * Strona główna ma kilkanaście pętli (ikony, błyski, połyski tekstu). Przeglądarka
 * przeliczała je w każdej klatce, także gdy sekcja była dwa ekrany niżej, a PageSpeed
 * liczył to jako blokadę wątku. Sekcja poza ekranem dostaje atrybut
 * data-poza-ekranem, a CSS (globals.css) pauzuje w niej wszystkie animacje.
 * Bez JavaScriptu wszystko działa jak dawniej, tylko bez pauzy.
 *
 * Wyspa kliencka, bo potrzebuje IntersectionObserver; nic nie renderuje.
 */
export function PauseOffscreenAnimations({ selector = "#main-content section, footer" }: { selector?: string }) {
    useEffect(() => {
        const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));
        if (!elements.length || !("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    const el = entry.target as HTMLElement;
                    if (entry.isIntersecting) el.removeAttribute("data-poza-ekranem");
                    else el.setAttribute("data-poza-ekranem", "");
                }
            },
            // Zapas 200 px: animacja rusza tuż przed wjazdem sekcji, nie w połowie.
            { rootMargin: "200px 0px" },
        );
        elements.forEach((el) => observer.observe(el));
        return () => {
            observer.disconnect();
            elements.forEach((el) => el.removeAttribute("data-poza-ekranem"));
        };
    }, [selector]);

    return null;
}

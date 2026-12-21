"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// WebGL — tylko w przeglądarce, po hydracji. Nie blokuje LCP.
const WebThreads = dynamic(() => import("@/components/ui/web-threads"), { ssr: false, loading: () => null });

// Tylko duży ekran z myszką i bez prośby o ograniczenie ruchu. Na telefonie nitki
// zjadały procesor (PageSpeed: kilka sekund blokady wątku) za dekorację pod przyciskami.
const DESKTOP = "(min-width: 1024px) and (hover: hover) and (prefers-reduced-motion: no-preference)";
const subscribe = (cb: () => void) => {
    const mq = window.matchMedia(DESKTOP);
    mq.addEventListener("change", cb);
    return () => mq.removeEventListener("change", cb);
};
const isDesktop = () => window.matchMedia(DESKTOP).matches;


const START_EVENTS = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;

/**
 * Nitki startują dopiero po pierwszym ruchu myszką, przewinięciu albo klawiszu.
 * Człowiek robi to w ułamku sekundy, a ładowanie strony (i pomiar PageSpeed)
 * nie musi dzielić procesora z shaderem WebGL.
 */
function useFirstInteraction(enabled: boolean) {
    const [ready, setReady] = useState(false);
    useEffect(() => {
        if (!enabled || ready) return;
        const start = () => setReady(true);
        START_EVENTS.forEach((e) => window.addEventListener(e, start, { once: true, passive: true }));
        return () => START_EVENTS.forEach((e) => window.removeEventListener(e, start));
    }, [enabled, ready]);
    return ready;
}

/** Pasma liczone z położenia tekstu hero: górne między logo a nagłówkiem, dolne pod przyciskami. */
function useBands(enabled: boolean, ref: React.RefObject<HTMLDivElement | null>) {
    const [bands, setBands] = useState<{ top: number; bottom: number } | null>(null);
    useEffect(() => {
        const box = ref.current;
        const section = box?.parentElement;
        const text = section?.querySelector("h1")?.parentElement;
        if (!enabled || !section || !text) return;
        const measure = () => {
            const s = section.getBoundingClientRect();
            const t = text.getBoundingClientRect();
            setBands({ top: t.top - s.top, bottom: t.bottom - s.top });
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(section);
        ro.observe(text);
        return () => ro.disconnect();
    }, [enabled, ref]);
    return bands;
}

const THREADS = {
    colors: ["#FFEB52", "#ea8e08"],
    coreColor: "#ffffff",
    threadCount: 3,
    spread: 0.22,
    speed: 0.1,
    frequency: 3.2,
    position: 0.5,
    pinch: 0.72,
    falloff: 0.65,
    opacity: 0.7,
    brightness: 0.8,
    grain: 0,
    dpr: 1.5,
} as const;

export function HeroWebThreads() {
    const desktop = useSyncExternalStore(subscribe, isDesktop, () => false);
    const ready = useFirstInteraction(desktop);
    const ref = useRef<HTMLDivElement>(null);
    const bands = useBands(desktop && ready, ref);

    if (!desktop || !ready) return null;

    // Dwa pasma nitek obramowują tekst: górne biegnie pod logo nad nagłówkiem,
    // dolne pod przyciskami. Oba przechodzą za galerią po prawej (galeria leży wyżej).
    // Lekko pochylone w przeciwne strony, żeby razem dawały wrażenie pętli wokół treści.
    const H = 240;
    return (
        <div ref={ref} className="absolute inset-0 pointer-events-none z-0 overflow-hidden nitki-wejscie" aria-hidden>
            {bands && (
                <>
                    <div className="absolute -inset-x-[10%] rotate-[4deg]" style={{ top: bands.top - H * 0.85, height: H }}>
                        <WebThreads {...THREADS} colors={[...THREADS.colors]} />
                    </div>
                    <div className="absolute -inset-x-[10%] -rotate-[3deg]" style={{ top: bands.bottom - H * 0.05, height: H }}>
                        <WebThreads {...THREADS} colors={[...THREADS.colors]} speed={0.08} />
                    </div>
                </>
            )}
        </div>
    );
}

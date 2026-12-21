"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import type { ThreadsMask } from "@/components/ui/web-threads";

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

// Desktop: znikają pod tekstem po lewej.
const MASK_DESKTOP: ThreadsMask = { axis: "x", from: 0.38, to: 0.62 };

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

export function HeroWebThreads() {
    const desktop = useSyncExternalStore(subscribe, isDesktop, () => false);
    const ready = useFirstInteraction(desktop);

    if (!desktop || !ready) return null;

    return (
        <div className="absolute inset-0 pointer-events-none z-0 nitki-wejscie" aria-hidden>
            <WebThreads
                colors={["#FFEB52", "#ea8e08"]}
                coreColor="#ffffff"
                threadCount={3}
                spread={0.14}
                speed={0.1}
                frequency={3.8}
                position={0.43}
                pinch={0.72}
                falloff={0.65}
                opacity={0.65}
                brightness={0.75}
                grain={0}
                dpr={1.5}
                mask={MASK_DESKTOP}
            />
        </div>
    );
}

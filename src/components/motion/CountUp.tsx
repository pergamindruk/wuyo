"use client";

import { useEffect, useRef } from "react";
import { formatPln } from "@/data/offer";

/**
 * Cena, która raz odlicza od zera, gdy wjedzie na ekran.
 * Serwer i Google widzą od razu właściwą kwotę; odliczanie zmienia tylko tekst
 * w przeglądarce (bez re-renderów Reacta). Przy prefers-reduced-motion stoi.
 */
export function CountUp({ grosze, className = "" }: { grosze: number; className?: string }) {
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || !("IntersectionObserver" in window)) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let frame = 0;
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                obs.disconnect();
                const start = performance.now();
                const DUR = 900;
                const step = (now: number) => {
                    const t = Math.min(1, (now - start) / DUR);
                    const eased = 1 - Math.pow(1 - t, 3);
                    el.textContent = t < 1 ? formatPln(Math.round((grosze * eased) / 100) * 100) : formatPln(grosze);
                    if (t < 1) frame = requestAnimationFrame(step);
                };
                frame = requestAnimationFrame(step);
            },
            { rootMargin: "-40px" },
        );
        obs.observe(el);
        return () => {
            obs.disconnect();
            if (frame) cancelAnimationFrame(frame);
        };
    }, [grosze]);

    return (
        <span ref={ref} className={`tabular-nums ${className}`}>
            {formatPln(grosze)}
        </span>
    );
}

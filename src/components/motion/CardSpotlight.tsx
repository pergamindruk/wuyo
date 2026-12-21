"use client";

import { useEffect } from "react";

const SEL = ".pricing-card, .glass-card, [data-spot]";

/**
 * Karty za kursorem: lekkie pochylenie 3D i światło w miejscu wskaźnika.
 * Jeden nasłuch na całą stronę; ustawia tylko zmienne CSS na karcie pod kursorem
 * (bez re-renderów Reacta), raz na klatkę. Działa wyłącznie z myszką (hover: hover)
 * i bez prefers-reduced-motion. Nic nie renderuje.
 */
export function CardSpotlight() {
    useEffect(() => {
        if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let target: HTMLElement | null = null;
        let frame = 0;
        let x = 0;
        let y = 0;

        const reset = (el: HTMLElement) => {
            el.classList.remove("is-spot");
            for (const p of ["--spot-x", "--spot-y", "--tilt-x", "--tilt-y"]) el.style.removeProperty(p);
        };
        const apply = () => {
            frame = 0;
            if (!target) return;
            const r = target.getBoundingClientRect();
            const px = Math.min(1, Math.max(0, (x - r.left) / r.width));
            const py = Math.min(1, Math.max(0, (y - r.top) / r.height));
            target.style.setProperty("--spot-x", `${(px * 100).toFixed(1)}%`);
            target.style.setProperty("--spot-y", `${(py * 100).toFixed(1)}%`);
            target.style.setProperty("--tilt-x", `${((0.5 - py) * 5).toFixed(2)}deg`);
            target.style.setProperty("--tilt-y", `${((px - 0.5) * 5).toFixed(2)}deg`);
            target.classList.add("is-spot");
        };
        const onMove = (e: PointerEvent) => {
            const el = (e.target instanceof Element ? e.target.closest(SEL) : null) as HTMLElement | null;
            if (target && target !== el) reset(target);
            target = el;
            if (!el) return;
            x = e.clientX;
            y = e.clientY;
            if (!frame) frame = requestAnimationFrame(apply);
        };
        const onLeave = () => {
            if (target) reset(target);
            target = null;
        };

        document.addEventListener("pointermove", onMove, { passive: true });
        document.documentElement.addEventListener("pointerleave", onLeave);
        return () => {
            document.removeEventListener("pointermove", onMove);
            document.documentElement.removeEventListener("pointerleave", onLeave);
            if (frame) cancelAnimationFrame(frame);
            if (target) reset(target);
        };
    }, []);

    return null;
}

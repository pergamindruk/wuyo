"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Złote kreski krążące po orbitach wokół logo, tekstu hero i galerii realizacji.
 *
 * Zastępuje dawne nitki WebGL. Kształty orbit liczę raz z położenia elementów
 * (ResizeObserver, nie w każdej klatce). Ruch to wyłącznie CSS: biegnący odcinek
 * (stroke-dashoffset) i lekkie „oddychanie” grupy (transform). Bez JS na klatkę.
 * Poza ekranem animacje stają (PauseOffscreenAnimations), przy ograniczeniu ruchu
 * linie stoją (globals.css, blok „orbity hero”).
 *
 * Galeria jest szukana po atrybucie data-orbit="galeria". Gdy jej nie widać
 * (telefon, tablet), zostają 2 orbity wokół nagłówka.
 */

type Box = { x: number; y: number; w: number; h: number };
type Orbit = { d: string; speed: number; dash: number; width: number; base: number; delay: number; reverse?: boolean };
type Layout = { w: number; h: number; orbits: Orbit[] };

const union = (...b: Box[]): Box => {
    const x = Math.min(...b.map((v) => v.x));
    const y = Math.min(...b.map((v) => v.y));
    const r = Math.max(...b.map((v) => v.x + v.w));
    const bo = Math.max(...b.map((v) => v.y + v.h));
    return { x, y, w: r - x, h: bo - y };
};

/** Elipsa jako ścieżka (dwa łuki), obrócona o `deg` wokół środka. */
function ellipse(c: Box, padX: number, padY: number, deg: number) {
    const cx = c.x + c.w / 2;
    const cy = c.y + c.h / 2;
    const rx = c.w / 2 + padX;
    const ry = c.h / 2 + padY;
    const a = (deg * Math.PI) / 180;
    const p = (t: number) => {
        const ex = rx * Math.cos(t);
        const ey = ry * Math.sin(t);
        return `${(cx + ex * Math.cos(a) - ey * Math.sin(a)).toFixed(1)} ${(cy + ex * Math.sin(a) + ey * Math.cos(a)).toFixed(1)}`;
    };
    return `M ${p(0)} A ${rx.toFixed(1)} ${ry.toFixed(1)} ${deg} 1 1 ${p(Math.PI)} A ${rx.toFixed(1)} ${ry.toFixed(1)} ${deg} 1 1 ${p(0)} Z`;
}

/** Pętla „ósemka”: oplata tekst z lewej i galerię z prawej, krzyżuje się między nimi. */
function figureEight(t: Box, g: Box) {
    const mx = (t.x + t.w + g.x) / 2;
    const my = (Math.min(t.y, g.y) + Math.max(t.y + t.h, g.y + g.h)) / 2;
    const lx = t.x - 70;
    const rx = g.x + g.w + 60;
    const top = Math.min(t.y, g.y) - 70;
    const bot = Math.max(t.y + t.h, g.y + g.h) + 50;
    return [
        `M ${mx} ${my}`,
        `C ${mx - 120} ${top + 40}, ${lx + 60} ${top}, ${lx} ${my - 60}`,
        `C ${lx - 30} ${my + 80}, ${mx - 160} ${bot}, ${mx} ${my}`,
        `C ${mx + 160} ${top}, ${rx + 30} ${top + 60}, ${rx} ${my}`,
        `C ${rx - 20} ${bot + 20}, ${mx + 120} ${bot - 30}, ${mx} ${my}`,
        "Z",
    ].join(" ");
}

function measure(section: HTMLElement, logoCache: { current: Box | null }): Layout | null {
    const s = section.getBoundingClientRect();
    const rel = (r: DOMRect): Box => ({ x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height });
    const h1 = section.querySelector("h1");
    const text = h1?.parentElement;
    if (!h1 || !text) return null;
    const T = rel(text.getBoundingClientRect());
    const H = rel(h1.getBoundingClientRect());

    // Logo jest w stałym pasku nawigacji: mierzę je tylko przy stronie przewiniętej na samą górę,
    // bo potem pasek się zmniejsza.
    if (window.scrollY < 20) {
        const logo = document.querySelector<HTMLElement>("header img, nav img");
        if (logo) {
            const r = logo.getBoundingClientRect();
            logoCache.current = { x: r.left - s.left - window.scrollX, y: r.top + window.scrollY - (s.top + window.scrollY), w: r.width, h: r.height };
        }
    }
    const L = logoCache.current;

    const gEl = section.querySelector<HTMLElement>('[data-orbit="galeria"]');
    const gVisible = gEl && gEl.offsetParent !== null && gEl.getBoundingClientRect().width > 0;

    if (!gVisible) {
        // Telefon i tablet: 2 lekkie orbity wokół nagłówka.
        return {
            w: s.width,
            h: s.height,
            orbits: [
                { d: ellipse(H, 26, 30, -7), speed: 26, dash: 120, width: 1.2, base: 0.14, delay: 0 },
                { d: ellipse(H, 48, 58, 5), speed: 34, dash: 80, width: 0.8, base: 0.08, delay: -9, reverse: true },
            ],
        };
    }

    const G = rel(gEl!.getBoundingClientRect());
    const LT = L ? union(L, T) : T;
    const all = union(LT, G);
    return {
        w: s.width,
        h: s.height,
        orbits: [
            // Wokół logo i tekstu.
            { d: ellipse(LT, 70, 46, -9), speed: 30, dash: 110, width: 1.4, base: 0.12, delay: 0 },
            // Wokół galerii.
            { d: ellipse(G, 48, 26, 7), speed: 24, dash: 90, width: 1.2, base: 0.1, delay: -6, reverse: true },
            // Wielka orbita wokół wszystkiego.
            { d: ellipse(all, 40, 20, -3), speed: 46, dash: 70, width: 0.9, base: 0.07, delay: -14 },
            // Ósemka oplatająca tekst i galerię.
            { d: figureEight(T, G), speed: 38, dash: 60, width: 1, base: 0.06, delay: -20, reverse: true },
        ],
    };
}

export function HeroOrbits() {
    const ref = useRef<SVGSVGElement>(null);
    const logoCache = useRef<Box | null>(null);
    const [layout, setLayout] = useState<Layout | null>(null);

    useEffect(() => {
        const section = ref.current?.closest("section");
        if (!section) return;
        let raf = 0;
        const update = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => setLayout(measure(section, logoCache)));
        };
        const ro = new ResizeObserver(update);
        ro.observe(section);
        const gallery = section.querySelector('[data-orbit="galeria"]');
        if (gallery) ro.observe(gallery);
        // Czcionki zmieniają wysokość nagłówka po załadowaniu.
        document.fonts?.ready.then(update).catch(() => {});
        update();
        return () => {
            ro.disconnect();
            cancelAnimationFrame(raf);
        };
    }, []);

    return (
        <svg
            ref={ref}
            className="orbity-hero absolute inset-0 z-[2] h-full w-full pointer-events-none"
            viewBox={layout ? `0 0 ${layout.w} ${layout.h}` : "0 0 1 1"}
            preserveAspectRatio="none"
            aria-hidden
        >
            <defs>
                <linearGradient id="orbita-zloto" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFEB52" />
                    <stop offset="100%" stopColor="#ea8e08" />
                </linearGradient>
            </defs>
            {layout && (
                <g className="orbity-oddech">
                    {layout.orbits.map((o, i) => (
                        <g key={i}>
                            {/* Stały, ledwo widoczny tor */}
                            <path d={o.d} fill="none" stroke="#FFEB52" strokeOpacity={o.base * 1.6} strokeWidth={o.width * 0.6} />
                            {/* Poświata pod biegnącym odcinkiem */}
                            <path
                                d={o.d}
                                pathLength={1000}
                                fill="none"
                                stroke="#FFEB52"
                                strokeOpacity={0.16}
                                strokeWidth={o.width * 5}
                                strokeLinecap="round"
                                strokeDasharray={`${o.dash} ${1000 - o.dash}`}
                                className={o.reverse ? "orbita-bieg orbita-wstecz" : "orbita-bieg"}
                                style={{ animationDuration: `${o.speed}s`, animationDelay: `${o.delay}s` }}
                            />
                            {/* Biegnący odcinek */}
                            <path
                                d={o.d}
                                pathLength={1000}
                                fill="none"
                                stroke="url(#orbita-zloto)"
                                strokeOpacity={0.85}
                                strokeWidth={o.width}
                                strokeLinecap="round"
                                strokeDasharray={`${o.dash} ${1000 - o.dash}`}
                                className={o.reverse ? "orbita-bieg orbita-wstecz" : "orbita-bieg"}
                                style={{ animationDuration: `${o.speed}s`, animationDelay: `${o.delay}s` }}
                            />
                            {/* Drugi, krótszy odcinek na tej samej orbicie, po przeciwnej stronie */}
                            <path
                                d={o.d}
                                pathLength={1000}
                                fill="none"
                                stroke="url(#orbita-zloto)"
                                strokeOpacity={0.5}
                                strokeWidth={o.width * 0.8}
                                strokeLinecap="round"
                                strokeDasharray={`${Math.round(o.dash * 0.4)} ${1000 - Math.round(o.dash * 0.4)}`}
                                className={o.reverse ? "orbita-bieg orbita-wstecz" : "orbita-bieg"}
                                style={{ animationDuration: `${o.speed}s`, animationDelay: `${o.delay - o.speed / 2}s` }}
                            />
                        </g>
                    ))}
                </g>
            )}
        </svg>
    );
}

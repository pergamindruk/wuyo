"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * Prawa kolumna hero (od xl): bluza i koszulka, przed nimi wizytówki i vouchery, dookoła naklejki
 * i złoty pierścień światła (tył za ubraniami, przód przed nimi, po pierścieniu biegnie błysk).
 * Rzeczy wlatują po kolei, potem wolno się unoszą; na laminowanych kartach co chwilę przesuwa się połysk.
 *
 * "use client" tylko dla paralaksy: ruch myszy wpisuje dwie zmienne CSS (--px, --py) raz na klatkę,
 * każda warstwa przesuwa się o swoją głębokość. Reszta to CSS (transform, opacity).
 * Komponent stoi w kolumnie widocznej od xl, obrazki ładują się leniwie, więc telefon ich nie pobiera.
 * Przy prefers-reduced-motion wszystko stoi.
 */
type Item = {
    src: string;
    w: number;
    h: number;
    alt: string;
    left: number;
    top: number;
    width: number;
    rot: number;
    depth: number;
    z: string;
    shine?: boolean;
};

// Spokojny układ jak w pierwszej wersji: ubrania na górze, pod nimi rząd kart
// (trzy wizytówki i dwa vouchery, każda osobno), na dole naklejki jedna obok drugiej.
const ITEMS: Item[] = [
    { src: "/hero/koszulka.webp", w: 831, h: 940, alt: "Czarna koszulka z nadrukiem Twój nadruk", left: 47, top: 2, width: 46, rot: 3, depth: 0.6, z: "z-10" },
    { src: "/hero/bluza.webp", w: 868, h: 1000, alt: "Czarna bluza z kapturem z nadrukiem Twój nadruk", left: 7, top: 0, width: 50, rot: -2, depth: 0.9, z: "z-20" },
    { src: "/hero/wizytowka-1.webp", w: 560, h: 423, alt: "Wizytówki WUYO, laminowane", left: 0, top: 61, width: 18, rot: -6, depth: 1.3, z: "z-40", shine: true },
    { src: "/hero/wizytowka-2.webp", w: 560, h: 373, alt: "", left: 19.5, top: 63, width: 19, rot: -2, depth: 1.3, z: "z-40", shine: true },
    { src: "/hero/wizytowka-3.webp", w: 560, h: 435, alt: "", left: 40, top: 61, width: 17, rot: 4, depth: 1.3, z: "z-40", shine: true },
    { src: "/hero/voucher.webp", w: 640, h: 368, alt: "Vouchery podarunkowe WUYO, laminowane", left: 58.5, top: 62, width: 20, rot: -4, depth: 1.3, z: "z-40", shine: true },
    { src: "/hero/voucher.webp", w: 640, h: 368, alt: "", left: 80, top: 64, width: 20, rot: 3, depth: 1.3, z: "z-40", shine: true },
    { src: "/hero/naklejka-2.webp", w: 300, h: 198, alt: "Naklejki z nadrukiem", left: 0.5, top: 84, width: 10.5, rot: -5, depth: 1.6, z: "z-40" },
    { src: "/hero/naklejka-7.webp", w: 300, h: 300, alt: "", left: 12.9, top: 86, width: 9, rot: 5, depth: 1.6, z: "z-40" },
    { src: "/hero/naklejka-4.webp", w: 265, h: 300, alt: "", left: 25.3, top: 84, width: 9, rot: -5, depth: 1.6, z: "z-40" },
    { src: "/hero/naklejka-5.webp", w: 300, h: 237, alt: "", left: 37.7, top: 86, width: 10.5, rot: 5, depth: 1.6, z: "z-40" },
    { src: "/hero/naklejka-1.webp", w: 299, h: 300, alt: "", left: 50.1, top: 84, width: 9, rot: -5, depth: 1.6, z: "z-40" },
    { src: "/hero/naklejka-8.webp", w: 207, h: 300, alt: "", left: 62.5, top: 86, width: 9, rot: 5, depth: 1.6, z: "z-40" },
    { src: "/hero/naklejka-3.webp", w: 298, h: 300, alt: "", left: 74.9, top: 84, width: 9, rot: -5, depth: 1.6, z: "z-40" },
    { src: "/hero/naklejka-6.webp", w: 300, h: 123, alt: "", left: 87.3, top: 86, width: 13, rot: 5, depth: 1.6, z: "z-40" },
];

function Ring({ half }: { half: "back" | "front" }) {
    const id = `pierscien-${half}`;
    return (
        <svg className={`hero-pierscien absolute inset-0 h-full w-full ${half === "back" ? "z-0" : "z-30"}`} viewBox="0 0 100 108" fill="none" aria-hidden>
            <defs>
                <clipPath id={id}>
                    {half === "back" ? <rect x="-20" y="-20" width="140" height="68" /> : <rect x="-20" y="48" width="140" height="80" />}
                </clipPath>
                <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#ffeb52" stopOpacity="0.2" />
                    <stop offset="0.45" stopColor="#ffd23f" stopOpacity="0.95" />
                    <stop offset="1" stopColor="#ea8e08" stopOpacity="0.35" />
                </linearGradient>
            </defs>
            <g transform="rotate(-8 50 48)" clipPath={`url(#${id})`}>
                <ellipse cx="50" cy="48" rx="56" ry="14" stroke={`url(#${id}-g)`} strokeWidth="0.6" />
                <ellipse className="hero-pierscien-blysk" cx="50" cy="48" rx="56" ry="14" stroke="#fff6c2" strokeWidth="1.1" strokeLinecap="round" pathLength={100} strokeDasharray="8 92" />
            </g>
        </svg>
    );
}

export function HeroProducts() {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let raf = 0;
        let x = 0;
        let y = 0;
        const onMove = (e: PointerEvent) => {
            x = (e.clientX / window.innerWidth) * 2 - 1;
            y = (e.clientY / window.innerHeight) * 2 - 1;
            if (raf) return;
            raf = requestAnimationFrame(() => {
                raf = 0;
                el.style.setProperty("--px", x.toFixed(3));
                el.style.setProperty("--py", y.toFixed(3));
            });
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        return () => {
            window.removeEventListener("pointermove", onMove);
            if (raf) cancelAnimationFrame(raf);
        };
    }, []);

    return (
        <div ref={ref} className="hero-scena relative w-full max-w-[740px] aspect-[100/108] select-none pointer-events-none">
            {/* Ciepła poświata od podłoża pod ubraniami */}
            <div className="absolute left-[8%] right-[4%] top-[42%] h-[24%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(234,142,8,0.3),transparent)] blur-xl" aria-hidden />
            <Ring half="back" />
            {ITEMS.map((it, i) => (
                <div
                    key={it.src}
                    className={`absolute ${it.z}`}
                    style={{ left: `${it.left}%`, top: `${it.top}%`, width: `${it.width}%`, rotate: `${it.rot}deg` }}
                >
                    <div className="hero-glebia" style={{ "--d": it.depth } as React.CSSProperties}>
                        <div className="hero-wlot" style={{ animationDelay: `${0.25 + i * 0.09}s` }}>
                            <div className="hero-unosi relative" style={{ animationDelay: `${-i * 0.8}s`, animationDuration: `${6 + (i % 4)}s` }}>
                                <Image
                                    src={it.src}
                                    alt={it.alt}
                                    width={it.w}
                                    height={it.h}
                                    sizes={`${Math.round(it.width * 7.4 * 1.15)}px`}
                                    quality={90}
                                    className="h-auto w-full drop-shadow-[0_20px_22px_rgba(0,0,0,0.55)]"
                                />
                                {it.shine && (
                                    <span
                                        className="hero-polysk"
                                        style={{ maskImage: `url(${it.src})`, WebkitMaskImage: `url(${it.src})`, animationDelay: `${2 + i * 0.7}s` }}
                                        aria-hidden
                                    />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
            <Ring half="front" />
            {/* Wiązka z lewej góry, tak pada światło na ubraniach */}
            <div className="hero-swiatlo-wiazka z-50" aria-hidden />
        </div>
    );
}

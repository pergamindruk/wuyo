"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/**
 * Prawa kolumna hero (od xl), układ jak na zdjęciu wyjściowym: bluza i koszulka, pod nimi wizytówki, vouchery i naklejki.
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

// Układ jak na zdjęciu wyjściowym (xd.jpeg): bluza i koszulka obok siebie, pod nimi na „podłodze”
// wizytówki w wachlarzu po lewej, dwa vouchery na środku, naklejki w kupce po prawej.
// left/width w % szerokości sceny, top w % wysokości (scena 3:2).
const ITEMS: Item[] = [
    { src: "/hero/bluza.webp", w: 868, h: 1000, alt: "Czarna bluza z kapturem z nadrukiem Twój nadruk", left: 12, top: 9, width: 39.5, rot: 0, depth: 0.7, z: "z-20" },
    { src: "/hero/koszulka.webp", w: 831, h: 940, alt: "Czarna koszulka z nadrukiem Twój nadruk", left: 52, top: 14.5, width: 36.5, rot: 0, depth: 0.6, z: "z-10" },
    { src: "/hero/wizytowka-1.webp", w: 560, h: 423, alt: "Wizytówki WUYO, laminowane", left: 12, top: 80, width: 14, rot: -10, depth: 1.2, z: "z-40", shine: true },
    { src: "/hero/wizytowka-2.webp", w: 560, h: 373, alt: "", left: 21.5, top: 82.5, width: 15, rot: -3, depth: 1.25, z: "z-40", shine: true },
    { src: "/hero/wizytowka-3.webp", w: 560, h: 435, alt: "", left: 32.5, top: 80, width: 13, rot: 5, depth: 1.3, z: "z-40", shine: true },
    { src: "/hero/voucher.webp", w: 640, h: 368, alt: "Vouchery podarunkowe WUYO, laminowane", left: 47, top: 79, width: 17, rot: -7, depth: 1.25, z: "z-40", shine: true },
    { src: "/hero/voucher.webp", w: 640, h: 368, alt: "", left: 50.5, top: 86, width: 17, rot: 2, depth: 1.3, z: "z-40", shine: true },
    { src: "/hero/naklejka-7.webp", w: 300, h: 300, alt: "Naklejki z nadrukiem", left: 68, top: 79, width: 5.5, rot: -8, depth: 1.3, z: "z-40" },
    { src: "/hero/naklejka-2.webp", w: 300, h: 198, alt: "", left: 74, top: 78, width: 7.5, rot: -6, depth: 1.3, z: "z-40" },
    { src: "/hero/naklejka-3.webp", w: 298, h: 300, alt: "", left: 82, top: 79.5, width: 5.5, rot: 8, depth: 1.3, z: "z-40" },
    { src: "/hero/naklejka-4.webp", w: 265, h: 300, alt: "", left: 67.5, top: 87, width: 5.5, rot: 6, depth: 1.35, z: "z-40" },
    { src: "/hero/naklejka-5.webp", w: 300, h: 237, alt: "", left: 73.5, top: 87, width: 7.5, rot: -4, depth: 1.35, z: "z-40" },
    { src: "/hero/naklejka-1.webp", w: 299, h: 300, alt: "", left: 81.5, top: 87.5, width: 5.5, rot: 10, depth: 1.35, z: "z-40" },
    { src: "/hero/naklejka-8.webp", w: 207, h: 300, alt: "", left: 87.5, top: 83, width: 4.5, rot: -6, depth: 1.4, z: "z-40" },
    { src: "/hero/naklejka-6.webp", w: 300, h: 123, alt: "", left: 75, top: 95, width: 9, rot: 3, depth: 1.4, z: "z-40" },
];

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
        <div ref={ref} className="hero-scena relative w-[118%] max-w-[900px] shrink-0 aspect-[3/2] select-none pointer-events-none">
            {/* Ciepła poświata od podłoża pod ubraniami */}
            <div className="absolute left-[8%] right-[4%] top-[66%] h-[30%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(234,142,8,0.3),transparent)] blur-xl" aria-hidden />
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
            {/* Wiązka z lewej góry, tak pada światło na ubraniach */}
            <div className="hero-swiatlo-wiazka z-50" aria-hidden />
        </div>
    );
}

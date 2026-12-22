import Image from "next/image";

/**
 * Prawa kolumna hero (od xl), wg wizualizacji: bluza i koszulka na środku, z przodu wizytówki,
 * vouchery i naklejki, dookoła złoty pierścień światła. Tył pierścienia idzie za ubraniami,
 * przód przed nimi, a po pierścieniu biegnie jasny błysk. Rzeczy wolno się unoszą.
 * Światło (wiązka) pada z lewej góry, tak jak odbicia na ubraniach.
 * Wycięcia z /public/hero mają przezroczyste tło, więc złote nitki z tła chowają się za ubraniami.
 * Bez JavaScriptu: tylko CSS (transform, opacity, stroke-dashoffset), stop przy prefers-reduced-motion.
 */
type Item = { src: string; w: number; h: number; alt: string; style: React.CSSProperties; z: string; delay: string; sizes: string };

const ITEMS: Item[] = [
    { src: "/hero/koszulka.webp", w: 902, h: 1032, alt: "Czarna koszulka z nadrukiem", z: "z-10", delay: "-2s", sizes: "340px", style: { left: "50%", top: "9%", width: "47%", rotate: "4deg" } },
    { src: "/hero/bluza.webp", w: 996, h: 1133, alt: "Czarna bluza z kapturem z nadrukiem", z: "z-20", delay: "0s", sizes: "400px", style: { left: "8%", top: "3%", width: "55%", rotate: "-3deg" } },
    { src: "/hero/wizytowki.webp", w: 852, h: 211, alt: "Wizytówki laminowane WUYO", z: "z-40", delay: "-4s", sizes: "420px", style: { left: "-7%", top: "72%", width: "58%", rotate: "-7deg" } },
    { src: "/hero/vouchery.webp", w: 473, h: 235, alt: "Vouchery podarunkowe", z: "z-40", delay: "-1s", sizes: "260px", style: { left: "41%", top: "79%", width: "34%", rotate: "5deg" } },
    { src: "/hero/naklejki.webp", w: 469, h: 204, alt: "Naklejki z nadrukiem", z: "z-40", delay: "-3s", sizes: "270px", style: { left: "68%", top: "63%", width: "35%", rotate: "-5deg" } },
];

function Ring({ half }: { half: "back" | "front" }) {
    const id = `pierscien-${half}`;
    return (
        <svg className={`hero-pierscien absolute inset-0 h-full w-full ${half === "back" ? "z-0" : "z-30"}`} viewBox="0 0 100 86" fill="none" aria-hidden>
            <defs>
                <clipPath id={id}>
                    {half === "back" ? <rect x="-10" y="-10" width="120" height="62" /> : <rect x="-10" y="52" width="120" height="60" />}
                </clipPath>
                <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#ffeb52" stopOpacity="0.15" />
                    <stop offset="0.5" stopColor="#ffd23f" stopOpacity="0.85" />
                    <stop offset="1" stopColor="#ea8e08" stopOpacity="0.3" />
                </linearGradient>
            </defs>
            <g transform="rotate(-9 52 52)" clipPath={`url(#${id})`}>
                <ellipse cx="52" cy="52" rx="56" ry="17" stroke={`url(#${id}-g)`} strokeWidth="0.6" />
                <ellipse className="hero-pierscien-blysk" cx="52" cy="52" rx="56" ry="17" stroke="#fff6c2" strokeWidth="1" strokeLinecap="round" pathLength={100} strokeDasharray="9 91" />
            </g>
        </svg>
    );
}

export function HeroProducts() {
    return (
        <div className="relative w-full max-w-[720px] aspect-[100/86] select-none pointer-events-none">
            {/* Ciepła poświata od podłoża pod ubraniami */}
            <div className="absolute left-[10%] right-[6%] top-[58%] h-[30%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(234,142,8,0.28),transparent)] blur-xl" aria-hidden />
            <Ring half="back" />
            {ITEMS.map((it) => (
                <div key={it.src} className={`absolute ${it.z}`} style={it.style}>
                    <div className="hero-unosi" style={{ animationDelay: it.delay }}>
                        <Image src={it.src} alt={it.alt} width={it.w} height={it.h} sizes={it.sizes} quality={90} className="h-auto w-full drop-shadow-[0_18px_24px_rgba(0,0,0,0.6)]" />
                    </div>
                </div>
            ))}
            <Ring half="front" />
            {/* Wiązka z lewej góry, jak światło na zdjęciu ubrań */}
            <div className="hero-swiatlo-wiazka z-50" aria-hidden />
        </div>
    );
}

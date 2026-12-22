/**
 * Szew po bokach strony: złota przerywana nić dorysowuje się w dół razem z przewijaniem,
 * igła jedzie na jej końcu, co kawałek ścieg w kształcie krzyżyka.
 * Bez JavaScriptu: animacja przypięta do przewijania (animation-timeline: scroll()).
 * Przeglądarki bez tej funkcji i prefers-reduced-motion dostają gotowy, nieruchomy szew.
 * Tylko szeroki ekran z myszką, żeby nie wchodził na treść.
 */
function Seam({ side }: { side: "left" | "right" }) {
    return (
        <div className={`szew szew-${side}`}>
            <span className="szew-slad" />
            <span className="szew-nic" />
            <span className="szew-igla-tor">
                <svg className="szew-igla" width="14" height="46" viewBox="0 0 14 46" fill="none">
                    <path d="M7 0.5c1.6 0 2.4 1.2 2.4 3v30L7 45.5 4.6 33.5v-30c0-1.8.8-3 2.4-3z" fill="#e8e3d6" />
                    <ellipse cx="7" cy="6" rx="1" ry="2.6" fill="#0b0b0d" />
                    <path d="M7 3.5C2 8 2 15 7 18" stroke="#FFEB52" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
            </span>
        </div>
    );
}

export function SideStitch() {
    return (
        <div className="szew-boki" aria-hidden>
            <Seam side="left" />
            <Seam side="right" />
        </div>
    );
}

/**
 * Ozdobnik drukarski w tle sekcji: wolno obracający się znacznik pasowania
 * i trzy kropki CMYK, które dryfują. Kilka elementów, tylko transform/opacity.
 * Rodzic musi mieć position: relative. Pętle stoją poza ekranem (data-poza-ekranem)
 * i przy prefers-reduced-motion. Serwerowy, bez JavaScriptu.
 */
export function PrintDecor({ side = "right", top = "top-10", className = "" }: { side?: "left" | "right"; top?: string; className?: string }) {
    const pos = side === "right" ? "right-4 md:right-10" : "left-4 md:left-10";
    return (
        <div className={`print-decor pointer-events-none absolute ${top} ${pos} z-0 hidden sm:block ${className}`} aria-hidden>
            <svg className="print-reg" width="64" height="64" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="18" stroke="currentColor" strokeWidth="1.2" />
                <circle cx="32" cy="32" r="8" stroke="currentColor" strokeWidth="1.2" />
                <path d="M32 2v60M2 32h60" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <span className="print-dot print-dot-c" />
            <span className="print-dot print-dot-m" />
            <span className="print-dot print-dot-y" />
        </div>
    );
}

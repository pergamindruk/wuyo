/**
 * Pasek przewijających się haseł między sekcjami: dwa rzędy w przeciwnych kierunkach.
 * Sam CSS (transform), bez JavaScriptu. Stoi po najechaniu, poza ekranem
 * (PauseOffscreenAnimations łapie go jako <section>) i przy prefers-reduced-motion.
 * Każdy rząd ma treść dwa razy, żeby pętla nie miała skoku; druga kopia jest ukryta
 * przed czytnikami ekranu.
 */
export function Marquee({ rows, label }: { rows: string[][]; label: string }) {
    return (
        <section className="marquee relative overflow-hidden border-y border-white/5 bg-white/[0.015] py-5 md:py-6" aria-label={label}>
            {rows.map((items, r) => (
                <div key={r} className={`marquee-row ${r % 2 ? "marquee-row-rev mt-3" : ""}`}>
                    {[0, 1].map((copy) => (
                        <ul key={copy} className="marquee-track" aria-hidden={copy === 1 ? true : undefined}>
                            {items.map((it) => (
                                <li key={it} className={`marquee-item ${r % 2 ? "text-white/45" : "text-white/85"}`}>
                                    <span className="marquee-dot" aria-hidden />
                                    {it}
                                </li>
                            ))}
                        </ul>
                    ))}
                </div>
            ))}
        </section>
    );
}

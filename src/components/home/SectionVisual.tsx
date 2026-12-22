import Image from "next/image";

/**
 * Grafika na górze karty w sekcjach „Projekty graficzne” i „Strony WWW”: przedmioty z przezroczystym
 * tłem (/public/sekcje), w tym samym złotym świetle co hero. Wolno się unoszą (.hero-unosi),
 * przy najechaniu na kartę lekko rosną. Serwerowy, bez JavaScriptu.
 */
export type VisualPart = { src: string; w: number; h: number; alt: string; className: string; delay?: string };

export function SectionVisual({ parts, tall = false }: { parts: VisualPart[]; tall?: boolean }) {
    return (
        <div className={`relative ${tall ? "h-[180px] md:h-[205px]" : "h-[140px] md:h-[154px]"} mb-5 -mx-2`}>
            <div className="absolute inset-x-[12%] inset-y-[18%] rounded-full bg-[radial-gradient(closest-side,rgba(255,200,61,0.22),transparent)] blur-2xl" aria-hidden />
            {parts.map((p) => (
                <div key={p.src} className={`absolute ${p.className}`}>
                    <div className="hero-unosi h-full" style={{ animationDelay: p.delay ?? "0s" }}>
                        <Image
                            src={p.src}
                            alt={p.alt}
                            width={p.w}
                            height={p.h}
                            sizes="(min-width: 1024px) 300px, 60vw"
                            quality={90}
                            className="h-full w-auto max-w-none drop-shadow-[0_16px_18px_rgba(0,0,0,0.55)] transition-transform duration-500 group-hover:scale-105"
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}

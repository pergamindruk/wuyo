import Image from "next/image";

/**
 * Prawa kolumna hero (od xl): bluza, koszulka, wizytówki, vouchery i naklejki.
 * Na zdjęciu światło pada z lewej góry, ciepłe, złote. Wiązka i błysk poniżej
 * idą z tej samej strony i w tym samym kolorze, więc ruch światła zgadza się z odbiciami na ubraniach.
 * Bez JavaScriptu. Czarne tło zdjęcia znika w tle sekcji (mix-blend-lighten), brzegi rozpuszcza maska.
 * Zdjęcie jest trochę szersze niż kolumna i wychodzi w prawy margines.
 */
// Promienie 50% = maska gaśnie dokładnie na krawędziach, więc nie widać prostokąta zdjęcia.
const MASK = "radial-gradient(ellipse 52% 56% at 50% 46%, black 72%, transparent 100%)";

export function HeroProducts() {
    return (
        <div className="relative w-[116%] max-w-[880px] aspect-[3/2] select-none pointer-events-none">
            <div className="absolute inset-0 mix-blend-lighten" style={{ maskImage: MASK, WebkitMaskImage: MASK }}>
                <Image
                    src="/hero-odziez-druk.webp"
                    alt="Czarna bluza i koszulka z nadrukiem, wizytówki, vouchery i naklejki WUYO"
                    fill
                    quality={90}
                    sizes="880px"
                    className="object-cover"
                />
            </div>
            {/* Ciepła wiązka z lewej góry, wolno się kołysze */}
            <div className="hero-swiatlo-wiazka" aria-hidden />
            {/* Błysk sunie po krawędziach ubrań, tam gdzie na zdjęciu łapią światło */}
            <div className="hero-swiatlo-blysk" aria-hidden />
        </div>
    );
}

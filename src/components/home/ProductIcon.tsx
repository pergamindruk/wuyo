import Image from "next/image";

// Zdjęciowa ikona produktu na karcie oferty: lekko się unosi, a po najechaniu na kartę
// rośnie i przechyla się (.product-icon w globals.css). Ozdoba, więc pusty alt.
export function ProductIcon({ src, index = 0 }: { src: string; index?: number }) {
    return (
        <span className="product-icon mx-auto mb-4" style={{ animationDelay: `${index * -1.6}s` }}>
            <Image src={src} alt="" width={144} height={144} className="h-36 w-36 object-contain" />
        </span>
    );
}

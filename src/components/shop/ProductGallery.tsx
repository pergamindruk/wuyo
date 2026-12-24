"use client";

// "use client": przełączanie zdjęć i podgląd wgranego wzoru na ubraniu.

import Image from "next/image";
import { garmentColor, type ShopProduct } from "@/data/shop/products";
import { garmentImage, printBox, sampleImage } from "@/lib/shop/preview";
import { badge } from "@/components/shop/styles";

interface Props {
    product: ShopProduct;
    color: string;
    placement: string;
    /** Adres wgranego wzoru (blob:) albo null. */
    art: string | null;
    active: number;
    onActive: (i: number) => void;
}

/** Ubranie w wybranym kolorze z wzorem klienta albo z przykładowym napisem. */
function GarmentStage({ garment, color, placement, art }: { garment: "bluza" | "koszulka"; color: string; placement: string; art: string | null }) {
    const box = printBox(garment, placement);
    const label = garmentColor(color)?.label.toLowerCase() ?? color;
    const side = placement === "piers" ? "na lewej piersi" : "z przodu";
    return (
        <>
            <Image
                src={garmentImage(garment, color)}
                alt={`${garment === "bluza" ? "Bluza" : "Koszulka"}, kolor ${label}${box ? `, ${art ? "Twój wzór" : "przykładowy nadruk"} ${side}` : ""}`}
                fill
                priority
                sizes="(min-width: 1024px) 560px, 92vw"
                className="object-contain"
            />
            {box && art && (
                // Wzór klienta to lokalny blob, więc next/image nie ma tu czego optymalizować.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                    src={art}
                    alt=""
                    className="absolute object-contain object-top"
                    style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%` }}
                />
            )}
            {box && !art && (
                <Image
                    src={sampleImage(garment, color)}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 560px, 92vw"
                    className="object-contain"
                    style={placement === "piers" ? { transform: "translate(11%, -10%) scale(0.3)", transformOrigin: "50% 42%" } : undefined}
                />
            )}
            {!box && (
                <p className="absolute inset-x-0 bottom-4 mx-auto w-fit max-w-[80%] rounded-full bg-black/80 px-4 py-2 text-center text-sm text-white">
                    Podgląd pleców przygotuję przed drukiem.
                </p>
            )}
        </>
    );
}

export function ProductGallery({ product, color, placement, art, active, onActive }: Props) {
    const apparel = product.kind === "apparel" ? product : null;
    const images = product.gallery;
    const mainThumb = apparel ? garmentImage(apparel.garment, color) : product.image;
    const thumbs = [{ src: mainThumb, label: apparel ? "Podgląd" : "Produkt", cover: false }, ...images.map((g) => ({ src: g.src, label: g.label, cover: Boolean(g.cover) }))];
    const shown = active > 0 ? images[active - 1] : null;

    return (
        <div className="lg:sticky lg:top-44 lg:self-start">
            <div className="relative aspect-square overflow-hidden rounded-[28px] border border-shop-line bg-shop-card">
                {shown?.cover ? (
                    <Image src={shown.src} alt={shown.alt} fill sizes="(min-width: 1024px) 560px, 92vw" className="object-cover" />
                ) : (
                    <div className="shop-stage absolute inset-4 sm:inset-6">
                        {shown ? (
                            <Image src={shown.src} alt={shown.alt} fill sizes="(min-width: 1024px) 560px, 92vw" className="object-contain" />
                        ) : apparel ? (
                            <GarmentStage garment={apparel.garment} color={color} placement={placement} art={art} />
                        ) : (
                            <Image src={product.image} alt={product.imageAlt} fill priority sizes="(min-width: 1024px) 560px, 92vw" className="object-contain" />
                        )}
                    </div>
                )}
                {product.badge && <span className={`${badge} absolute left-5 top-5`}>{product.badge}</span>}
            </div>
            {thumbs.length > 1 && (
                <ul className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-3">
                    {thumbs.map((t, i) => (
                        <li key={t.src}>
                            <button
                                type="button"
                                onClick={() => onActive(i)}
                                aria-pressed={i === active}
                                className={`block w-full overflow-hidden rounded-2xl border bg-shop-card pb-1.5 text-center text-[11px] font-bold transition-colors sm:text-[13px] ${
                                    i === active ? "border-gold text-gold" : "border-shop-line text-shop-text hover:border-gold/50"
                                }`}
                            >
                                <span className="relative mb-1.5 block aspect-square">
                                    <Image src={t.src} alt="" fill sizes="120px" className={t.cover ? "object-cover" : "object-contain p-2"} />
                                </span>
                                {t.label}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

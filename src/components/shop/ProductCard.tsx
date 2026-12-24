import Image from "next/image";
import Link from "next/link";
import { getCategory, type ShopCategoryId, type ShopProduct } from "@/data/shop/products";
import { formatGrosze } from "@/lib/print-order";
import { productPath } from "@/lib/shop/config";
import { startingPrice } from "@/lib/shop/pricing";
import { badge, card } from "@/components/shop/styles";

interface Props {
    product: ShopProduct;
    /** Dział pokazany w rogu; domyślnie pierwszy dział produktu. */
    category?: ShopCategoryId;
    priority?: boolean;
    heading?: "h2" | "h3";
}

export function ProductCard({ product, category, priority = false, heading: Heading = "h3" }: Props) {
    const price = startingPrice(product);
    return (
        <article className={`${card} group relative flex h-full flex-col p-5 transition-colors hover:border-gold/50 sm:p-6`}>
            <div className="flex min-h-[28px] items-start justify-between gap-3">
                {product.badge ? <span className={badge}>{product.badge}</span> : <span />}
                <span className="pt-1 text-sm text-shop-mute">{getCategory(category ?? product.categories[0])?.label}</span>
            </div>
            <div className="shop-stage relative my-4 aspect-[4/3]">
                <Image
                    src={product.image}
                    alt={product.imageAlt}
                    fill
                    priority={priority}
                    sizes="(min-width: 1024px) 330px, (min-width: 640px) 44vw, 86vw"
                    className="object-contain transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transform-none"
                />
            </div>
            <Heading className="font-heading text-xl font-bold leading-snug text-white">
                <Link href={productPath(product.slug)} className="after:absolute after:inset-0 after:rounded-[28px]">
                    {product.name}
                </Link>
            </Heading>
            <p className="mt-1.5 flex-1 text-[15px] leading-relaxed text-shop-text">{product.short}</p>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-shop-line pt-4">
                <p>
                    <span className={`${price ? "whitespace-nowrap text-xl" : "text-base leading-snug"} font-bold text-gold`}>
                        {price ? `${price.isFrom ? "od " : ""}${formatGrosze(price.amount)}` : product.kind === "quote" ? product.priceNote : ""}
                    </span>
                    <span className="block text-xs text-shop-mute">
                        {price ? price.unitLabel : "po obejrzeniu logo"}
                    </span>
                </p>
                <span
                    aria-hidden="true"
                    className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-gold/40 px-4 text-sm font-bold text-gold transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-navy-dark"
                >
                    {price ? "Wybierz opcje" : "Zapytaj"}
                </span>
            </div>
        </article>
    );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductConfigurator } from "@/components/shop/ProductConfigurator";
import { h2, textLink, wrap } from "@/components/shop/styles";
import { OWN_GARMENT_CLAUSE } from "@/data/offer";
import { SHOP_PRODUCTS, getCategory, getProduct, getProductBySlug, type ShopProduct } from "@/data/shop/products";
import { BUSINESS_REF } from "@/lib/business-schema";
import { COMPANY } from "@/lib/company";
import { formatGrosze, FULFILLMENT_OPTIONS } from "@/lib/print-order";
import { DELIVERY_INFO_PATH, FREE_DELIVERY_FROM_GROSZE, RETURNS_PATH, SHOP_HOME, categoryPath, productPath } from "@/lib/shop/config";
import { priceRange } from "@/lib/shop/pricing";
import { seoMeta } from "@/lib/seo-overrides";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return SHOP_PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const p = getProductBySlug((await params).slug);
    if (!p) return {};
    const url = `https://wuyo.pl${productPath(p.slug)}`;
    return seoMeta(productPath(p.slug), {
        title: p.seoTitle,
        description: p.seoDescription,
        alternates: { canonical: url },
        openGraph: { title: p.seoTitle, description: p.seoDescription, url, type: "website", locale: "pl_PL", images: [{ url: `https://wuyo.pl${p.image}`, alt: p.imageAlt }] },
    });
}

function productSchema(p: ShopProduct) {
    const range = priceRange(p);
    const url = `https://wuyo.pl${productPath(p.slug)}`;
    const common = { priceCurrency: "PLN", availability: "https://schema.org/InStock", url, seller: BUSINESS_REF };
    return {
        "@context": "https://schema.org",
        "@type": "Product",
        name: p.name,
        description: p.seoDescription,
        image: [`https://wuyo.pl${p.image}`],
        sku: p.id,
        brand: { "@type": "Brand", name: "WUYO" },
        ...(range
            ? {
                  offers:
                      range.low === range.high
                          ? { "@type": "Offer", price: (range.low / 100).toFixed(2), ...common }
                          : { "@type": "AggregateOffer", lowPrice: (range.low / 100).toFixed(2), highPrice: (range.high / 100).toFixed(2), ...common },
              }
            : {}),
    };
}

function Panel({ title, open = false, children }: { title: string; open?: boolean; children: ReactNode }) {
    return (
        <details open={open} className="group border-t border-shop-line">
            <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-bold text-white hover:text-gold [&::-webkit-details-marker]:hidden">
                {title}
                <ChevronDown size={20} className="shrink-0 text-gold transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="max-w-3xl space-y-3 pb-6 leading-relaxed">{children}</div>
        </details>
    );
}

export default async function ProductPage({ params }: Props) {
    const p = getProductBySlug((await params).slug);
    if (!p) notFound();
    const category = getCategory(p.categories[0]);
    const related = p.related.map(getProduct).filter((x): x is ShopProduct => Boolean(x));

    return (
        <div className={wrap}>
            {priceRange(p) && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema(p)) }} />}
            <Breadcrumbs
                items={[
                    ["Sklep", SHOP_HOME],
                    ...(category ? ([[category.label, categoryPath(category.id)]] as [string, string][]) : []),
                    [p.name, productPath(p.slug)],
                ]}
            />
            <ProductConfigurator product={p} />

            <section aria-label="Szczegóły produktu" className="mt-14 border-b border-shop-line">
                <Panel title="Opis" open>
                    {p.description.map((d) => <p key={d}>{d}</p>)}
                </Panel>
                <Panel title="Parametry" open>
                    <dl className="divide-y divide-shop-line">
                        {p.specs.map(([k, v]) => (
                            <div key={k} className="grid gap-x-6 py-2.5 sm:grid-cols-[200px_1fr]">
                                <dt className="text-shop-mute">{k}</dt>
                                <dd className="text-white">{v}</dd>
                            </div>
                        ))}
                    </dl>
                </Panel>
                {p.kind === "own-garment" && (
                    <Panel title="Zasady nadruku na Twojej odzieży">
                        {OWN_GARMENT_CLAUSE.map((t) => <p key={t}>{t}</p>)}
                    </Panel>
                )}
                {p.care && (
                    <Panel title="Pranie i pielęgnacja">
                        <ul className="list-disc space-y-1.5 pl-5">{p.care.map((x) => <li key={x}>{x}</li>)}</ul>
                    </Panel>
                )}
                <Panel title="Dostawa i zwroty">
                    <ul className="space-y-1.5">
                        {FULFILLMENT_OPTIONS.map((o) => (
                            <li key={o.id}>{o.label}: <strong className="text-white">{formatGrosze(o.priceGrosze)}</strong></li>
                        ))}
                    </ul>
                    {FREE_DELIVERY_FROM_GROSZE !== null && <p>Od <strong className="text-white">{formatGrosze(FREE_DELIVERY_FROM_GROSZE)}</strong> dostawa jest za darmo.</p>}
                    <p>Termin potwierdzam po sprawdzeniu pliku i uzgodnieniu zakresu prac.</p>
                    <p>
                        Szczegóły: <Link href={DELIVERY_INFO_PATH} className={textLink}>dostawa i płatność</Link>,{" "}
                        <Link href={RETURNS_PATH} className={textLink}>zwroty i reklamacje</Link>.
                    </p>
                </Panel>
                <Panel title="Bezpieczeństwo produktu">
                    <p>Podmiot odpowiedzialny: {COMPANY.name}, {COMPANY.street}, {COMPANY.postal}, {COMPANY.email}.</p>
                    {p.kind === "apparel" || p.kind === "bundle" ? (
                        <p>Trzymaj z dala od otwartego ognia. Nie prasuj po nadruku. Skład materiału jest na metce.</p>
                    ) : (
                        <p>Używaj zgodnie z przeznaczeniem. Drobne elementy, na przykład naklejki i magnesy, trzymaj z dala od dzieci poniżej 3 lat.</p>
                    )}
                </Panel>
            </section>

            {related.length > 0 && (
                <section aria-labelledby="pasuje" className="mt-16">
                    <h2 id="pasuje" className={h2}>Pasuje do kompletu</h2>
                    <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {related.map((r) => <li key={r.id}><ProductCard product={r} /></li>)}
                    </ul>
                </section>
            )}
        </div>
    );
}

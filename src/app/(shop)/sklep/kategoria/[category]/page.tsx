import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { ProductCard } from "@/components/shop/ProductCard";
import { HowItWorks, QuoteStrip } from "@/components/shop/ShopSections";
import { h1, wrap } from "@/components/shop/styles";
import { SHOP_CATEGORIES, getCategory, productsIn } from "@/data/shop/products";
import { SHOP_HOME, categoryPath } from "@/lib/shop/config";
import { seoMeta } from "@/lib/seo-overrides";

type Props = { params: Promise<{ category: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
    return SHOP_CATEGORIES.map((c) => ({ category: c.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const c = getCategory((await params).category);
    if (!c) return {};
    const url = `https://wuyo.pl${categoryPath(c.id)}`;
    return seoMeta(categoryPath(c.id), {
        title: c.seoTitle,
        description: c.seoDescription,
        alternates: { canonical: url },
        openGraph: { title: c.seoTitle, description: c.seoDescription, url, type: "website", locale: "pl_PL" },
    });
}

export default async function CategoryPage({ params }: Props) {
    const c = getCategory((await params).category);
    if (!c) notFound();
    return (
        <div className={wrap}>
            <Breadcrumbs items={[["Sklep", SHOP_HOME], [c.label, categoryPath(c.id)]]} />
            <h1 className={`${h1} mt-3`}>{c.heading}</h1>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed">{c.intro}</p>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {productsIn(c.id).map((p, i) => (
                    <li key={p.id}><ProductCard product={p} category={c.id} priority={i < 3} heading="h2" /></li>
                ))}
            </ul>
            <HowItWorks />
            <QuoteStrip />
        </div>
    );
}

import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { h1, wrap } from "@/components/shop/styles";
import { SHOP_HOME } from "@/lib/shop/config";

/** Układ stron z zasadami: dostawa, zwroty, regulamin. */
export function InfoPage({ title, path, lead, children }: { title: string; path: string; lead?: string; children: ReactNode }) {
    return (
        <div className={wrap}>
            <Breadcrumbs items={[["Sklep", SHOP_HOME], [title, path]]} />
            <article className="max-w-3xl">
                <h1 className={`${h1} mt-3`}>{title}</h1>
                {lead && <p className="mt-3 text-lg leading-relaxed">{lead}</p>}
                {children}
            </article>
        </div>
    );
}

export function InfoSection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
    return (
        <section id={id} className="mt-10 scroll-mt-44">
            <h2 className="font-heading text-xl font-bold text-white sm:text-2xl">{title}</h2>
            <div className="mt-3 space-y-3 leading-relaxed">{children}</div>
        </section>
    );
}

import Link from "next/link";
import { breadcrumbSchema } from "@/lib/breadcrumbs";

/** Okruszki na stronie i te same w danych dla Google. Ostatni element to bieżąca strona. */
export function Breadcrumbs({ items }: { items: [name: string, path: string][] }) {
    return (
        <nav aria-label="Jesteś tutaj" className="pt-5 text-sm print:hidden">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema(items)) }} />
            <ol className="flex flex-wrap items-center gap-x-2">
                {items.map(([name, path], i) =>
                    i === items.length - 1 ? (
                        <li key={path} aria-current="page" className="py-2 text-white">{name}</li>
                    ) : (
                        <li key={path} className="flex items-center gap-2">
                            <Link href={path} className="py-2 text-shop-mute hover:text-white">{name}</Link>
                            <span aria-hidden="true" className="text-shop-mute">/</span>
                        </li>
                    )
                )}
            </ol>
        </nav>
    );
}

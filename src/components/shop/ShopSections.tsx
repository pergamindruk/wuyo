import Link from "next/link";
import { ArrowRight, ChevronDown, FileCheck2, PackageCheck, Shirt, Star, UploadCloud, type LucideIcon } from "lucide-react";
import { staticGoogleReviews } from "@/data/google-reviews-static";
import { TEAM_PATH } from "@/lib/shop/config";
import { btnPrimary, card, h2, textLink } from "@/components/shop/styles";

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
    { icon: Shirt, title: "Wybierasz produkt", text: "Kolor, rozmiar i liczbę sztuk. Cenę widzisz od razu." },
    { icon: UploadCloud, title: "Wgrywasz wzór", text: "Logo, zdjęcie albo napis. Możesz też dosłać plik później." },
    { icon: FileCheck2, title: "Akceptujesz podgląd", text: "Sprawdzam plik i pokazuję, jak wyjdzie nadruk. Bez Twojej zgody nie drukuję." },
    { icon: PackageCheck, title: "Odbierasz", text: "Paczkomat, kurier albo odbiór w Rzeszowie po umówieniu." },
];

export function HowItWorks() {
    return (
        <section aria-labelledby="jak-to-dziala" className="mt-16 sm:mt-24">
            <h2 id="jak-to-dziala" className={h2}>Jak zamówić</h2>
            <ol className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">
                {STEPS.map((s) => (
                    <li key={s.title} className="border-t border-shop-line pt-5">
                        <s.icon size={26} className="text-gold" aria-hidden="true" />
                        <h3 className="mt-3 text-lg font-bold text-white">{s.title}</h3>
                        <p className="mt-1 text-[15px] leading-relaxed">{s.text}</p>
                    </li>
                ))}
            </ol>
        </section>
    );
}

/** Trzy najświeższe opinie o nadrukach z profilu Google, słowo w słowo. */
const REVIEW_AUTHORS = ["Maja Kicińska", "KrzaczekN", "Dominika Szafrańska"];

export function ShopReviews() {
    const reviews = staticGoogleReviews.reviews.filter((r) => REVIEW_AUTHORS.includes(r.author));
    return (
        <section aria-labelledby="opinie" className="mt-16 sm:mt-24">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 id="opinie" className={h2}>Co mówią klienci</h2>
                <a href={staticGoogleReviews.mapsUrl} target="_blank" rel="noopener noreferrer" className={`${textLink} py-2`}>
                    {staticGoogleReviews.rating.toFixed(1).replace(".", ",")} z {staticGoogleReviews.total} opinii w Google
                </a>
            </div>
            <ul className="mt-6 grid gap-5 lg:grid-cols-3">
                {reviews.map((r) => (
                    <li key={r.author} className={`${card} flex flex-col p-6`}>
                        <p className="flex gap-1 text-gold" role="img" aria-label={`Ocena ${r.rating} na 5`}>
                            {Array.from({ length: r.rating }, (_, i) => <Star key={i} size={16} fill="currentColor" aria-hidden="true" />)}
                        </p>
                        <blockquote className="mt-3 flex-1 text-[15px] leading-relaxed">{r.text}</blockquote>
                        <p className="mt-4 text-sm font-bold text-white">{r.author}</p>
                    </li>
                ))}
            </ul>
            <p className="mt-4 text-sm leading-relaxed text-shop-mute">To trzy wybrane opinie, wszystkie przeczytasz w Google. Może je tam dodać każdy, kto ma konto Google, a ja nie sprawdzam, czy autor był moim klientem.</p>
        </section>
    );
}

export type FaqItem = { q: string; a: string };

export function ShopFaq({ items, title = "Częste pytania" }: { items: FaqItem[]; title?: string }) {
    return (
        <section aria-labelledby="pytania" className="mt-16 sm:mt-24">
            <h2 id="pytania" className={h2}>{title}</h2>
            <div className="mt-5 border-b border-shop-line">
                {items.map((f) => (
                    <details key={f.q} className="group border-t border-shop-line">
                        <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-lg font-bold text-white hover:text-gold [&::-webkit-details-marker]:hidden">
                            {f.q}
                            <ChevronDown size={20} className="shrink-0 text-gold transition-transform group-open:rotate-180" aria-hidden="true" />
                        </summary>
                        <p className="max-w-3xl pb-5 leading-relaxed">{f.a}</p>
                    </details>
                ))}
            </div>
        </section>
    );
}

/** Dolny pasek z makiety: banery i duże nakłady robię jako projekt, bez druku. */
export function QuoteStrip() {
    return (
        <section aria-label="Większe zamówienie" className={`${card} mt-16 flex flex-col gap-6 p-6 sm:mt-24 sm:p-8 md:flex-row md:items-center md:justify-between`}>
            <div className="max-w-xl">
                <p className="text-lg font-bold leading-snug text-white">Potrzebujesz dużego banera albo projektu od zera? Przygotuję plik pod dowolną drukarnię.</p>
                <Link href="/cennik" className={`${textLink} mt-2 inline-block py-1`}>Sprawdź cennik projektów</Link>
            </div>
            <Link href={TEAM_PATH} className={btnPrimary}>
                Wyceń zamówienie dla firmy <ArrowRight size={18} aria-hidden="true" />
            </Link>
        </section>
    );
}

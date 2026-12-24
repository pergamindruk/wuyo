import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { Breadcrumbs } from "@/components/shop/Breadcrumbs";
import { ShopFaq, type FaqItem } from "@/components/shop/ShopSections";
import { CrewCreate } from "@/components/shop/Crew";
import { TeamQuote } from "@/components/shop/TeamQuote";
import { btnGhost, card, h1, h2, wrap } from "@/components/shop/styles";
import { getProduct } from "@/data/shop/products";
import { formatGrosze } from "@/lib/print-order";
import { SHOP_HOME, TEAM_PATH, productPath } from "@/lib/shop/config";
import { priceRange } from "@/lib/shop/pricing";
import { seoMeta } from "@/lib/seo-overrides";

const TITLE = "Koszulki i bluzy z logo dla ekipy i firmy";
const DESCRIPTION = "Koszulki od 60 zł i bluzy od 170 zł za sztukę przy 20 sztukach. Imiona, numery, haft, nadruk na Waszych ubraniach. Policz cenę i wyślij zapytanie.";

export async function generateMetadata(): Promise<Metadata> {
    return seoMeta(TEAM_PATH, {
        title: TITLE,
        description: DESCRIPTION,
        alternates: { canonical: `https://wuyo.pl${TEAM_PATH}` },
        openGraph: { title: TITLE, description: DESCRIPTION, url: `https://wuyo.pl${TEAM_PATH}`, type: "website", locale: "pl_PL" },
    });
}

const low = (id: string) => {
    const p = getProduct(id);
    return formatGrosze((p && priceRange(p)?.low) ?? 0);
};
const crew = getProduct("zestaw-ekipa");

type Option = { title: string; forWho: string; image: string; alt: string; price: string; points: string[]; href: string; cta: string };

const OPTIONS: Option[] = [
    {
        title: "Jedna sztuka",
        forWho: "Prezent, prototyp albo koszulka dla szefa.",
        image: "/sklep/prezent.webp",
        alt: "Koszulka z nadrukiem jako prezent",
        price: "od 99 zł",
        points: ["Bez minimalnego zamówienia", "Wzór w pełnym kolorze", "Imię albo numer za 19 zł"],
        href: productPath("koszulka-z-nadrukiem"),
        cta: "Zrób koszulkę",
    },
    {
        title: "Ekipa",
        forWho: "Od 5 sztuk. Budowa, serwis, drużyna, wieczór kawalerski.",
        image: "/sklep/ekipa.webp",
        alt: "Trzy osoby w czarnych koszulkach z tym samym logo",
        price: `koszulka od ${low("koszulka")}`,
        points: ["Koszulka 80 zł od 5 sztuk, 60 zł od 20", "Bluza 210 zł od 5 sztuk, 170 zł od 20", "Rozmiary i kolory liczą się razem"],
        href: productPath("bluza-z-nadrukiem"),
        cta: "Zobacz bluzę",
    },
    {
        title: "Wasze ubrania",
        forWho: "Macie już odzież roboczą albo torby. Dokładam sam nadruk.",
        image: "/sklep/wlasna-odziez.webp",
        alt: "Bluza i koszulka klienta z nadrukiem",
        price: `od ${low("wlasna-odziez")}`,
        points: ["Mały wzór 59 zł, cały przód 89 zł", "Próba materiału w cenie", "Odbiór ubrań w Rzeszowie po umówieniu"],
        href: productPath("nadruk-na-wlasnej-odziezy"),
        cta: "Sprawdź zasady",
    },
];

const FAQ: FaqItem[] = [
    { q: "Każdy ma mieć inny rozmiar i imię. Da się?", a: "Tak. Załóż listę na tej stronie i wyślij link na grupę, każdy wpisze swój rozmiar i imię. Możesz też zrobić to samodzielnie na stronie koszulki albo bluzy." },
    { q: "Nadruk czy haft?", a: "Nadruk jest tańszy i pokazuje każdy kolor, także zdjęcie. Haft wygląda elegancko na polo i czapkach, a robię go od 5 sztuk. Cenę podaję po obejrzeniu logo." },
    { q: "Dostanę fakturę?", a: "Tak, fakturę bez VAT, bo korzystam ze zwolnienia. Cena na stronie to cała kwota do zapłaty." },
    { q: "Zobaczę wzór przed drukiem?", a: "Tak. Wysyłam podgląd na wybranym kolorze i drukuję dopiero po akceptacji. Przy większej serii mogę najpierw zrobić jedną sztukę na próbę, w zwykłej cenie." },
];

export default function TeamPage() {
    return (
        <div className={wrap}>
            <Breadcrumbs items={[["Sklep", SHOP_HOME], ["Dla ekipy", TEAM_PATH]]} />
            <h1 className={`${h1} mt-3`}>Odzież z logo dla ekipy i firmy</h1>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed">Jedna koszulka albo sto. Im więcej sztuk, tym niższa cena za każdą, a kwotę liczysz tutaj od ręki.</p>

            <ul className="mt-8 grid gap-5 lg:grid-cols-3">
                {OPTIONS.map((o) => (
                    <li key={o.title} className={`${card} flex flex-col p-6`}>
                        <div className="shop-stage relative aspect-[4/3]">
                            <Image src={o.image} alt={o.alt} fill sizes="(min-width: 1024px) 330px, 86vw" className="object-contain" />
                        </div>
                        <h2 className="mt-4 font-heading text-2xl font-bold text-white">{o.title}</h2>
                        <p className="mt-1 leading-relaxed">{o.forWho}</p>
                        <p className="mt-3 text-xl font-bold text-gold">{o.price}</p>
                        <ul className="mb-6 mt-3 flex-1 space-y-2 text-[15px]">
                            {o.points.map((p) => (
                                <li key={p} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" /> {p}</li>
                            ))}
                        </ul>
                        <Link href={o.href} className={btnGhost}>{o.cta}</Link>
                    </li>
                ))}
            </ul>

            <CrewCreate />

            <TeamQuote />

            {crew?.kind === "bundle" && (
                <section className={`${card} mt-8 grid items-center gap-6 p-6 sm:p-9 md:grid-cols-[1fr_300px]`}>
                    <div>
                        <h2 className={h2}>{crew.name}</h2>
                        <p className="mt-3 max-w-xl text-lg leading-relaxed">{crew.short}</p>
                        <p className="mt-3"><strong className="text-2xl text-gold">{formatGrosze(crew.price)}</strong> <span>zamiast {formatGrosze(crew.separately)} przy zakupie osobno</span></p>
                        <Link href={productPath(crew.slug)} className={`${btnGhost} mt-5`}>Zobacz zestaw</Link>
                    </div>
                    <div className="shop-stage relative order-first aspect-square md:order-none">
                        <Image src={crew.image} alt={crew.imageAlt} fill sizes="300px" className="object-contain" />
                    </div>
                </section>
            )}

            <ShopFaq items={FAQ} title="Pytania od firm" />
        </div>
    );
}

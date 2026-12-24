import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { CrewAdmin, CrewJoin } from "@/components/shop/Crew";
import { card, h1, wrap } from "@/components/shop/styles";
import { garmentColor } from "@/data/shop/products";
import { siteUrl } from "@/lib/shop/config";
import { CREW_DAYS, crewLines, crewProduct } from "@/lib/shop/crew";
import { crewByToken, crewEntries } from "@/lib/shop/crew-store";
import { crewPath } from "@/lib/shop/order-model";
import { garmentImage } from "@/lib/shop/preview";

export const metadata: Metadata = { title: "Lista rozmiarów ekipy" };
export const dynamic = "force-dynamic";

export default async function CrewPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;
    const found = await crewByToken(token);
    const crew = found?.row.data;
    const product = crewProduct(crew?.productId);
    if (!found || !crew || !product) notFound();
    const color = garmentColor(crew.color)?.label.toLowerCase();
    const entries = found.admin ? await crewEntries(crew) : [];

    return (
        <div className={wrap}>
            <div className="mx-auto max-w-3xl pt-6">
                <p className="text-shop-mute">{found.admin ? "Twoja lista, ten link zachowaj dla siebie" : "Lista rozmiarów"}</p>
                <h1 className={`${h1} mt-2 break-words`}>{crew.title}</h1>
                <div className={`${card} mt-6 flex items-center gap-5 p-4 sm:p-5`}>
                    <Image src={garmentImage(product.garment, crew.color)} alt="" width={96} height={96} className="h-20 w-20 shrink-0 object-contain sm:h-24 sm:w-24" />
                    <p className="leading-relaxed"><strong className="block text-white">{product.name}</strong>Kolor {color}{crew.withNames && ", z imieniem albo numerem"}</p>
                </div>
                {found.admin ? (
                    <CrewAdmin
                        token={crew.adminToken}
                        joinUrl={`${siteUrl()}${crewPath(crew.joinToken)}`}
                        title={crew.title}
                        closed={crew.closed}
                        withNames={crew.withNames}
                        entries={entries.map(({ entryId, person, size, print }) => ({ entryId, person, size, print }))}
                        lines={crewLines(crew, entries)}
                    />
                ) : crew.closed ? (
                    <p className={`${card} mt-6 p-6 text-lg`}>Lista jest zamknięta. Jeśli chcesz się jeszcze dopisać, napisz do osoby, która wysłała Ci link.</p>
                ) : (
                    <CrewJoin token={crew.joinToken} sizes={product.sizes} garment={product.garment} withNames={crew.withNames} />
                )}
                <p className="mt-6 text-sm leading-relaxed text-shop-mute">Imiona i rozmiary widzi osoba, która prowadzi listę, oraz WUYO. Lista znika po {CREW_DAYS} dniach. Szczegóły w <a href="/polityka-prywatnosci" className="underline">polityce prywatności</a>.</p>
            </div>
        </div>
    );
}

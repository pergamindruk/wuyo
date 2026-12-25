import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { HomeHero } from "@/components/home/HomeHero";
import { PauseOffscreenAnimations } from "@/components/home/PauseOffscreenAnimations";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductFilter } from "@/components/shop/ProductFilter";
import { HowItWorks, QuoteStrip, ShopFaq, ShopReviews, type FaqItem } from "@/components/shop/ShopSections";
import { btnGhost, card, wrap } from "@/components/shop/styles";
import { APPAREL_TIERS, BUSINESS_CARDS, STICKERS, formatPln } from "@/data/offer";
import { SHOP_CATEGORIES, SHOP_PRODUCTS } from "@/data/shop/products";
import { NEXT_PRINT_DISCOUNT_FROM_GROSZE, NEXT_PRINT_DISCOUNT_PERCENT, FREE_DELIVERY_FROM_GROSZE, SECOND_PRINT_GROSZE, SHOP_HOME, productPath } from "@/lib/shop/config";
import { fillPrices } from "@/data/price-tokens";
import { formatGrosze } from "@/lib/print-order";
import { seoMeta } from "@/lib/seo-overrides";
import { whatsappLink } from "@/lib/whatsapp";

const TITLE = "Sklep: bluzy, koszulki i druk z Twoim logo";
const DESCRIPTION = "Bluzy 320 g/m², koszulki 200 g/m², wizytówki, vouchery i naklejki. Od 1 sztuki, z podglądem przed drukiem. Odbiór w Rzeszowie albo wysyłka.";

export async function generateMetadata(): Promise<Metadata> {
    return seoMeta(SHOP_HOME, {
        title: TITLE,
        description: DESCRIPTION,
        alternates: { canonical: `https://wuyo.pl${SHOP_HOME}` },
        openGraph: { title: TITLE, description: DESCRIPTION, url: `https://wuyo.pl${SHOP_HOME}`, type: "website", locale: "pl_PL" },
    });
}

const FAQ: FaqItem[] = [
    { q: "Czy mogę zamówić jedną sztukę?", a: "Tak. Bluzę, koszulkę, plakat i arkusz naklejek zamówisz od 1 sztuki. Wizytówki, ulotki, vouchery i naklejki w nakładzie zaczynają się od 50 sztuk, koperty od 25." },
    { q: "Kiedy będzie gotowe?", a: "Termin potwierdzam po sprawdzeniu pliku i uzgodnieniu zakresu prac. Dostaniesz go razem z podglądem, zanim cokolwiek wydrukuję." },
    { q: "Nie mam gotowego projektu. Co wtedy?", a: "Przy druku zaznacz opcję z projektem, a cena doliczy się od razu. Przy odzieży wyślij pomysł albo zdjęcie na WhatsApp, podam cenę przygotowania wzoru." },
    { q: "Ile kosztuje dostawa?", a: `${fillPrices("Paczkomat od {{cena:paczkomat}} zł, kurier od {{cena:kurier}} zł.")}${FREE_DELIVERY_FROM_GROSZE === null ? "" : ` Od ${formatGrosze(FREE_DELIVERY_FROM_GROSZE)} dostawa jest za darmo.`} Odbiór w Rzeszowie po umówieniu nic nie kosztuje.` },
    { q: "Czy mogę mieć nadruk z przodu i z tyłu?", a: `Tak. Drugie miejsce nadruku na koszulce albo bluzie kosztuje ${SECOND_PRINT_GROSZE / 100} zł za sztukę. Zaznaczasz je na stronie produktu, a cena dolicza się od razu.` },
    { q: "Czy jest rabat przy większym zamówieniu?", a: `Tak. Cena koszulki i bluzy spada od 5 i od 20 sztuk, rozmiary i kolory liczą się razem. Przy zamówieniu od ${NEXT_PRINT_DISCOUNT_FROM_GROSZE / 100} zł każdy kolejny produkt druku jest ${NEXT_PRINT_DISCOUNT_PERCENT}% taniej (bez pakietów), koszyk liczy to sam.` },
    { q: "Czy mogę zwrócić koszulkę z moim nadrukiem?", a: "Rzeczy robionych według Twojego projektu nie da się zwrócić bez powodu. Dlatego najpierw wysyłam podgląd, a do jego akceptacji możesz zrezygnować bez kosztów (przy płatnym projekcie: zanim zacznę go robić). Reklamację wadliwego produktu możesz złożyć zawsze." },
];

export default function ShopHomePage() {
    return (
        <>
            <PauseOffscreenAnimations />
            <HomeHero
                shop
                lines={["Odzież z nadrukiem", "Wizytówki, ulotki, vouchery", "Naklejki i plakaty"]}
                tiles={[
                    { name: "Koszulka z nadrukiem", price: formatPln(APPAREL_TIERS[0].prices[0]), href: productPath("koszulka-z-nadrukiem") },
                    { name: "Bluza z nadrukiem", price: formatPln(APPAREL_TIERS[1].prices[0]), href: productPath("bluza-z-nadrukiem") },
                    { name: "Wizytówki", price: `od ${formatPln(BUSINESS_CARDS.fileOnly)}`, href: productPath("wizytowki") },
                    { name: "Naklejki", price: `od ${formatPln(STICKERS.fileOnly)}`, href: productPath("naklejki") },
                ]}
                cta={{ href: "#produkty", label: "Przeglądaj sklep" }}
            />
        <div className={`${wrap} pb-6 sm:pb-9`}>
            <section id="produkty" aria-labelledby="produkty-naglowek" className="scroll-mt-32 pt-10">
                <h2 id="produkty-naglowek" className="sr-only">Produkty</h2>
                <ProductFilter
                    categories={SHOP_CATEGORIES.map((c) => ({ id: c.id, label: c.label }))}
                    items={SHOP_PRODUCTS.map((p) => ({ id: p.id, categories: p.categories, card: <ProductCard product={p} /> }))}
                    last={
                        <div className={`${card} flex h-full flex-col items-start justify-center gap-4 p-6 sm:p-10`}>
                            <h3 className="font-heading text-2xl font-bold leading-snug text-white sm:text-3xl">Nie widzisz tego, czego szukasz?</h3>
                            <p className="max-w-lg text-lg leading-relaxed">Czapki, torby, etykiety, menu do restauracji. Napisz, co i ile sztuk, a odpiszę z ceną.</p>
                            <a href={whatsappLink("order")} target="_blank" rel="noopener noreferrer" className={btnGhost}><MessageCircle size={18} aria-hidden="true" /> Napisz na WhatsApp</a>
                        </div>
                    }
                />
            </section>

            <HowItWorks />
            <ShopReviews />
            <ShopFaq items={FAQ} />
            <QuoteStrip />
        </div>
        </>
    );
}

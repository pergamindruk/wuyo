import { OWN_GARMENT } from "@/data/offer";
import { PRINT_PRODUCTS } from "@/data/print-products";
import { AREA_SERVED, BUSINESS_ID, BUSINESS_NAME, BUSINESS_SAME_AS, PERSON_ID, PERSON_NAME, SERVICE_IDS } from "@/lib/business-schema";
import type { Locale } from "@/lib/i18n";

// Od najtańszego druku z gotowego pliku do sklepu internetowego (CENNIK.md, 3C).
const LOWEST = Math.min(OWN_GARMENT.small / 100, ...PRINT_PRODUCTS.flatMap((p) => p.variants.map((v) => v.priceNum).filter((n) => n > 0)));
const HIGHEST = 8489;

const TEXT: Record<Locale, { description: string; job: string; about: string; payment: string; catalog: string; knows: string[] }> = {
    pl: {
        description: "Studio z Rzeszowa: koszulki i bluzy z nadrukiem DTF od 1 sztuki, haft od 5 sztuk, projekt i druk wizytówek, ulotek, voucherów i naklejek od 50 sztuk, projektowanie logo, przerysowanie logo do wektora, strony internetowe dla małych firm. Pracownia za Rzeszowem, odbiór w Rzeszowie po umówieniu albo wysyłka.",
        job: "Projektant graficzny i twórca stron internetowych",
        about: "https://wuyo.pl/o-mnie",
        payment: "Przelew bankowy",
        catalog: "Usługi WUYO",
        knows: [
            "Nadruk DTF na koszulkach i bluzach",
            "Haft na odzieży",
            "Koszulki firmowe z logo",
            "Druk wizytówek i ulotek w małym nakładzie",
            "Projektowanie logo",
            "Przerysowanie logo do wektora",
            "Strony internetowe dla małych firm",
        ],
    },
    en: {
        description: "Studio based in Rzeszów, Poland: DTF-printed T-shirts and hoodies from 1 piece, embroidery from 5 pieces, design and print of business cards, flyers, vouchers and stickers from 50 pieces, logo design, logo redrawing to vector, websites for small businesses. Pickup in Rzeszów by arrangement or shipping.",
        job: "Graphic designer and website developer",
        about: "https://wuyo.pl/en/about",
        payment: "Bank transfer",
        catalog: "WUYO services",
        knows: [
            "DTF printing on T-shirts and hoodies",
            "Embroidery on clothing",
            "Company T-shirts with a logo",
            "Short-run business card and flyer printing",
            "Logo design",
            "Redrawing a logo to vector",
            "Websites for small businesses",
        ],
    },
};

/**
 * Jedyny pełny opis firmy w danych strukturalnych. Stoi w layoucie każdej wersji językowej,
 * inne strony odwołują się do niego przez BUSINESS_ID. Bez oceny z Google (self-serving).
 */
export function BusinessJsonLd({ locale = "pl" }: { locale?: Locale }) {
    const t = TEXT[locale];
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": ["LocalBusiness", "ProfessionalService"],
        "@id": BUSINESS_ID,
        "name": BUSINESS_NAME,
        "alternateName": "WUYO",
        "description": t.description,
        "url": "https://wuyo.pl",
        "logo": "https://wuyo.pl/logo_wuya2.webp",
        "image": ["https://wuyo.pl/logo_wuya2.webp"],
        "email": "kontakt@wuyo.pl",
        "telephone": "+48725182053",
        "founder": { "@type": "Person", "@id": PERSON_ID, "name": PERSON_NAME, "jobTitle": t.job, "url": t.about },
        // Firma bez lokalu dla klientów, więc obszar działania zamiast pinezki w centrum miasta.
        "areaServed": AREA_SERVED,
        "priceRange": `${LOWEST}–${HIGHEST} PLN`,
        "currenciesAccepted": "PLN",
        "paymentAccepted": t.payment,
        "openingHoursSpecification": [{
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
            "opens": "08:00",
            "closes": "18:00",
        }],
        "address": { "@type": "PostalAddress", "addressLocality": "Rzeszów", "addressRegion": "Podkarpacie", "addressCountry": "PL" },
        "knowsAbout": t.knows,
        "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": t.catalog,
            "itemListElement": [SERVICE_IDS.odziez, SERVICE_IDS.druk, SERVICE_IDS.logo, SERVICE_IDS.stronyWww].map((id) => ({ "@type": "Offer", "itemOffered": { "@id": id } })),
        },
        "contactPoint": {
            "@type": "ContactPoint",
            "contactType": "customer service",
            "availableLanguage": ["Polish", "English"],
            "email": "kontakt@wuyo.pl",
            "telephone": "+48725182053",
        },
        "sameAs": BUSINESS_SAME_AS,
    };
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />;
}

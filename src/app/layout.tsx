import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { VercelStats } from "@/components/VercelStats";
import { PRIVATE_PREFIX } from "@/lib/private-path";
import { PageTracker } from "@/components/PageTracker";
import { CookieConsent } from "@/components/CookieConsent";
import { MetaPixel } from "@/components/MetaPixel";
import { CONSENT_STORAGE_KEY } from "@/lib/consent";
import { shopDemo } from "@/lib/shop/config";
import { BUSINESS_ID, BUSINESS_NAME, BUSINESS_SAME_AS, PERSON_ID, PERSON_NAME, SERVICE_IDS } from "@/lib/business-schema";
import Script from "next/script";

// Podgląd sklepu na komputerze (SHOP_DEMO) nie dosypuje testowych wejść do prawdziwych statystyk.
const GA_ID = shopDemo() ? "" : (process.env.NEXT_PUBLIC_GA_ID ?? "");
const META_PIXEL_ID = shopDemo() ? "" : (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "");

// Kształt zapisu musi zgadzać się z tym, co zapisuje `saveConsent` w src/lib/consent.ts.
const consentDefaultScript = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'granted',security_storage:'granted',wait_for_update:500});
try{var z=JSON.parse(localStorage.getItem('${CONSENT_STORAGE_KEY}'));if(z&&typeof z==='object'){gtag('consent','update',{analytics_storage:z.analytics?'granted':'denied',ad_storage:z.marketing?'granted':'denied',ad_user_data:z.marketing?'granted':'denied',ad_personalization:z.marketing?'granted':'denied'});}}catch(e){}`;

// Fonty hostujemy u siebie, przycięte do znaków, których strona faktycznie używa
// (łacina, Latin-1, polskie znaki, wybrana interpunkcja i symbole). Wersje z Google
// Fonts ważyły 184 KB na każde wejście, bo pliki latin i latin-ext zmiennych fontów
// niosły setki glifów dla języków, których tu nie ma.
// Przelicza je scripts/fonty-subset.py, licencje w public/fonts/LICENCJE.md.
const inter = localFont({
    src: "../../public/fonts/inter-subset.woff2",
    variable: "--font-inter",
    weight: "100 900",
    display: "swap",
    adjustFontFallback: "Arial",
});
// Play — font opisów i zwykłego tekstu na stronie (od 8.11.2026, wybór Mateusza).
// Panel /lab zostaje przy Inter (zmienna --font-copy w globals.css).
const play = localFont({
    src: [
        { path: "../../public/fonts/play-regular-subset.woff2", weight: "400", style: "normal" },
        { path: "../../public/fonts/play-bold-subset.woff2", weight: "700", style: "normal" },
    ],
    variable: "--font-play",
    display: "swap",
    adjustFontFallback: "Arial",
});
// preload: false — Syne to nagłówki sekcji. W hero nie rysuje ani jednej litery
// (cały napis to CS Harley), a pierwszy nagłówek Syne jest pod pierwszym ekranem.
// Preload dawał mu priorytet arkusza stylów, który blokuje pierwsze malowanie,
// i podbierał mu łącze. Wczytuje się normalnie, tylko bez pierwszeństwa.
const syne = localFont({
    src: "../../public/fonts/syne-subset.woff2",
    variable: "--font-syne",
    weight: "600 800",
    display: "swap",
    adjustFontFallback: "Arial",
});
// preload: false — tym krojem pisane są wielkie ozdobne napisy w tle i liczniki,
// prawie zawsze poniżej pierwszego ekranu. Nie musi konkurować o łącze z fontem
// tekstu i nagłówków. Wczytuje się normalnie, tylko bez priorytetu.
const goldman = localFont({
    src: "../../public/fonts/goldman-subset.woff2",
    variable: "--font-ava-meridian",
    weight: "700",
    display: "swap",
    preload: false,
    adjustFontFallback: "Arial",
});
const csHarley = localFont({
    src: [
        { path: "../../public/fonts/cs-harley-regular.woff2", weight: "400", style: "normal" },
        { path: "../../public/fonts/cs-harley-bold.woff2", weight: "700", style: "normal" },
    ],
    variable: "--font-cs-harley",
    display: "swap",
});

// color-scheme trafia do <meta> w HTML, więc działa jeszcze przed pobraniem CSS
export const viewport: Viewport = {
    colorScheme: "dark",
    themeColor: "#FFEB52",
};

export const metadata: Metadata = {
    metadataBase: new URL("https://wuyo.pl"),
    title: {
        default: "WUYO: odzież z nadrukiem, druk, logo i strony w Rzeszowie",
        // Sama „WUYO" zamiast „WUYO – Dobra Grafa": Google pokazuje około 60 znaków,
        // a dłuższa końcówka zjadała je podstronom i wpisom blogowym.
        template: "%s | WUYO",
    },
    description: "Strony WWW, logo i identyfikacja wizualna dla firm z Rzeszowa. Szybkie strony na Next.js z SEO, logo od 1 299 zł. Cena bez niespodzianek.",
    keywords: ["tworzenie stron internetowych", "projektant graficzny", "identyfikacja wizualna", "logo design", "strony www Rzeszów", "web design Polska", "Next.js", "grafika reklamowa", "strony internetowe dla firm"],
    authors: [{ name: "WUYO Dobra Grafa", url: "https://wuyo.pl" }],
    creator: "WUYO Dobra Grafa",
    manifest: "/site.webmanifest",
    openGraph: {
        type: "website",
        locale: "pl_PL",
        url: "https://wuyo.pl",
        siteName: "WUYO Dobra Grafa",
        title: "WUYO Dobra Grafa | Strony internetowe i grafika",
        description: "Grafik, który mówi prosto z mostu. Strony www, identyfikacja wizualna i grafiki social media. Logo od 1 299 zł. Termin i cenę znasz przed startem.",
        images: [
            {
                url: "/og-image.webp",
                width: 1200,
                height: 630,
                alt: "WUYO Dobra Grafa, studio stron internetowych i identyfikacji wizualnej",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "WUYO Dobra Grafa | Strony internetowe i grafika",
        description: "Grafik, który mówi prosto z mostu. Strony www, identyfikacja wizualna i grafiki social media. Logo od 1 299 zł.",
        images: ["/og-image.webp"],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
    alternates: {
        canonical: "https://wuyo.pl",
    },
    verification: {
        google: "wGuZz4Ws_-z7QaM1H_Y6kmS_i7kgYVnUxadeldIEEyw",
    },
};

// Jedyny pełny opis firmy w danych strukturalnych. Inne strony odwołują się do niego
// przez BUSINESS_ID. Ocena z Google NIE tutaj (szła na każdą stronę, także blog),
// tylko na stronach, które pokazują opinie.
const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "ProfessionalService"],
    "@id": BUSINESS_ID,
    "name": BUSINESS_NAME,
    "alternateName": "WUYO",
    "description": "Studio z Rzeszowa: koszulki i bluzy z nadrukiem DTF od 1 sztuki, haft od 5 sztuk, projekt i druk wizytówek, ulotek, voucherów i naklejek od 50 sztuk, projektowanie logo, przerysowanie logo do wektora, strony internetowe dla małych firm. Pracownia za Rzeszowem, odbiór w Rzeszowie po umówieniu albo wysyłka.",
    "url": "https://wuyo.pl",
    "logo": "https://wuyo.pl/logo_wuya2.webp",
    "image": ["https://wuyo.pl/logo_wuya2.webp"],
    "email": "kontakt@wuyo.pl",
    "telephone": "+48725182053",
    "founder": {
        "@type": "Person",
        "@id": PERSON_ID,
        "name": PERSON_NAME,
        "jobTitle": "Projektant graficzny i twórca stron internetowych",
        "url": "https://wuyo.pl/o-mnie",
    },
    "areaServed": [
        // Firma bez lokalu dla klientów (spotkania i odbiór w Rzeszowie po umówieniu),
        // więc obszar działania zamiast pinezki w centrum miasta.
        { "@type": "City", "name": "Rzeszów" },
        { "@type": "AdministrativeArea", "name": "Podkarpacie" },
        { "@type": "Country", "name": "Polska" },
    ],
    "priceRange": "119–8489 PLN",
    "currenciesAccepted": "PLN",
    "paymentAccepted": "Przelew bankowy, płatność online Paynow (BLIK, karta, szybki przelew)",
    "openingHoursSpecification": [{
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        "opens": "08:00",
        "closes": "18:00",
    }],
    "address": {
        "@type": "PostalAddress",
        "addressLocality": "Rzeszów",
        "addressRegion": "Podkarpacie",
        "addressCountry": "PL",
    },
    "knowsAbout": [
        "Nadruk DTF na koszulkach i bluzach",
        "Haft na odzieży",
        "Koszulki firmowe z logo",
        "Druk wizytówek i ulotek w małym nakładzie",
        "Projektowanie logo",
        "Przerysowanie logo do wektora",
        "Strony internetowe dla małych firm",
    ],
    "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Usługi WUYO",
        "itemListElement": [
            SERVICE_IDS.odziez,
            SERVICE_IDS.druk,
            SERVICE_IDS.logo,
            SERVICE_IDS.stronyWww,
        ].map((id) => ({ "@type": "Offer", "itemOffered": { "@id": id } })),
    },
    "contactPoint": {
        "@type": "ContactPoint",
        "contactType": "customer service",
        "availableLanguage": "Polish",
        "email": "kontakt@wuyo.pl",
        "telephone": "+48725182053",
    },
    "sameAs": BUSINESS_SAME_AS,
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    // suppressHydrationWarning: layout /en przestawia lang na "en" skryptem przed hydracją.
    // Działa tylko na atrybuty samego <html>, błędy niżej dalej są zgłaszane.
    return (
        <html lang="pl" className="scroll-smooth" style={{ backgroundColor: "#1c1b17" }} suppressHydrationWarning>
            <head>
                {/* Nawiązanie połączenia z serwerem zbierającym zdarzenia GA4 zajmowało
                    324 ms w krytycznej ścieżce. Przeglądarka robi to teraz z wyprzedzeniem.
                    Świadomie BEZ connect.facebook.net — Piksel wczytuje się dopiero po
                    zgodzie i preconnect łączyłby się z Facebookiem u każdego, kto jej nie da. */}
                <link rel="preconnect" href="https://region1.google-analytics.com" />
                <link rel="preconnect" href="https://www.googletagmanager.com" />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
                {/* Consent Mode v2. Zwykły <script>, a nie next/script, bo musi wykonać się
                    przed tagiem Google — inaczej pierwsze zdarzenia poszłyby bez zgody.
                    Domyślnie wszystko zablokowane; zapisany wybór wracającego odwiedzającego
                    czytamy z pamięci przeglądarki od razu, w tym samym skrypcie. */}
                <script dangerouslySetInnerHTML={{ __html: consentDefaultScript }} />
                {GA_ID && (
                    <>
                        {/* lazyOnload, nie afterInteractive: gtag.js to 172 KB, czyli 22%
                            wagi całej strony i największy pojedynczy plik, jaki pobiera
                            przeglądarka. Wczytywany w trakcie ładowania odbierał łącze fontom
                            i kodowi strony. Teraz startuje po wczytaniu strony.
                            Cena: wejścia krótsze niż czas do zdarzenia load mogą nie zostać
                            policzone — przy realnym łączu to ułamek wizyt. */}
                        <Script
                            src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
                            strategy="lazyOnload"
                        />
                        {/* traffic_type: wejścia z podglądów Vercela i localhosta oznaczamy jako
                            ruch wewnętrzny, żeby filtr w GA4 mógł je wyciąć z raportów. */}
                        <Script id="ga4-init" strategy="lazyOnload">
                            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());if(!location.pathname.startsWith('${PRIVATE_PREFIX}'))gtag('config','${GA_ID}',{traffic_type:location.hostname==='wuyo.pl'?'external':'internal'});`}
                        </Script>
                    </>
                )}
                {/* Piksel Meta nie startuje z <head> — wczytuje go <MetaPixel /> dopiero
                    po zgodzie na marketing. Szczegóły w src/components/MetaPixel.tsx. */}
            </head>
            <body suppressHydrationWarning className={`${inter.variable} ${play.variable} ${syne.variable} ${goldman.variable} ${csHarley.variable} font-sans antialiased bg-zinc-950`}>
                {/* Link „Przejdź do treści” (WCAG) jest w layoutach (main) i /en,
                    każdy w swoim języku i tam, gdzie istnieje #main-content. */}
                {children}
                <CookieConsent />
                {META_PIXEL_ID && <MetaPixel pixelId={META_PIXEL_ID} />}
                <PageTracker />
                <VercelStats />
            </body>
        </html>
    );
}

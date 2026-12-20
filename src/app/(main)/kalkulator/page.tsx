import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import { PriceCalculator } from "./PriceCalculator";
import { alternatesFor } from "@/lib/i18n";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
const metadata: Metadata = {
    title: "Kalkulator: ile kosztuje projekt graficzny",
    description: "Sprawdź orientacyjną wycenę projektu w 60 sekund. Logo, strona WWW, druk, social media — wybierz usługę i zobacz, czego się spodziewać.",
    alternates: alternatesFor("calculator", "pl"),
    openGraph: {
        title: "Kalkulator wyceny WUYO: logo, strona, druk, social",
        description: "Interaktywny kalkulator cen. Dowiedz się ile może kosztować Twój projekt przed pierwszym kontaktem.",
        images: ["/og-image.webp"],
        url: "https://wuyo.pl/kalkulator",
    },
};

// Tytuł i opis może podmienić SEO-radca (/lab/seo) bez wdrożenia.
export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/kalkulator", metadata);
}

export default function KalkulatorPage() {
    return (
        <div className="w-full min-h-screen pt-32 pb-24 px-6 md:px-12">
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([["Kalkulator", "/kalkulator"]])) }} />
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-12">
                    <p className="eyebrow mb-4">Bez niespodzianek</p>
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
                        Kalkulator cen
                    </h1>
                    <p className="text-white/60 text-lg leading-relaxed max-w-xl mx-auto">
                        Wybierz usługę i odpowiedz na kilka pytań. Od razu zobaczysz orientacyjną cenę. Dokładną wycenę wysyłam mailem.
                    </p>
                </div>
                <PriceCalculator />
            </div>
        </div>
    );
}

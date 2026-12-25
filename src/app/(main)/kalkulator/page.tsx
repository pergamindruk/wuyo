import type { Metadata } from "next";
import { seoMeta } from "@/lib/seo-overrides";
import { PriceCalculator } from "./PriceCalculator";
import { alternatesFor } from "@/lib/i18n";

import { breadcrumbSchema } from "@/lib/breadcrumbs";
const metadata: Metadata = {
    title: "Kalkulator cen: odzież, druk, logo i strony",
    description: "Druk i odzież z nadrukiem policzysz co do złotówki, logo i stronę orientacyjnie. Wybierz usługę i nakład, a cenę zobaczysz od razu.",
    alternates: alternatesFor("calculator", "pl"),
    openGraph: {
        title: "Kalkulator cen: odzież, druk, logo i strony | WUYO",
        description: "Druk i odzież z nadrukiem policzysz co do złotówki, logo i stronę orientacyjnie. Wybierz usługę i nakład, a cenę zobaczysz od razu.",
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
                        Wybierz usługę i odpowiedz na kilka pytań. Ceny druku i odzieży są dokładne, przy logo i większych stronach orientacyjne. Kwotę i termin potwierdzam po krótkiej rozmowie, zwykle w ciągu 24 godzin w dni robocze.
                    </p>
                </div>
                <PriceCalculator />
            </div>
        </div>
    );
}

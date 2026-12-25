import { GoogleReviews } from "@/components/GoogleReviews";
import { staticGoogleReviews } from "@/data/google-reviews-static";
import { getGoogleReviews } from "@/lib/google-reviews";
import type { Locale } from "@/lib/i18n";

/**
 * Opinie z profilu firmy w Google. Bez kluczy API albo przy błędzie Google
 * pokazujemy te same opinie przepisane ręcznie do google-reviews-static.ts.
 */
export async function TestimonialsSection({ locale = "pl" }: { locale?: Locale } = {}) {
    return <GoogleReviews data={(await getGoogleReviews()) ?? staticGoogleReviews} locale={locale} />;
}

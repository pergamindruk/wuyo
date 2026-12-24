import Image from "next/image";
import { Star, ExternalLink } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { ReviewsTrack } from "@/components/ReviewsTrack";
import type { GoogleReviewsData } from "@/lib/google-reviews";
import { odmienOpinie } from "@/lib/polish-format";
import type { Locale } from "@/lib/i18n";

const T = {
    pl: { eyebrow: "Opinie z Google", h2: "Co mówią klienci", zobacz: "Zobacz w Google", opinia: "Opinia w Google",
          razem: "Pracowaliśmy razem?", dwa: "Dwa zdania w Google znaczą dla małego studia więcej, niż myślisz.", wystaw: "Wystaw opinię",
          zrodlo: "Opinie pochodzą z profilu firmy w Google. Może je tam dodać każdy, kto ma konto Google, a ja nie sprawdzam, czy autor był moim klientem.", ocena: "Ocena" , na: "na 5" },
    en: { eyebrow: "Reviews on Google", h2: "What clients say", zobacz: "See on Google", opinia: "Google review",
          razem: "Worked with me?", dwa: "Two sentences on Google mean more to a small studio than you think.", wystaw: "Leave a review",
          zrodlo: "Reviews come from my Google business profile. Anyone with a Google account can post there and I do not verify that the author was a client. Clients are Polish, so reviews are in Polish.", ocena: "Rated", na: "out of 5" },
} as const;

/** Rządek gwiazdek. Puste gwiazdki zostają, żeby ocena była czytelna od razu. */
function Stars({ rating, size = 14, locale = "pl" }: { rating: number; size?: number; locale?: Locale }) {
    return (
        <span
            // role="img" — bez roli <span> jest „generyczny", a na takim ARIA
            // zabrania aria-label i przeglądarka go ignoruje. Z tą rolą czytnik
            // czyta całą grupkę gwiazdek jako jedną wartość.
            role="img"
            className="inline-flex items-center gap-0.5"
            aria-label={`${T[locale].ocena} ${rating} ${T[locale].na}`}
        >
            {[1, 2, 3, 4, 5].map((i) => (
                <Star
                    key={i}
                    size={size}
                    aria-hidden="true"
                    className={i <= Math.round(rating) ? "text-gold fill-gold" : "text-white/15"}
                />
            ))}
        </span>
    );
}

function Avatar({ src, name }: { src?: string; name: string }) {
    if (src) {
        return (
            <Image
                src={src}
                alt=""
                width={40}
                height={40}
                className="w-10 h-10 rounded-full object-cover shrink-0 border border-white/10"
                unoptimized
            />
        );
    }
    return (
        <div className="w-10 h-10 rounded-full bg-gold/15 border border-gold/25 flex items-center justify-center text-gold font-bold text-sm shrink-0">
            {name.charAt(0)}
        </div>
    );
}

/**
 * Opinie z profilu firmy w Google.
 * Google wymaga podania źródła i nazwiska autora — stąd oznaczenie i odnośniki.
 */
export function GoogleReviews({ data, locale = "pl" }: { data: GoogleReviewsData; locale?: Locale }) {
    const { rating, total, reviews, mapsUrl, writeReviewUrl } = data;
    const t = T[locale];

    return (
        <section className="py-20 relative overflow-hidden">
            <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-gold/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

            <div className="max-w-5xl mx-auto px-6 md:px-12 relative z-10">
                <AnimatedSection className="mb-12">
                    <p className="eyebrow mb-3">{t.eyebrow}</p>
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-8">{t.h2}</h2>

                    {/* Podsumowanie oceny */}
                    <div className="inline-flex flex-wrap items-center gap-x-5 gap-y-3 rounded-2xl border border-white/10 bg-navy-light/60 backdrop-blur-sm px-6 py-4">
                        <span className="text-4xl font-bold text-white leading-none">
                            {locale === "en" ? rating.toFixed(1) : rating.toFixed(1).replace(".", ",")}
                        </span>
                        <span className="flex flex-col gap-1">
                            <Stars rating={rating} size={16} locale={locale} />
                            <span className="text-white/50 text-xs">
                                {locale === "en" ? `${total} reviews on Google` : `${total} ${odmienOpinie(total)} w Google`}
                            </span>
                        </span>
                        {mapsUrl && (
                            <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 py-2 text-gold text-sm font-bold hover:gap-2.5 transition-all sm:ml-2"
                            >
                                {t.zobacz} <ExternalLink size={13} aria-hidden="true" />
                            </a>
                        )}
                    </div>
                </AnimatedSection>
            </div>

            {/* Tor jedzie przez całą szerokość okna — przy siedmiu opiniach siatka
                dwukolumnowa rozpychała stronę na cztery rzędy w pionie. */}
            <div className="relative z-10">
                <ReviewsTrack>
                    {reviews.map((review, i) => (
                        <figure
                            key={`${review.author}-${i}`}
                            className="glass-card p-6 flex flex-col gap-4 shrink-0 snap-start w-[19rem] sm:w-[21rem] lg:w-[23rem]"
                        >
                            <Stars rating={review.rating} locale={locale} />

                            <blockquote lang="pl" className="text-white/75 leading-relaxed text-sm flex-1">
                                &ldquo;{review.text}&rdquo;
                            </blockquote>

                            <figcaption className="flex items-center gap-3 pt-3 border-t border-white/10">
                                <Avatar src={review.authorPhotoUrl} name={review.author} />
                                <span className="min-w-0">
                                    <span className="block text-white font-bold text-sm truncate">
                                        {review.author}
                                    </span>
                                    <span className="block text-white/60 text-xs">{t.opinia}</span>
                                </span>
                            </figcaption>
                        </figure>
                    ))}
                </ReviewsTrack>
            </div>

            <div className="max-w-5xl mx-auto px-6 md:px-12 relative z-10">
                <AnimatedSection className="mt-12 flex flex-col md:flex-row items-center justify-between gap-6 rounded-2xl border border-gold/25 bg-navy-light/40 backdrop-blur-sm px-8 py-8 shadow-[0_0_40px_rgba(255,235,82,0.06)]">
                    <p className="text-center md:text-left">
                        <span className="eyebrow block mb-2">{t.razem}</span>
                        <span className="gold-flow block font-heading text-xl md:text-3xl font-bold leading-snug">
                            {t.dwa}
                        </span>
                    </p>
                    {writeReviewUrl && (
                        <a
                            href={writeReviewUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-gold px-6 py-2.5 rounded-full font-bold text-sm whitespace-nowrap shrink-0"
                        >
                            {t.wystaw}
                        </a>
                    )}
                </AnimatedSection>

                <p className="text-white/50 text-xs mt-6">
                    {t.zrodlo}
                </p>
            </div>
        </section>
    );
}

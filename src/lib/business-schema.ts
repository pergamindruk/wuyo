import { GOOGLE_PROFILE_URL } from "@/data/google-reviews-static";

/**
 * Jedna firma w danych strukturalnych. Wszystkie strony odwołują się do tego samego
 * @id, więc Google widzi jeden biznes, a nie kilka o różnych nazwach.
 * Zmiana nazwy, telefonu albo liczby opinii = zmiana tylko tutaj.
 */
export const BUSINESS_ID = "https://wuyo.pl/#business";
export const BUSINESS_NAME = "WUYO – Dobra Grafa";

/** Miejscowości, w których firma działa na miejscu. Reszta Polski dostaje wysyłkę. */
export const AREA_SERVED = ["Rzeszów", "Boguchwała", "Łańcut"].map((name) => ({ "@type": "City", name }));

export const BUSINESS_SAME_AS = [
    "https://www.facebook.com/wuyo.dobra.grafa",
    "https://www.instagram.com/wuyo.pl/",
    GOOGLE_PROFILE_URL,
];

/** Krótkie odwołanie do firmy, np. jako provider usługi albo publisher wpisu. */
export const BUSINESS_REF = {
    "@type": "LocalBusiness",
    "@id": BUSINESS_ID,
    name: BUSINESS_NAME,
    url: "https://wuyo.pl",
} as const;

// Bez AggregateRating dla własnej firmy (self-serving review, Google go nie pokazuje
// i walidator ostrzega). Opinie są w treści strony z linkiem do profilu Google.

/** Osoba prowadząca studio. Ten sam węzeł w stopce firmy, na /o-mnie i jako autor wpisów. */
export const PERSON_ID = "https://wuyo.pl/o-mnie#person";
export const PERSON_NAME = "Mateusz Machoś";

export const PERSON_REF = {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON_NAME,
    url: "https://wuyo.pl/o-mnie",
} as const;

/** @id usług. Strony usług podają je w swoim Service, katalog firmy w layout.tsx się do nich odwołuje. */
export const SERVICE_IDS = {
    odziez: "https://wuyo.pl/odziez#service",
    druk: "https://wuyo.pl/druk#service",
    logo: "https://wuyo.pl/logo#service",
    stronyWww: "https://wuyo.pl/strony-www#service",
} as const;

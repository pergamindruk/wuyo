/** Usługi do wyboru w formularzu na /kontakt. Kluczy używa też kalkulator w linku ?usluga=. */
export const BRIEF_SERVICES = {
    odziez: "Odzież z nadrukiem",
    druk: "Wizytówki, ulotki i inny druk",
    logo: "Logo i identyfikacja",
    www: "Strona internetowa",
    social: "Grafiki do internetu",
    inne: "Coś innego",
} as const;

export type BriefService = keyof typeof BRIEF_SERVICES;

export function isBriefService(v: unknown): v is BriefService {
    return typeof v === "string" && Object.hasOwn(BRIEF_SERVICES, v);
}

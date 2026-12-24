// Osobno od regulaminu, żeby przeglądarka przy płatności nie pobierała całej jego treści.

export const VAT_LINE = "Sprzedawca korzysta ze zwolnienia z VAT (art. 113 ust. 1 ustawy o VAT), więc ceny i faktury nie zawierają tego podatku.";
export const NO_RETURN_LINE =
    "Rzeczy z nadrukiem powstają według Twojego projektu, dlatego nie przysługuje na nie zwrot w 14 dni bez podania przyczyny (art. 38 ust. 1 pkt 3 ustawy o prawach konsumenta). Reklamację możesz złożyć zawsze.";
/** Usługa to nie towar na zamówienie: od niej konsument może odstąpić w 14 dni (art. 27, 35 i 38 ust. 1 pkt 1). */
export const SERVICE_LINE =
    "Projekt graficzny i nadruk na Twoich ubraniach to usługi. Możesz od nich odstąpić w ciągu 14 dni od zawarcia umowy, bez podania przyczyny.";
export const CANCEL_LINE = "Podgląd wysyłam przed drukiem. Do jego akceptacji możesz zrezygnować bez kosztów.";
export const CANCEL_DESIGN_LINE = "Z płatnego projektu zrezygnujesz bez kosztów, zanim zacznę go robić.";
export const SHIPPING_PAYMENT_LINE = "Wysyłam tylko na terenie Polski. Płatność w złotych: BLIK, szybki przelew albo karta.";

/** Kiedy zacząć usługę: teraz (wyraźne żądanie z art. 21 ust. 2) albo po terminie na odstąpienie. */
export type ServiceStart = "now" | "later";
export const SERVICE_START: Record<ServiceStart, { label: string; text: string }> = {
    now: {
        label: "Zacznij od razu",
        text: "Żądam rozpoczęcia usługi przed upływem 14 dni na odstąpienie od umowy. Wiem, że jeśli odstąpię w trakcie, zapłacę za część już wykonaną, a po wykonaniu całej usługi stracę prawo do odstąpienia.",
    },
    later: { label: "Zacznij po 14 dniach", text: "Praca ruszy dopiero, gdy minie czas na odstąpienie od umowy." },
};
export function isServiceStart(v: unknown): v is ServiceStart {
    return v === "now" || v === "later";
}

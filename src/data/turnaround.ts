// Typowe terminy na stronach usług. Wartości wpisuje tylko właściciel: null = brak decyzji, strona nic nie pokazuje.
// Po wpisaniu pary [od, do] zdanie pojawia się samo na stronie danej usługi.

export type TurnaroundId = "wizytowki" | "ulotki" | "vouchery" | "naklejki" | "odziez" | "logo" | "strony-www";

/** Dni robocze [od, do] od akceptacji pliku. TODO: DECISION_REQUIRED, czeka na właściciela. */
export const TURNAROUND_DAYS: Record<TurnaroundId, readonly [number, number] | null> = {
    wizytowki: null,
    ulotki: null,
    vouchery: null,
    naklejki: null,
    odziez: null,
    logo: null,
    "strony-www": null,
};

const LABELS: Record<TurnaroundId, string> = {
    wizytowki: "Wizytówki",
    ulotki: "Ulotki",
    vouchery: "Vouchery",
    naklejki: "Naklejki",
    odziez: "Odzież z nadrukiem",
    logo: "Logo",
    "strony-www": "Strona internetowa",
};

/** Zdania o terminie dla podanych usług, bez tych, o których właściciel jeszcze nie zdecydował. */
export function turnaroundLines(ids: readonly TurnaroundId[]): string[] {
    return ids.flatMap((id) => {
        const days = TURNAROUND_DAYS[id];
        return days
            ? [`${LABELS[id]}: zwykle ${days[0]}–${days[1]} dni roboczych od akceptacji pliku; dokładny termin potwierdzam przy zamówieniu.`]
            : [];
    });
}

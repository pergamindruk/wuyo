/**
 * Stałe modułu /lab/wyceny. Własna firma: zwolnienie z VAT (art. 113), skala 12/32%.
 * ZUS społeczny pomijamy (koszt miesięczny, liczony w /lab/finances).
 */

/** Stawka godzinowa z CENNIK.md 1.8 (netto). Cena końcowa liczona jak reszta: koncowa(). */
export const STAWKA_H_NETTO = 130

/** Próg ostrzeżenia: tyle musi zostać na rękę za godzinę pracy. */
export const PROG_NA_REKE_H = 100

/** Minimum całego zlecenia i minimum druku w cenie końcowej (CENNIK.md 3C: 369 / 99 zł brutto; 99 zł to 50 wizytówek z pliku). */
export const MIN_ZLECENIE_GROSZE = 36_900
export const MIN_DRUK_GROSZE = 9_900

/** Skala podatkowa, pierwszy próg. Kwoty wolnej nie liczymy (wycena pokazuje zysk krańcowy). */
export const PIT = 0.12
/** Składka zdrowotna na skali: 9% dochodu. Przełącznik w wycenie. */
export const ZDROWOTNA = 0.09

/** Przy zwolnieniu z VAT nie odliczasz VAT od zakupów: koszt = netto z faktury × 1,23. */
export const VAT_ZAKUP = 1.23

export const EKSPRES = 0.3
export const RABAT_MAX = 0.2

/**
 * Cena końcowa z kwoty netto z CENNIK.md: netto × 1,23, w górę do końcówki 9
 * (zasada z CENNIK.md, część 3B: 99 → 129, 159 → 199, 890 → 1 099).
 */
export function koncowa(nettoZl: number): number {
    const brutto = Math.ceil(nettoZl * 1.23 - 1e-9)
    const r = brutto % 10
    return (r === 9 ? brutto : brutto + ((9 - r + 10) % 10)) * 100
}

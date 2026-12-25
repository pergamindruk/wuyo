/**
 * Przełączniki sklepu. Zmieniasz je tutaj albo w zmiennych środowiskowych (Vercel), bez ruszania reszty kodu.
 *
 * NEXT_PUBLIC_SHOP_LAUNCHED=1  sklep w menu, w mapie strony i widoczny dla Google; /druk dodaje do wspólnego koszyka
 * SHOP_DEMO=1                  tryb podglądu na komputerze: zamówienia nie idą do bazy, na maila ani do bramki
 * SHOP_PROMO_CODES=KOD:10      kody rabatowe (KOD:procent, po przecinku); bez tej zmiennej pole jest widoczne, ale żaden kod nie działa
 */

/** Bez tej zmiennej /sklep działa pod swoim adresem, ale nie ma go w menu, w mapie strony ani w Google. */
export const SHOP_LAUNCHED = process.env.NEXT_PUBLIC_SHOP_LAUNCHED === "1";

/** Tryb podglądu nigdy nie włączy się na Vercelu, nawet gdy ktoś wpisze tam zmienną. */
export function shopDemo(): boolean {
    return process.env.SHOP_DEMO === "1" && process.env.VERCEL !== "1";
}

/** Adres do linków, które klient wysyła dalej. W podglądzie lokalny, poza nim zawsze wuyo.pl. */
export function siteUrl(): string {
    return shopDemo() ? "http://localhost:3111" : "https://wuyo.pl";
}

/**
 * Próg darmowej dostawy w groszach, liczony po rabatach. null = brak.
 * Decyzja właściciela 25.12.2026: brak, żeby nie dokładać do wysyłki (wcześniej 290 zł).
 */
export const FREE_DELIVERY_FROM_GROSZE: number | null = null;

/** Każdy kolejny produkt druku taniej o tyle procent (obietnica z /druk i /cennik). Nigdy od projektu. */
export const NEXT_PRINT_DISCOUNT_PERCENT = 15;

/** Rabat na kolejny druk działa od tej wartości zamówienia: wszystkie pozycje z projektami, przed rabatem i bez dostawy. */
export const NEXT_PRINT_DISCOUNT_FROM_GROSZE = 19900;

/** Imię, ksywka albo numer na sztuce odzieży, w groszach. */
export const NAME_PRINT_GROSZE = 1900;

/** Drugie miejsce nadruku na koszulce albo bluzie, w groszach za sztukę. */
export const SECOND_PRINT_GROSZE = 2500;

export const SHOP_HOME = "/sklep";
export const CART_PATH = "/sklep/koszyk";
export const DELIVERY_PATH = "/sklep/zamowienie/dostawa";
export const PAYMENT_PATH = "/sklep/zamowienie/platnosc";
export const CONFIRMATION_PATH = "/sklep/zamowienie/potwierdzenie";
export const TERMS_PATH = "/sklep/regulamin";
/** Regulamin zamówień spoza sklepu (koszyk na /druk, mail, WhatsApp). */
export const SALES_TERMS_PATH = "/regulamin";
export const RETURNS_PATH = "/sklep/zwroty";
export const WITHDRAWAL_PATH = "/sklep/odstapienie";
export const DELIVERY_INFO_PATH = "/sklep/dostawa";
export const TEAM_PATH = "/sklep/dla-ekipy";

export function categoryPath(id: string): string {
    return `${SHOP_HOME}/kategoria/${id}`;
}

export function productPath(slug: string): string {
    return `${SHOP_HOME}/${slug}`;
}

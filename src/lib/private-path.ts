/** Strony, których adres jest sekretem (zamówienie klienta, lista ekipy). Nie wysyłamy go do żadnych statystyk. */
export const PRIVATE_PREFIX = "/sklep/moje/";

export function isPrivatePath(pathname: string): boolean {
    return pathname.startsWith(PRIVATE_PREFIX);
}

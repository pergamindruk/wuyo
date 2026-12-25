/**
 * Katalog pozycji do wycen indywidualnych. Źródło: CENNIK.md (części 1–4, 3B).
 * Zmieniasz cenę w CENNIK.md → zmień tutaj netto. Cena dla klienta liczy się sama: koncowa().
 * Logo, logo z księgą i strony (21.12.2026): netto = brutto / 1,23 z CENNIK.md 3C, koncowa() daje 1 299 / 1 699 / 2 699 / 3 999.
 * Odzież ma ceny wprost z części 3B (tam zaokrąglenie do pełnych kwot, nie do 9).
 *
 * `godziny` to szacunek Twojej pracy na 1 sztukę pozycji. Z tego liczy się „na rękę za godzinę”.
 * To moje założenia startowe: popraw je po pierwszych zleceniach.
 * `koszt` łączy pozycję z kosztem zakupu z tabeli quote_costs: { key, ile } = ile jednostek kosztu na 1 sztukę.
 */
import { CARD } from '@/data/price-tokens'
import { koncowa, STAWKA_H_NETTO } from './settings'

export type Kat = 'projekt' | 'druk' | 'dtf' | 'www' | 'godziny'

export const KAT_LABEL: Record<Kat, string> = {
    projekt: 'Projekt',
    druk: 'Druk',
    dtf: 'Odzież DTF',
    www: 'Strony',
    godziny: 'Godziny',
}

/** Kategorie, na które wolno dać rabat (CENNIK.md: do 20% na druk, nigdy na projekt). */
export const KAT_RABAT: Kat[] = ['druk', 'dtf']

export type KosztRef = { key: string; ile: number }

export type CatalogItem = {
    id: string
    kat: Kat
    nazwa: string
    jednostka: string
    /** Cena końcowa dla klienta (zwolnienie z VAT), grosze. */
    cenaGrosze: number
    godziny: number
    koszt?: KosztRef[]
    /** Cena „od”: pokaż, że trzeba ją sprawdzić przy dużym zakresie. */
    od?: boolean
}

type Row = [id: string, kat: Kat, nazwa: string, jednostka: string, netto: number, godziny: number, opts?: { od?: boolean; koszt?: KosztRef[]; cena?: number }]

const ROWS: Row[] = [
    // 1.1 Marka i logo
    ['logo', 'projekt', 'Logo: 3 wersje (pozioma, pionowa, mono)', 'szt.', 1056, 10, { od: true }],
    ['logo-lifting', 'projekt', 'Lifting istniejącego logo', 'szt.', 1000, 10, { od: true }],
    ['logo-ksiega', 'projekt', 'Logo + mini księga znaku', 'szt.', 1381, 13],
    ['ksiega', 'projekt', 'Mini księga znaku (do istniejącego logo)', 'szt.', 590, 5],
    ['stopka', 'projekt', 'Stopka mailowa', 'szt.', 250, 1.5],
    ['papier-firmowy', 'projekt', 'Papier firmowy', 'szt.', 140, 1],
    ['teczka', 'projekt', 'Teczka ofertowa A4', 'szt.', 220, 2],
    // 1.2 Materiały drukowane: projekt
    ['p-wizytowka-1', 'projekt', 'Projekt wizytówki jednostronnej', 'szt.', 160, 1.5, { cena: CARD.fee * 100 }],
    ['p-wizytowka-2', 'projekt', 'Projekt wizytówki dwustronnej', 'szt.', 160, 2, { cena: CARD.fee * 100 }],
    ['p-ulotka-a6-1', 'projekt', 'Projekt ulotki A6 / DL, jednostronnej', 'szt.', 190, 2],
    ['p-ulotka-a6-2', 'projekt', 'Projekt ulotki A6 / DL, dwustronnej', 'szt.', 240, 2.5],
    ['p-ulotka-a5-1', 'projekt', 'Projekt ulotki A5, jednostronnej', 'szt.', 260, 2.5],
    ['p-ulotka-a5-2', 'projekt', 'Projekt ulotki A5, dwustronnej', 'szt.', 300, 3],
    ['p-ulotka-a4', 'projekt', 'Projekt ulotki A4 / składanej do DL', 'szt.', 330, 3.5],
    ['p-plakat', 'projekt', 'Projekt plakatu A3–A2', 'szt.', 350, 3],
    ['p-voucher', 'projekt', 'Projekt vouchera / bonu', 'szt.', 220, 2],
    ['p-certyfikat', 'projekt', 'Projekt certyfikatu / dyplomu', 'szt.', 210, 2],
    ['p-menu', 'projekt', 'Projekt menu A4', 'szt.', 280, 3],
    ['p-katalog', 'projekt', 'Katalog / menu do 8 stron', 'szt.', 480, 5, { od: true }],
    ['p-naklejka', 'projekt', 'Projekt naklejki / etykiety', 'szt.', 160, 1.5, { od: true }],
    ['p-etykieta', 'projekt', 'Etykieta produktowa (do 2 stron)', 'szt.', 180, 2, { od: true }],
    ['p-opakowanie', 'projekt', 'Opakowanie: pudełko, torebka, sleeve', 'szt.', 400, 4, { od: true }],
    ['p-znakowanie', 'projekt', 'Projekt znakowania odzieży (nadruk z logo klienta)', 'szt.', 160, 1.5, { od: true }],
    // 1.3 Reklama zewnętrzna: projekt
    ['p-baner-3', 'projekt', 'Projekt baneru do 3 m²', 'szt.', 350, 3, { od: true }],
    ['p-baner-8', 'projekt', 'Projekt baneru 3–8 m²', 'szt.', 390, 3.5],
    ['p-baner-15', 'projekt', 'Projekt baneru 8–15 m²', 'szt.', 520, 4.5],
    ['p-baner-xl', 'projekt', 'Projekt baneru powyżej 15 m²', 'szt.', 650, 5.5, { od: true }],
    ['p-rollup', 'projekt', 'Projekt roll-upu', 'szt.', 330, 3],
    ['p-szyld', 'projekt', 'Projekt szyldu / kasetonu', 'szt.', 450, 4, { od: true }],
    ['p-witryna', 'projekt', 'Projekt oklejenia witryny', 'szt.', 390, 3.5, { od: true }],
    // 1.4 Wizualizacje
    ['wiz-mockup', 'projekt', 'Wizualizacja na mockupie', 'szt.', 120, 1],
    ['wiz-zdjecie', 'projekt', 'Wizualizacja na zdjęciu klienta', 'szt.', 200, 1.5],
    // 1.5 Social media
    ['sm-grafika', 'projekt', 'Grafika social (post / story)', 'szt.', 150, 1],
    ['sm-karuzela', 'projekt', 'Karuzela do 6 slajdów', 'szt.', 220, 2, { od: true }],
    ['sm-start', 'projekt', 'Zestaw startowy social media', 'szt.', 550, 5, { od: true }],
    ['sm-4', 'projekt', 'Pakiet 4 grafik social', 'pakiet', 520, 4],
    ['sm-8', 'projekt', 'Pakiet 8 grafik social', 'pakiet', 950, 7.5],
    ['sm-12', 'projekt', 'Pakiet 12 grafik social', 'pakiet', 1350, 10.5],
    // 1.6 Wesela
    ['wes-komplet', 'projekt', 'Komplet weselny: plan, menu, winietki, zaproszenie', 'komplet', 590, 5],
    ['wes-zaproszenie', 'projekt', 'Zaproszenie', 'szt.', 220, 2],
    // 1.7 Skład z materiałów klienta
    ['sklad', 'projekt', 'Skład z materiałów klienta (ulotka, plakat, wizytówka)', 'szt.', 200, 1.5],
    ['sklad-baner', 'projekt', 'Skład baneru z materiałów klienta', 'szt.', 250, 2],

    // 2.x Druk (sam druk z gotowego pliku). Materiał: notatka z CENNIK.md 2.1, ok. 0,90 zł/szt.
    // Wizytówki: cena ze strony (print-products.ts), netto tylko informacyjnie.
    ['d-wiz-50', 'druk', 'Wizytówki 50 szt. mat/błysk (druk)', 'nakład', 80, 0.5, { cena: CARD.f50 * 100, koszt: [{ key: 'druk_wizytowka', ile: 50 }] }],
    ['d-wiz-100', 'druk', 'Wizytówki 100 szt. mat/błysk (druk)', 'nakład', 113, 0.7, { cena: CARD.f100 * 100, koszt: [{ key: 'druk_wizytowka', ile: 100 }] }],
    ['d-wiz-200', 'druk', 'Wizytówki 200 szt. mat/błysk (druk)', 'nakład', 153, 0.9, { cena: CARD.f200 * 100, koszt: [{ key: 'druk_wizytowka', ile: 200 }] }],
    ['d-wiz-500', 'druk', 'Wizytówki 500 szt. mat/błysk (druk)', 'nakład', 234, 1.7, { cena: CARD.f500 * 100, koszt: [{ key: 'druk_wizytowka', ile: 500 }] }],
    ['d-wiz-1000', 'druk', 'Wizytówki 1000 szt. mat/błysk (druk)', 'nakład', 348, 3, { cena: CARD.f1000 * 100, koszt: [{ key: 'druk_wizytowka', ile: 1000 }] }],
    ['d-wiz-st-50', 'druk', 'Wizytówki 50 szt. soft-touch (druk)', 'nakład', 104, 0.5, { cena: CARD.s50 * 100, koszt: [{ key: 'druk_wizytowka', ile: 50 }] }],
    ['d-wiz-st-100', 'druk', 'Wizytówki 100 szt. soft-touch (druk)', 'nakład', 145, 0.7, { cena: CARD.s100 * 100, koszt: [{ key: 'druk_wizytowka', ile: 100 }] }],
    ['d-wiz-st-200', 'druk', 'Wizytówki 200 szt. soft-touch (druk)', 'nakład', 202, 0.9, { cena: CARD.s200 * 100, koszt: [{ key: 'druk_wizytowka', ile: 200 }] }],
    ['d-wiz-st-500', 'druk', 'Wizytówki 500 szt. soft-touch (druk)', 'nakład', 308, 1.7, { cena: CARD.s500 * 100, koszt: [{ key: 'druk_wizytowka', ile: 500 }] }],
    ['d-wiz-st-1000', 'druk', 'Wizytówki 1000 szt. soft-touch (druk)', 'nakład', 462, 3, { cena: CARD.s1000 * 100, koszt: [{ key: 'druk_wizytowka', ile: 1000 }] }],
    ['d-ul-50', 'druk', 'Ulotki A5 50 szt. (druk)', 'nakład', 119, 0.5, { koszt: [{ key: 'druk_ulotka_a5', ile: 50 }] }],
    ['d-ul-100', 'druk', 'Ulotki A5 100 szt. (druk)', 'nakład', 189, 0.7, { koszt: [{ key: 'druk_ulotka_a5', ile: 100 }] }],
    ['d-ul-150', 'druk', 'Ulotki A5 150 szt. (druk)', 'nakład', 239, 0.8, { koszt: [{ key: 'druk_ulotka_a5', ile: 150 }] }],
    ['d-ul-300', 'druk', 'Ulotki A5 300 szt. (druk)', 'nakład', 359, 1.2, { koszt: [{ key: 'druk_ulotka_a5', ile: 300 }] }],
    ['d-vou-50', 'druk', 'Vouchery 50 szt. (druk)', 'nakład', 109, 0.5, { koszt: [{ key: 'druk_wizytowka', ile: 50 }] }],
    ['d-vou-100', 'druk', 'Vouchery 100 szt. (druk)', 'nakład', 179, 0.7, { koszt: [{ key: 'druk_wizytowka', ile: 100 }] }],
    ['d-nak-50', 'druk', 'Naklejki 50 szt. (druk + cięcie)', 'nakład', 89, 0.7, { koszt: [{ key: 'druk_naklejka', ile: 50 }] }],
    ['d-nak-100', 'druk', 'Naklejki 100 szt. (druk + cięcie)', 'nakład', 149, 1, { koszt: [{ key: 'druk_naklejka', ile: 100 }] }],
    ['d-nak-200', 'druk', 'Naklejki 200 szt. (druk + cięcie)', 'nakład', 229, 1.5, { koszt: [{ key: 'druk_naklejka', ile: 200 }] }],
    ['d-plakat-a4', 'druk', 'Plakat A4 (druk)', 'szt.', 29, 0.1],
    ['d-plakat-a3', 'druk', 'Plakat A3 (druk)', 'szt.', 39, 0.1],
    ['d-mag-50', 'druk', 'Magnesy reklamowe 50 szt.', 'nakład', 229, 0.7],
    ['d-mag-100', 'druk', 'Magnesy reklamowe 100 szt.', 'nakład', 379, 1],
    ['d-kop-25', 'druk', 'Koperty z nadrukiem 25 szt.', 'nakład', 69, 0.4],
    ['d-kop-50', 'druk', 'Koperty z nadrukiem 50 szt.', 'nakład', 119, 0.5],

    // 2.9 Odzież DTF: ceny końcowe z części 3B. Czas: wgrzanie + pakowanie.
    ['dtf-koszulka-1', 'dtf', 'Koszulka z nadrukiem DTF (1–4 szt.)', 'szt.', 79, 0.25, { cena: 9_900, koszt: [{ key: 'koszulka', ile: 1 }] }],
    ['dtf-koszulka-5', 'dtf', 'Koszulka z nadrukiem DTF (od 5 szt.)', 'szt.', 65, 0.2, { cena: 8_000, koszt: [{ key: 'koszulka', ile: 1 }] }],
    ['dtf-koszulka-20', 'dtf', 'Koszulka z nadrukiem DTF (od 20 szt.)', 'szt.', 49, 0.15, { cena: 6_000, koszt: [{ key: 'koszulka', ile: 1 }] }],
    ['dtf-bluza-1', 'dtf', 'Bluza z nadrukiem DTF (1–4 szt.)', 'szt.', 199, 0.25, { cena: 24_900, koszt: [{ key: 'bluza', ile: 1 }] }],
    ['dtf-bluza-5', 'dtf', 'Bluza z nadrukiem DTF (od 5 szt.)', 'szt.', 169, 0.2, { cena: 21_000, koszt: [{ key: 'bluza', ile: 1 }] }],
    ['dtf-bluza-20', 'dtf', 'Bluza z nadrukiem DTF (od 20 szt.)', 'szt.', 139, 0.15, { cena: 17_000, koszt: [{ key: 'bluza', ile: 1 }] }],
    ['dtf-czapka', 'dtf', 'Czapka z nadrukiem', 'szt.', 69, 0.2, { koszt: [{ key: 'czapka', ile: 1 }] }],
    ['dtf-maly', 'dtf', 'Nadruk na odzieży klienta, mały wzór (do A5)', 'szt.', 45, 0.15, { od: true }],
    ['dtf-duzy', 'dtf', 'Nadruk na odzieży klienta, duży wzór (cały przód)', 'szt.', 65, 0.2, { od: true }],
    ['dtf-imie', 'dtf', 'Imię / numer na odzieży (dopłata)', 'szt.', 15, 0.1, { od: true }],

    // 4.1 Strony
    ['www-landing', 'www', 'Landing page / one-page (Next.js, SEO, responsywna)', 'szt.', 2194, 18, { od: true, koszt: [{ key: 'domena_hosting', ile: 1 }] }],
    ['www-firmowa', 'www', 'Strona firmowa do 5 podstron', 'szt.', 3251, 28, { koszt: [{ key: 'domena_hosting', ile: 1 }] }],
    ['www-wp', 'www', 'Strona firmowa WordPress do 5 podstron', 'szt.', 3251, 28, { koszt: [{ key: 'domena_hosting', ile: 1 }] }],
    ['www-sklep', 'www', 'Sklep internetowy / WooCommerce do 30 produktów', 'szt.', 6900, 60, { od: true, koszt: [{ key: 'domena_hosting', ile: 1 }] }],
    ['www-sekcja', 'www', 'Dodatkowa sekcja na istniejącej stronie', 'szt.', 100, 1, { od: true }],
    ['www-podstrona', 'www', 'Dodatkowa podstrona', 'szt.', 390, 3.5, { od: true }],
    // 4.3 Abonamenty opieki: wycofane 21.12.2026, poza wyceną.

    // 1.8 Praca godzinowa
    ['godzina', 'godziny', 'Praca projektowa / DTP / poprawki', 'h', STAWKA_H_NETTO, 1],
]

export const CATALOG: CatalogItem[] = ROWS.map(([id, kat, nazwa, jednostka, netto, godziny, o]) => ({
    id,
    kat,
    nazwa,
    jednostka,
    cenaGrosze: o?.cena ?? koncowa(netto),
    godziny,
    ...(o?.koszt ? { koszt: o.koszt } : {}),
    ...(o?.od ? { od: true } : {}),
}))

export const CATALOG_BY_ID = new Map(CATALOG.map((c) => [c.id, c]))

/** Cena końcowa za 1 h pracy (pozycje własne liczone godzinami). */
export const STAWKA_H_GROSZE = CATALOG_BY_ID.get('godzina')!.cenaGrosze

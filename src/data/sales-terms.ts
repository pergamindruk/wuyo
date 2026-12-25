// Regulamin zamówień spoza sklepu: koszyk na /druk, formularz, mail, WhatsApp i telefon.
// Wspólne zasady (reklamacje, odzież klienta, spory, postanowienia końcowe) bierzemy z regulaminu sklepu,
// żeby oba dokumenty mówiły to samo. Własne są punkty, w których zamawianie wygląda inaczej.

import { COMPANY } from "@/lib/company";
import { NEXT_PRINT_DISCOUNT_FROM_GROSZE, NEXT_PRINT_DISCOUNT_PERCENT } from "@/lib/shop/config";
import { FULFILLMENT_OPTIONS, KURIER_C_GROSZE, PACZKOMAT_C_GROSZE, PACZKOMAT_B_GROSZE, formatGrosze } from "@/lib/print-order";
import { SERVICE_START, VAT_LINE } from "@/data/shop/legal-lines";
import { SELLER_LINE, TERMS, type TermsSection } from "@/data/shop/terms";

export const SALES_TERMS_UPDATED = "25 grudnia 2026";

function shared(id: string): string[] {
    const s = TERMS.find((t) => t.id === id);
    if (!s) throw new Error(`Brak punktu regulaminu: ${id}`);
    return s.items;
}

const SECTIONS: TermsSection[] = [
    {
        id: "ogolne",
        title: "Informacje ogólne",
        items: [
            "Regulamin dotyczy zamówień składanych na stronie wuyo.pl (koszyk na stronie /druk i formularz), mailem, przez WhatsApp i telefonicznie.",
            `Sprzedawcą jest ${SELLER_LINE}, przedsiębiorca wpisany do Centralnej Ewidencji i Informacji o Działalności Gospodarczej (CEIDG). Kontakt i adres do reklamacji: ${COMPANY.email}, telefon ${COMPANY.phone}, adres pocztowy jak wyżej.`,
            "Konsument to osoba fizyczna, która kupuje w celu niezwiązanym bezpośrednio z działalnością gospodarczą lub zawodową. Takie same prawa przy reklamacji i odstąpieniu ma osoba prowadząca jednoosobową działalność, dla której zakup nie ma charakteru zawodowego (dalej: Przedsiębiorca na prawach konsumenta).",
            "Produkt to rzecz wykonana według projektu Klienta, na przykład wizytówki albo koszulka z nadrukiem. Usługa to projekt graficzny, strona internetowa albo nadruk na ubraniach Klienta. Podgląd to obraz albo PDF, który Klient akceptuje przed drukiem.",
        ],
    },
    {
        id: "zamowienie",
        title: "Składanie zamówienia",
        items: [
            "W koszyku na stronie /druk Klient wybiera produkt, nakład i wykończenie, dodaje plik, podaje dane i sposób odbioru. Przed wysłaniem widzi ceny, rabat, koszt dostawy i sumę. Do tego momentu może wszystko poprawić.",
            "Przycisk „Wyślij zamówienie” wysyła zamówienie do sprawdzenia. Automatyczny mail z numerem potwierdza tylko, że zamówienie dotarło. Do maila dołączony jest ten regulamin ze wzorem odstąpienia.",
            "Umowa zostaje zawarta, gdy Sprzedawca potwierdzi mailem zamówienie, cenę i termin, a Klient zaakceptuje te warunki albo zapłaci. Do tej chwili każda strona może zrezygnować bez kosztów. Przy zamówieniu przez telefon albo WhatsApp Sprzedawca też potwierdza warunki mailem i przesyła regulamin.",
            "Strony internetowe i większe projekty wykonuję na podstawie osobnej umowy. Jeśli różni się od regulaminu, ważniejsza jest umowa, z zachowaniem praw Konsumenta.",
        ],
    },
    {
        id: "pliki",
        title: "Projekt i Podgląd",
        items: [
            "Plik (PDF, PNG, JPG albo TIFF, do 25 MB) Klient dodaje w koszyku albo wysyła mailem lub przez WhatsApp.",
            "Sprzedawca bezpłatnie sprawdza, czy plik nadaje się do druku, i wysyła Podgląd. Klient akceptuje go w wiadomości albo prosi o poprawki. Druk zaczyna się po akceptacji i po zaksięgowaniu płatności.",
            "Klient sprawdza na Podglądzie pisownię, dane i numery. Jeśli zaakceptuje błąd, który był w przesłanej przez niego treści, Produkt zgodny z tym Podglądem jest w tym zakresie zgodny z umową.",
            ...shared("pliki").slice(3),
        ],
    },
    {
        id: "ceny",
        title: "Ceny i płatności",
        items: [
            `Ceny są podane w złotych polskich i są kwotami do zapłaty. ${VAT_LINE} Ceny są takie same dla wszystkich, strona nie dopasowuje ich automatycznie do osoby.`,
            `Gdy wartość zamówienia przed rabatem wynosi co najmniej ${NEXT_PRINT_DISCOUNT_FROM_GROSZE / 100} zł (bez kosztu dostawy), przy kilku produktach druku najdroższy jest w pełnej cenie, a każdy kolejny jest tańszy o ${NEXT_PRINT_DISCOUNT_PERCENT}%. Rabat nie obejmuje projektu graficznego, odzieży, zestawów ani pakietu 100 wizytówek z projektem.`,
            "Klient płaci przelewem po potwierdzeniu zamówienia i terminu. Drobne zamówienia opłaca w całości przed realizacją, przy większych wpłaca 50% zaliczki, a resztę przy odbiorze.",
            "Klient dostaje dokument sprzedaży wymagany przepisami. Firma, która poda NIP, dostaje fakturę bez VAT.",
        ],
    },
    {
        id: "dostawa",
        title: "Termin i dostawa",
        items: [
            "Termin Sprzedawca potwierdza mailem po sprawdzeniu pliku i uzgodnieniu zakresu prac. Jeśli strony nie umówią się inaczej, Klient dostaje Produkt najpóźniej 30 dni od zawarcia umowy.",
            "Sprzedawca wysyła zamówienia tylko na terenie Polski. Sposoby dostawy:",
            ...FULFILLMENT_OPTIONS.map((o) => `• ${o.label}: ${formatGrosze(o.priceGrosze)}${o.id === "paczkomat" ? `, a przy większej paczce ${formatGrosze(PACZKOMAT_B_GROSZE)}` : ""}`),
            `Największa paczka (gabaryt C InPost) kosztuje ${formatGrosze(PACZKOMAT_C_GROSZE)} do Paczkomatu i ${formatGrosze(KURIER_C_GROSZE)} kurierem. Ostateczny koszt dostawy Sprzedawca podaje w potwierdzeniu zamówienia, przed zapłatą.`,
            ...shared("dostawa").slice(-2),
        ],
    },
    { id: "wlasna-odziez", title: "Nadruk na odzieży Klienta", items: shared("wlasna-odziez") },
    {
        id: "odstapienie",
        title: "Odstąpienie od umowy",
        items: [
            "Konsument i Przedsiębiorca na prawach konsumenta mogą odstąpić od umowy zawartej na odległość w ciągu 14 dni, bez podania przyczyny, z wyjątkami opisanymi niżej.",
            "Produkty. Prawo odstąpienia nie dotyczy rzeczy wyprodukowanych według specyfikacji Klienta albo służących zaspokojeniu jego zindywidualizowanych potrzeb (art. 38 ust. 1 pkt 3 ustawy z 30 maja 2014 r. o prawach konsumenta, t.j. Dz.U. z 2026 r. poz. 1244). Tak powstaje każdy druk i każda odzież z nadrukiem według projektu Klienta.",
            `Usługi. Od płatnego projektu graficznego, strony internetowej i nadruku na ubraniach Klienta można odstąpić w ciągu 14 dni od zawarcia umowy. Jeśli praca ma ruszyć wcześniej, Klient pisze w wiadomości: „${SERVICE_START.now.text}” Bez tej prośby praca rusza po 14 dniach.`,
            shared("odstapienie")[3],
            `Żeby odstąpić, wystarczy jednoznaczne oświadczenie wysłane przed upływem terminu mailem na ${COMPANY.email} albo listem na adres Sprzedawcy. Można użyć wzoru z końca regulaminu, ale nie trzeba. Otrzymanie maila Sprzedawca od razu potwierdza.`,
            shared("odstapienie")[5],
        ],
    },
    { id: "reklamacje", title: "Reklamacje", items: shared("reklamacje") },
    { id: "spory", title: "Pozasądowe rozwiązywanie sporów", items: shared("spory") },
    {
        id: "dane",
        title: "Pliki, treści i dane osobowe",
        items: [
            "Koszyk i formularze na stronie są bezpłatne i nie wymagają konta. Potrzebna jest aktualna przeglądarka z włączoną obsługą JavaScript i adres e-mail.",
            "Nie wolno przesyłać treści bezprawnych, w szczególności naruszających prawa autorskie, znaki towarowe albo dobra osobiste innych osób. Takiego zamówienia Sprzedawca nie realizuje.",
            "Zasady przetwarzania danych osobowych opisuje polityka prywatności: wuyo.pl/polityka-prywatnosci.",
        ],
    },
    { id: "koncowe", title: "Postanowienia końcowe", items: shared("koncowe") },
];

export const SALES_TERMS: TermsSection[] = SECTIONS.map((s, i) => ({ ...s, title: `${i + 1}. ${s.title}` }));

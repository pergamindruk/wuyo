// Regulamin sklepu jako dane: z tego samego źródła renderuje się strona /sklep/regulamin
// i załącznik do maila z potwierdzeniem (trwały nośnik, art. 21 ustawy o prawach konsumenta).
// Punkty zaczynające się od „• ” to lista wewnątrz poprzedniego punktu.

import { CREW_DAYS } from "@/lib/shop/crew";
import { COMPANY } from "@/lib/company";
import { VAT_LINE } from "@/data/shop/legal-lines";
import { FREE_DELIVERY_FROM_GROSZE, NEXT_PRINT_DISCOUNT_FROM_GROSZE, NEXT_PRINT_DISCOUNT_PERCENT, SECOND_PRINT_GROSZE, WITHDRAWAL_PATH } from "@/lib/shop/config";
import { FULFILLMENT_OPTIONS, KURIER_C_GROSZE, PACZKOMAT_B_GROSZE, formatGrosze } from "@/lib/print-order";

export const TERMS_UPDATED = "25 grudnia 2026";
export const SELLER_LINE = `${COMPANY.name}, ${COMPANY.street}, ${COMPANY.postal}, NIP ${COMPANY.nip}, REGON ${COMPANY.regon}`;
const WITHDRAWAL_URL = `wuyo.pl${WITHDRAWAL_PATH}`;
const price = (id: string) => formatGrosze(FULFILLMENT_OPTIONS.find((o) => o.id === id)?.priceGrosze ?? 0);

export type TermsSection = { id: string; title: string; items: string[] };

export const TERMS: TermsSection[] = [
    {
        id: "ogolne",
        title: "1. Informacje ogólne",
        items: [
            "Regulamin opisuje zasady zakupów w sklepie internetowym WUYO pod adresem wuyo.pl/sklep oraz usługi elektroniczne, które sklep udostępnia.",
            `Sprzedawcą jest ${SELLER_LINE}, przedsiębiorca wpisany do Centralnej Ewidencji i Informacji o Działalności Gospodarczej (CEIDG). Kontakt i adres do reklamacji: ${COMPANY.email}, telefon ${COMPANY.phone}, adres pocztowy jak wyżej.`,
            "Regulamin jest dostępny bezpłatnie przed złożeniem zamówienia. Można go zapisać i wydrukować. Kopię wysyłam razem z mailem, który potwierdza zamówienie.",
            "Zdjęcia i opisy w sklepie są zaproszeniem do zawarcia umowy. Umowę zawiera się po polsku.",
        ],
    },
    {
        id: "definicje",
        title: "2. Słowniczek",
        items: [
            "Klient: osoba albo firma, która składa zamówienie.",
            "Konsument: osoba fizyczna, która kupuje w celu niezwiązanym bezpośrednio z działalnością gospodarczą lub zawodową.",
            "Przedsiębiorca na prawach konsumenta: osoba prowadząca jednoosobową działalność, dla której zakup nie ma charakteru zawodowego, co wynika z przedmiotu działalności wpisanego w CEIDG. Ma takie prawa jak Konsument przy reklamacji, odstąpieniu od umowy i niedozwolonych postanowieniach.",
            "Produkt: rzecz ze sklepu wykonana według wyboru i projektu Klienta, na przykład koszulka z nadrukiem albo wizytówki.",
            "Usługa: płatne przygotowanie projektu graficznego oraz nadruk na ubraniach, które przekazuje Klient.",
            "Projekt: plik, zdjęcie, napis albo logo dostarczone przez Klienta lub przygotowane przez Sprzedawcę na zamówienie.",
            "Podgląd: obraz albo PDF, który pokazuje, jak będzie wyglądał Produkt. Klient akceptuje go przed drukiem.",
        ],
    },
    {
        id: "zamowienie",
        title: "3. Składanie zamówienia",
        items: [
            "Klient wybiera Produkt, jego opcje i liczbę sztuk, dodaje go do koszyka, a potem podaje dane do dostawy i sposób płatności.",
            "Przed wysłaniem zamówienia Klient widzi wszystkie pozycje, rabaty, koszt dostawy i kwotę do zapłaty. Do tego momentu może wszystko poprawić.",
            "Zamówienie składa się przyciskiem „Zamawiam i płacę” albo „Zamawiam z obowiązkiem zapłaty”.",
            "Umowa zostaje zawarta w chwili, gdy Klient dostaje mail z potwierdzeniem i numerem zamówienia.",
            `Do chwili akceptacji Podglądu Klient może anulować zamówienie bez kosztów. Wystarczy mail na ${COMPANY.email} albo formularz ${WITHDRAWAL_URL}. Płatny projekt graficzny można anulować bez kosztów, zanim Sprzedawca zacznie nad nim pracę. Później Klient płaci za wykonaną część projektu, a Konsument ma prawa z punktu 8.`,
            "Zapłaconą kwotę Sprzedawca zwraca najpóźniej w ciągu 14 dni, tą samą metodą, którą zapłacił Klient.",
        ],
    },
    {
        id: "pliki",
        title: "4. Projekt i Podgląd",
        items: [
            "Projekt można wgrać w sklepie (PDF, PNG, JPG albo TIFF, do 25 MB) albo przesłać później: na stronie zamówienia lub w odpowiedzi na mail z potwierdzeniem.",
            "Sprzedawca bezpłatnie sprawdza, czy plik nadaje się do druku, i wysyła Podgląd. Podgląd wzoru na zdjęciu produktu w sklepie jest tylko orientacyjny.",
            "Podgląd Klient akceptuje przyciskiem na stronie zamówienia albo mailem. Może też poprosić o poprawki. Sprzedawca zapisuje, której wersji dotyczy decyzja i kiedy zapadła. Druk zaczyna się po akceptacji i po zaksięgowaniu płatności. Klient sprawdza na Podglądzie pisownię, dane i numery. Jeśli zaakceptuje błąd, który był w przesłanej przez niego treści, Produkt zgodny z tym Podglądem jest w tym zakresie zgodny z umową.",
            "Jeśli z pliku nie da się zrobić dobrego nadruku, Sprzedawca mówi o tym przed drukiem. Klient może wtedy przesłać lepszy plik, zamówić przygotowanie projektu albo zrezygnować i odzyskać całą wpłatę.",
            "Klient potwierdza, że ma prawo korzystać z przekazanego Projektu, w tym ze zdjęć i znaków towarowych. Sprzedawca może odmówić druku treści bezprawnych i wtedy zwraca wpłatę.",
            "Kolor na ekranie różni się nieco od koloru na materiale, a przy cięciu i nadruku zdarzają się drobne przesunięcia typowe dla tej technologii. Ta informacja nie ogranicza prawa do reklamacji.",
            "Po zapłacie Klient może używać projektu przygotowanego przez Sprzedawcę bez ograniczeń czasu i miejsca: w druku, na odzieży, w internecie i w reklamie swojej działalności (licencja niewyłączna, w cenie projektu). Przeniesienie autorskich praw majątkowych wymaga osobnej umowy na piśmie.",
        ],
    },
    {
        id: "ceny",
        title: "5. Ceny i płatności",
        items: [
            `Ceny są podane w złotych polskich i są kwotami do zapłaty. ${VAT_LINE} Ceny są takie same dla wszystkich, sklep nie dopasowuje ich automatycznie do osoby.`,
            "Przy odzieży cena za sztukę zależy od łącznej liczby sztuk tego samego produktu w zamówieniu. Progi są podane na stronie produktu.",
            `Jedno miejsce nadruku jest w cenie koszulki i bluzy. Drugie kosztuje ${formatGrosze(SECOND_PRINT_GROSZE)} za sztukę.`,
            `Gdy wartość zamówienia przed rabatem wynosi co najmniej ${NEXT_PRINT_DISCOUNT_FROM_GROSZE / 100} zł (bez kosztu dostawy), przy kilku produktach druku najdroższy jest w pełnej cenie, a każdy kolejny jest tańszy o ${NEXT_PRINT_DISCOUNT_PERCENT}%. Rabat nie obejmuje projektu graficznego, odzieży, zestawów ani pakietu 100 wizytówek z projektem.`,
            "Płatność online obsługuje Paynow, usługa mElements S.A. i mBanku S.A. (obie spółki: ul. Prosta 18, 00-850 Warszawa): BLIK, szybki przelew, karta, Google Pay i Apple Pay, zależnie od urządzenia. Sprzedawca nie widzi danych karty ani konta.",
            "Jeśli płatność online jest chwilowo niedostępna, Klient dostaje link do płatności mailem, po sprawdzeniu pliku. Czas na płatność to 7 dni od otrzymania linku. Jeśli wpłaty nie ma, Sprzedawca wysyła przypomnienie i wyznacza kolejne 7 dni, a potem może odstąpić od umowy.",
            "Klient dostaje dokument sprzedaży wymagany przepisami. Firma, która poda NIP, dostaje fakturę bez VAT.",
        ],
    },
    {
        id: "dostawa",
        title: "6. Realizacja i dostawa",
        items: [
            "Termin realizacji Sprzedawca potwierdza mailem po sprawdzeniu pliku i uzgodnieniu zakresu prac. Jeśli strony nie umówią się inaczej, Klient dostaje zamówienie najpóźniej 30 dni od zawarcia umowy.",
            "Sprzedawca wysyła zamówienia tylko na terenie Polski. Sposoby dostawy:",
            `• Paczkomat InPost: ${price("paczkomat")}, a przy większej paczce ${formatGrosze(PACZKOMAT_B_GROSZE)},`,
            `• kurier: ${price("kurier")}, a przy największej paczce, za dużej na Paczkomat, ${formatGrosze(KURIER_C_GROSZE)},`,
            "• odbiór osobisty w Rzeszowie, w miejscu i o godzinie ustalonej w wiadomości: 0 zł.",
            ...(FREE_DELIVERY_FROM_GROSZE === null ? [] : [`Dostawa jest bezpłatna, gdy wartość zamówienia po rabatach, bez kosztu dostawy, wynosi co najmniej ${formatGrosze(FREE_DELIVERY_FROM_GROSZE)}.`]),
            "Koszt dostawy Klient widzi przed złożeniem zamówienia.",
            "Wobec Konsumenta i Przedsiębiorcy na prawach konsumenta Sprzedawca odpowiada za paczkę do chwili jej wydania Klientowi.",
            "Warto obejrzeć paczkę przy odbiorze i opisać uszkodzenia w protokole przewoźnika. To przyspiesza reklamację, ale nie jest jej warunkiem.",
        ],
    },
    {
        id: "wlasna-odziez",
        title: "7. Nadruk na odzieży Klienta",
        items: [
            "Przed przyjęciem ubrań Sprzedawca prosi o zdjęcie metki ze składem i miejsca nadruku. Klient przekazuje ubrania w Rzeszowie po umówieniu albo wysyła je na własny koszt.",
            "Sprzedawca może odmówić nadruku na materiale wysokiego ryzyka, na przykład impregnowanym, wodoodpornym albo z szwem w polu nadruku. Odmowa nic nie kosztuje, a wpłata wraca do Klienta.",
            "Sprzedawca odpowiada za błędy po swojej stronie, na przykład krzywo położony wzór. Poprawia wtedy nadruk albo oddaje wartość zniszczonej rzeczy.",
            "Jeśli Sprzedawca uprzedził o ryzyku związanym z materiałem, a Klient mimo to chce nadruku, Sprzedawca nie odpowiada za skutki tej właściwości materiału. Nie ogranicza to praw, które Konsument ma z ustawy.",
        ],
    },
    {
        id: "odstapienie",
        title: "8. Odstąpienie od umowy",
        items: [
            "Konsument i Przedsiębiorca na prawach konsumenta mogą odstąpić od umowy zawartej przez internet w ciągu 14 dni, bez podania przyczyny, z wyjątkami opisanymi niżej.",
            "Produkty. Prawo odstąpienia nie dotyczy rzeczy wyprodukowanych według specyfikacji Klienta albo służących zaspokojeniu jego zindywidualizowanych potrzeb (art. 38 ust. 1 pkt 3 ustawy z 30 maja 2014 r. o prawach konsumenta, t.j. Dz.U. z 2026 r. poz. 1244). Tak powstają Produkty w sklepie, bo każdy ma nadruk według Projektu Klienta.",
            "Usługi. Od płatnego projektu graficznego i od nadruku na ubraniach Klienta można odstąpić w ciągu 14 dni od zawarcia umowy. Przy zamówieniu Klient wybiera, czy praca ma ruszyć od razu, czy po upływie tych 14 dni.",
            "Jeśli Klient zażądał rozpoczęcia Usługi przed upływem 14 dni i odstąpi w trakcie, płaci za część wykonaną do chwili odstąpienia, proporcjonalnie do ceny. Po wykonaniu całej Usługi za jego zgodą prawo odstąpienia wygasa (art. 35 i art. 38 ust. 1 pkt 1 ustawy).",
            `Żeby odstąpić, wystarczy jednoznaczne oświadczenie wysłane przed upływem terminu: przez formularz ${WITHDRAWAL_URL}, mailem na ${COMPANY.email} albo listem na adres Sprzedawcy. Można użyć wzoru z końca regulaminu, ale nie trzeba. Otrzymanie oświadczenia złożonego przez formularz albo mailem Sprzedawca od razu potwierdza mailem.`,
            "Sprzedawca zwraca otrzymane płatności, w tym koszt najtańszej oferowanej dostawy, niezwłocznie i najpóźniej w ciągu 14 dni od otrzymania oświadczenia. Robi to tą samą metodą płatności, chyba że Klient zgodzi się na inną. Zwrot nic Klienta nie kosztuje.",
            "Jeśli w sklepie pojawi się Produkt bez personalizacji, termin 14 dni liczy się od jego odbioru. Klient odsyła rzecz w ciągu 14 dni od odstąpienia i pokrywa koszt odesłania. Sprzedawca może poczekać ze zwrotem pieniędzy, aż dostanie rzecz albo dowód jej wysłania. Klient odpowiada za zmniejszenie wartości rzeczy, jeśli korzystał z niej ponad to, co potrzebne do jej sprawdzenia.",
            "Niezależnie od tych zasad Klient może zrezygnować bez kosztów do akceptacji Podglądu (punkt 3).",
        ],
    },
    {
        id: "reklamacje",
        title: "9. Reklamacje",
        items: [
            "Sprzedawca odpowiada za zgodność Produktu z umową. Odpowiedzialność wobec Konsumenta i Przedsiębiorcy na prawach konsumenta trwa 2 lata od dostarczenia Produktu i wynika z rozdziału 5a ustawy o prawach konsumenta.",
            `Do Usług stosuje się przepisy Kodeksu cywilnego, a do projektu przekazanego jako plik także rozdział 5b ustawy o prawach konsumenta. Sprzedawca nie udziela osobnej gwarancji i nie stosuje kodeksu dobrych praktyk.`,
            `Reklamację można wysłać na ${COMPANY.email} albo na adres Sprzedawcy. Pomaga numer zamówienia, opis i zdjęcie, ale nie są obowiązkowe.`,
            "Klient może żądać naprawy albo wymiany, czyli najczęściej ponownego druku. Sprzedawca robi to w rozsądnym czasie i na swój koszt. Klient może żądać obniżenia ceny albo odstąpić od umowy, gdy Sprzedawca odmówił, nie doprowadził Produktu do zgodności z umową, wada wraca mimo próby naprawy albo jest na tyle istotna, że naprawa lub wymiana nie wystarczy. Nie można odstąpić od umowy, gdy wada jest nieistotna.",
            "Pieniądze należne po obniżeniu ceny Sprzedawca zwraca w ciągu 14 dni od otrzymania oświadczenia Klienta. Po odstąpieniu od umowy zwraca cenę w ciągu 14 dni od otrzymania Produktu albo dowodu jego odesłania. Do czasu załatwienia reklamacji Klient może wstrzymać się z zapłatą reszty ceny.",
            "Sprzedawca odpowiada na reklamację mailem albo na papierze w ciągu 14 dni od jej otrzymania. Brak odpowiedzi w tym czasie oznacza, że reklamacja została uznana.",
            "Reklamowany Produkt Sprzedawca odbiera na swój koszt.",
            "Wobec Klientów, którzy są przedsiębiorcami i nie mają praw konsumenta, rękojmia jest wyłączona, a odpowiedzialność Sprzedawcy ogranicza się do ceny zamówienia. Ograniczenie nie dotyczy szkody wyrządzonej umyślnie.",
        ],
    },
    {
        id: "spory",
        title: "10. Pozasądowe rozwiązywanie sporów",
        items: [
            "Konsument może bezpłatnie skorzystać z pomocy miejskiego albo powiatowego rzecznika konsumentów, organizacji konsumenckiej oraz z mediacji przy Podkarpackim Wojewódzkim Inspektorze Inspekcji Handlowej w Rzeszowie. Informacje: polubowne.uokik.gov.pl.",
            "Skorzystanie z tych sposobów jest dobrowolne i wymaga zgody obu stron.",
        ],
    },
    {
        id: "uslugi-elektroniczne",
        title: "11. Usługi elektroniczne",
        items: [
            "Sklep bezpłatnie udostępnia: przeglądanie oferty, koszyk, konfigurator z podglądem i wgrywaniem plików, formularz zamówienia, kreator napisów, stronę zamówienia, listę rozmiarów dla ekipy, formularz zapytania dla ekipy i formularz rezygnacji z zamówienia. Koszyk zapisuje się w przeglądarce Klienta.",
            "Umowa o te usługi zaczyna się, gdy Klient zaczyna z nich korzystać, a kończy po zamknięciu strony albo wysłaniu formularza. Klient może przerwać w każdej chwili, także przez usunięcie pozycji z koszyka.",
            `Strona zamówienia i lista ekipy działają pod prywatnym linkiem. Kto ma link, ten widzi ich zawartość, więc nie należy go publikować. Listę może w każdej chwili skasować osoba, która ją założyła, a po ${CREW_DAYS} dniach znika sama. Osoba, która wpisuje dane kogoś innego, robi to za jego wiedzą.`,
            "Potrzebne są: urządzenie z internetem, aktualna przeglądarka z włączoną obsługą JavaScript oraz adres e-mail. Konto nie jest potrzebne.",
            "Nie wolno przesyłać treści bezprawnych, w szczególności naruszających prawa autorskie, znaki towarowe, dobra osobiste innych osób albo nawołujących do nienawiści. Takie treści Sprzedawca usuwa i nie realizuje zamówienia, a powód podaje Klientowi mailem.",
            `Problem z działaniem sklepu, reklamację usługi elektronicznej albo nielegalną treść można zgłosić na ${COMPANY.email}, po polsku. To także punkt kontaktowy dla organów. Odpowiedź przychodzi w ciągu 14 dni.`,
            "Korzystanie z internetu wiąże się z ryzykiem, na przykład złośliwego oprogramowania i podszywania się pod sklep. Połączenie ze sklepem jest szyfrowane. Sprzedawca nigdy nie prosi o hasło do banku ani o kod BLIK w wiadomości.",
        ],
    },
    {
        id: "bezpieczenstwo",
        title: "12. Bezpieczeństwo produktów i dane osobowe",
        items: [
            "Podmiotem odpowiedzialnym za Produkty z nadrukiem jest Sprzedawca, którego dane są w punkcie 1. Informacje o materiałach i pielęgnacji są na stronie Produktu.",
            "Zasady przetwarzania danych osobowych opisuje polityka prywatności: wuyo.pl/polityka-prywatnosci.",
        ],
    },
    {
        id: "koncowe",
        title: "13. Postanowienia końcowe",
        items: [
            "Sprzedawca może zmienić regulamin z ważnych powodów, na przykład po zmianie przepisów, metod płatności albo dostawy. Do zamówienia stosuje się wersję z dnia jego złożenia.",
            "Obowiązuje prawo polskie. Regulamin nie ogranicza praw Konsumenta, które wynikają z przepisów bezwzględnie obowiązujących.",
            "Spory z Klientami, którzy nie mają praw konsumenta, rozstrzyga sąd właściwy dla siedziby Sprzedawcy.",
        ],
    },
];

export const WITHDRAWAL_FORM: string[] = [
    "Ten formularz należy wypełnić i odesłać tylko w przypadku chęci odstąpienia od umowy.",
    `Adresat: ${SELLER_LINE}, e-mail: ${COMPANY.email}`,
    "Ja/My(*) niniejszym informuję/informujemy(*) o moim/naszym odstąpieniu od umowy sprzedaży następujących towarów(*) / o świadczenie następującej usługi(*): ………………………………",
    "Data zawarcia umowy(*)/odbioru(*): ………………  Numer zamówienia, jeśli jest pod ręką: ………………",
    "Imię i nazwisko konsumenta(-ów): ………………………………",
    "Adres konsumenta(-ów): ………………………………",
    "Podpis konsumenta(-ów), tylko jeżeli formularz jest przesyłany w wersji papierowej: ………………………………",
    "Data: ………………………………",
    "(*) Niepotrzebne skreślić.",
];
/** Zdanie nad wzorem. */
export const WITHDRAWAL_FORM_NOTE = "Dotyczy usług oraz produktów bez personalizacji (punkt 8).";

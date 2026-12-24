# Sklep WUYO: podgląd i start

Stan: 24.12.2026, sklep jest na `main`, ale ukryty: bez linku w menu, bez mapy strony, z blokadą dla Google. Bramka Paynow czeka na przenosiny strony na inny hosting.

## Podgląd na komputerze

1. Kliknij dwa razy `sklep-podglad.cmd` w folderze `portfolio_www`.
2. Otwórz http://localhost:3111/sklep
3. Koniec: zamknij czarne okno.

Po zmianie w kodzie uruchom `sklep-podglad.cmd nowy`, wtedy strona zbuduje się od nowa (około 1 do 2 minut).

W podglądzie zamówienie nigdzie nie idzie: ani do bazy, ani na maila, ani do bramki. Płatność jest udawana, a statystyki wyłączone. Żółta etykieta w rogu o tym przypomina i na wuyo.pl jej nie będzie.

## Start, krok po kroku

Kolejność jest ważna: najpierw ukryty sklep i test, dopiero potem menu.

0. **Przenosiny na nowy hosting.** Najpierw one, potem klucze. Lista rzeczy do sprawdzenia jest niżej.
1. **Publikacja w ukryciu** (zrobione). Sklep działa pod wuyo.pl/sklep, ale nie ma go w menu, w mapie strony ani w Google. Prawdziwe zamówienia już tam przechodzą, więc nie podawaj adresu klientom.
2. **Klucze testowe.** Zmienne środowiskowe na hostingu:
   - `PAYNOW_API_KEY` i `PAYNOW_SIGNATURE_KEY` z panelu testowego Paynow (sandbox)
   - `PAYNOW_ENV` = `sandbox`
3. **Adres powiadomień** w panelu Paynow: `https://wuyo.pl/api/payments/paynow/notify`
   Bez niego sklep nie dowie się o wpłacie.
4. **Ponowne wdrożenie** strony. Zmienne działają dopiero po nim.
5. **Zamówienie testowe** na swój mail. Sprawdź:
   - płatność BLIK i kartą, a potem jedną odrzuconą
   - dwa maile: potwierdzenie i „płatność dotarła”
   - zamówienie w /lab i wpłatę w /lab/platnosci
   - na końcu skasuj zamówienie testowe z /lab
6. **Klucze produkcyjne** w tych samych zmiennych, `PAYNOW_ENV` = `production`. W panelu produkcyjnym wpisz ten sam adres powiadomień. Wdróż ponownie i zapłać raz naprawdę, za najtańszą rzecz.
7. **Start.** Dodaj `NEXT_PUBLIC_SHOP_LAUNCHED` = `1` i wdróż ponownie. Sklep pojawi się w menu, w stopce i w mapie strony, a /druk zacznie dodawać do wspólnego koszyka.

**Uwaga:** na kluczach testowych nie rób kroku 7 i nie wysyłaj klientom linków z /lab/platnosci. Klient „zapłaciłby” udawanymi pieniędzmi.

Bez kluczy sklep też przyjmuje zamówienia. Klient widzi wtedy, że link do płatności dostanie mailem, i wysyłasz go z /lab/platnosci.

Wyłączenie sklepu: usuń `NEXT_PUBLIC_SHOP_LAUNCHED` i wdróż ponownie.

## Przy przenosinach na nowy hosting

- Przenieś wszystkie zmienne środowiskowe. Klucze, które kiedyś trafiły do publicznej historii na GitHubie, wygeneruj od nowa.
- Nie ustawiaj `SHOP_DEMO`. Na Vercelu podgląd jest blokowany automatycznie (`VERCEL=1`), na innym hostingu tej blokady nie ma i sklep udawałby zamówienia.
- Wpisz nowy adres powiadomień w panelu Paynow, jeśli zmieni się domena lub ścieżka.
- Zmień dostawcę hostingu w polityce prywatności (PL i EN) i podpisz z nim umowę powierzenia danych.
- Sprawdź zadania cykliczne i statystyki, bo dziś działają na Vercelu.

## Zamówienia w panelu

Wszystko jest w **/lab/zamowienia** (sekcja „Sklep”). Na ekranie „Dziś” widać te, które czekają na Ciebie.

1. Wejdź w zamówienie i pobierz pliki klienta.
2. Wgraj podgląd, wpisz termin i kliknij „Wyślij klientowi”. Klient dostaje mail z linkiem.
3. Klient klika „Akceptuję, drukuj” albo pisze, co poprawić. Dostajesz maila i wiadomość na Telegramie, a data decyzji zostaje w zamówieniu.
4. Zaakceptowane ubrania zbierają się w tabeli „Ubrania do zamówienia w hurtowni”.
5. Przestaw etap na „W druku”, potem „Wysłane” z numerem paczki. Mail o wysyłce idzie sam.

- **Konto klienta nie jest potrzebne.** Link z maila otwiera jego zamówienie: etap, podgląd, płatność, dosłanie plików i „Zamów ponownie”.
- **Lista dla ekipy** (/sklep/dla-ekipy): ktoś zakłada listę, wysyła link, każdy wpisuje rozmiar, a całość trafia do koszyka. Lista znika po 60 dniach.
- **Kreator napisów** (strona koszulki i bluzy): 6 układów, plik PNG z przezroczystym tłem trafia do zamówienia. Układy są w `src/lib/shop/text-design.ts`.
- **Słaby plik klienta:** sklep go nie ocenia. Widzisz go w panelu i poprawiasz na prośbę klienta.

W trybie podglądu każde zamówienie od razu ma przykładowy podgląd, żeby dało się kliknąć akceptację.

## Ustawienia sklepu

| Sprawa | Teraz w sklepie | Gdzie zmienić |
|---|---|---|
| Darmowa dostawa | od 290 zł po rabatach: 3 koszulki (297 zł) tak, 1 bluza (249 zł) nie | `src/lib/shop/config.ts`, `FREE_DELIVERY_FROM_GROSZE` |
| Kod rabatowy | pole widoczne w koszyku, na razie żaden kod nie działa | zmienna `SHOP_PROMO_CODES` = `KOD:10` |
| Cena polo z haftem | „Cena do uzgodnienia”, wycena przez WhatsApp | `src/data/shop/products.ts` |
| Drugie miejsce nadruku | +25 zł za sztukę | `src/lib/shop/config.ts`, `SECOND_PRINT_GROSZE` |
| Kolory i rozmiary | czarny, grafit, granatowy, ecru, koszulka też biała; XS do 5XL | `src/data/shop/products.ts`, sprawdź w hurtowni |
| Rabat 15% na kolejny druk | najdroższy druk w pełnej cenie, każdy następny 15% taniej, projekt bez rabatu | `src/lib/shop/pricing.ts` |
| Paczka | do 6 „punktów” 13,99 zł, większa 14,99 zł, ponad 24 tylko kurier (bluza 3, koszulka 1) | `src/lib/shop/delivery.ts` |
| Minimum druku 129 zł z cennika | sklep go nie pilnuje, naklejki 50 szt. kosztują 119 zł | `src/lib/shop/pricing.ts` |

## Obowiązki przy sprzedaży

- **BDO:** rejestracja przed pierwszą wysyłką w opakowaniu, potem ewidencja i coroczne sprawozdanie.
- **Kasa fiskalna:** sprzedaż wysyłkowa opłacona przez bank ma zwolnienie do 31.12.2027. Towar odebrany osobiście liczy się do limitu 20 000 zł, w grudniu 2026 proporcjonalnie około 931 zł. Potwierdź u księgowej.
- **KSeF:** od 1.01.2027 obowiązkowy dla faktur dla firm. Załatwione: faktury z aplikacji mBanku trafiają tam same. Zamówienie z NIP-em ze sklepu wystaw właśnie tam.
- **Pliki klientów** kasuj po 2 latach od dostawy, tak obiecuje polityka prywatności. Panel /lab/zamowienia sam pokaże, które.
- **Znak Paynow** na stronie sklepu dodaj przy podpinaniu bramki, wymaga tego umowa.
- **27.09.2027** wchodzi obowiązek urzędowej informacji o prawach przy reklamacji (Dz.U. 2026 poz. 1353).

## Do sprawdzenia przez Ciebie

- **Regulamin, zwroty i polityka prywatności** są porównane z ustawami (stan 24.12.2026). To analiza, nie opinia radcy prawnego ani adwokata. Adres firmy (Nosówka 290) stoi w regulaminie, polityce prywatności, danych producenta i stopce maili, bo wymaga tego prawo.
- **Tabela rozmiarów** jest orientacyjna. Podmień ją na wymiary z hurtowni.
- **Zdjęcie magnesów** pokazuje kwadrat, a opis mówi o formacie wizytówki.
- **Koperty i vouchery** mają na razie jedno wspólne zdjęcie.

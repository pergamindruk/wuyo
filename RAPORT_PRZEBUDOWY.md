# RAPORT: przebudowa oferty wuyo.pl

Gałąź: `feat/przebudowa-oferty` (bez push). Data: 18.12.2026.
Podgląd lokalny: `npm run build && npm start`, potem http://localhost:3000 (`/`, `/cennik`, `/realizacje`).

## 0. Plan prac (zrobiony przed edycją)

1. Audyt: Next.js 16 (App Router, `src/app/(main)`), Tailwind 3, animacje w CSS (`.odslon`, `.hero-word`, rysowane ikony `.offer-node/.ic-d`), framer-motion w kafelkach hero, dane cen w `src/data/print-products.ts` i CENNIK.md 3C.
2. Nowe dane oferty w jednym pliku TS (`src/data/offer.ts`, grosze), helper WhatsApp.
3. Strona główna w nowej kolejności, z istniejącymi efektami.
4. Menu PL: 4 pozycje i przycisk. Stopka z cennikiem, realizacjami i blogiem.
5. `/cennik` od nowa: odzież (model B), druk z przełącznikiem, pakiety, grafika, WWW, FAQ.
6. Typecheck, lint, testy, build, podgląd w przeglądarce (desktop i telefon).

## 1. Co zmieniłem

| Plik | Co |
|---|---|
| `src/app/(main)/page.tsx` | Strona główna od nowa: Hero, 01 Odzież, 02 Druk, 03 Pakiety + pasek „nie wiesz, od czego zacząć”, 04 Z warsztatu, opinie i „Na co się umawiamy”, 05 Grafika, 06 Strony WWW, krótkie „O mnie”, blok kontaktu, formularz, zapowiedź sklepu (bez linku). |
| `src/app/(main)/cennik/page.tsx` | Cennik od nowa: kotwice `#odziez #druk #pakiety #grafika #www`, adnotacja o cenach brutto, tabele progowe, odzież powierzona + zasady (model B), przełącznik „Mam gotowy plik / Potrzebuję projektu”, 2 boksy (gotowy plik, dodruk i QR), nowe pakiety, stare pakiety marki niżej, grafika, WWW, FAQ (4 pytania + schemat FAQPage). |
| `src/data/offer.ts` (nowy) | Wszystkie kwoty oferty w groszach + teksty klauzuli i FAQ. Druk liczony z `print-products.ts`, żeby nie rozjechał się z konfiguratorem `/druk`. |
| `src/lib/whatsapp.ts` (nowy) | `whatsappLink("order" / "design")` z `encodeURIComponent`, numer 48725182053, szablony 1 i 2, stała `WHATSAPP_CLOTHING_CLAUSE_CONFIRM` (szablon 3, tylko dla Ciebie). |
| `src/components/home/DrawnIcon.tsx` (nowy) | Ikony usług rysowane linią po wjechaniu na ekran (te same ikony i CSS co zakładki oferty). |
| `src/components/home/PrintModeSwitch.tsx` (nowy) | Przełącznik z przesuwanym złotym tłem i podświetlaną kolumną cen. Obie kolumny są w HTML (Google, brak JS). |
| `src/components/home/WorkshopPicks.tsx` (nowy) | 6 prawdziwych realizacji z repo: koszulka i bluza Czysta Gablota, wizytówki Memorial i Czysta Gablota, Kribus, strona Czysta Gablota. |
| `src/components/Navbar.tsx` | PL: Odzież (`/odziez`), Druk (`/druk`), Grafika (`/#grafika`), Realizacje + przycisk „Kontakt / Wyceń”. Telefon: te 4 + Cennik, Strony WWW, Blog, O mnie, Kontakt, z ikonami. EN bez zmian. |
| `src/components/Footer.tsx` | Realizacje (zamiast martwego `/#portfolio`), Cennik, Blog, nowy opis firmy. |
| `src/lib/projects.ts` | Filtry `/realizacje`: „Branding” → „Grafika i logo”, „Gadżety” → „Odzież”. Filtrowanie już było. |

Nie ruszałem: `/lab`, API, `.env`, konfiguracji wdrożenia, wersji EN, `/dopasowanie`. Żadnej podstrony ani grafiki nie usunąłem.

**Uwaga Git:** gałąź powstała z `main` razem z Twoimi niezapisanymi zmianami (quiz `/dopasowanie`, `lab/quiz`, migracja 020, `.env.example`, `strony-www`, `lab/Sidebar`, `CommandPalette`, `tailwind.config.ts`). **Nie ma ich w moim commicie**, dalej leżą jako niezapisane. Build i podgląd je zawierają.

## 2. Animacje i efekty

- **Hero:** zostały poświata, kule, nitki (`HeroWebThreads`) i ruchome kafelki realizacji po prawej (framer-motion). H1 nie jest już w foncie CS Harley, bo ten nie ma polskich liter (ż, ś), tylko w Syne, z mieniącym się złotym „Odzież z nadrukiem” (`gold-flow`). Doszły: pulsująca kropka przy nagłówku nad tytułem, wjazd linii po kolei (`hero-word`), 4 konkrety z ptaszkami wjeżdżające jeden po drugim, delikatne przyciemnienie pod tekstem (czytelność na telefonie sprawdzona zrzutem 390 px).
- **Sekcje:** wszystkie bloki w `AnimatedSection` (wjazd przy przewijaniu). Karty mają te same efekty co dotąd (`glass-card`, `pricing-card`: podniesienie i złota poświata po najechaniu).
- **Ikony:** te same rysowane ikony co w zakładkach oferty (koszulka, drukarka, logo, strona…), rysują się przy wjeździe i potem lekko pracują (`ic-bob`, `ic-tap`).
- **Przyciski:** dymek WhatsApp przechyla się, strzałki przesuwają po najechaniu.
- **Pasek kontaktu na telefonie** (`MobileContactBar`) już był i zostaje bez zmian.
- Z głównej zniknęły (komponenty zostały w repo): zakładki oferty z wiązką światła (`OfferTabs`), Proces, wystawa realizacji (`PortfolioShowcase`), zajawka bloga. Zastąpiły je sekcje 01–06.

## 3. Decyzje i ceny do sprawdzenia rano

W kodzie nie zostało ani jedno `[UZUPEŁNIJ]`. Zgodnie z Twoją odpowiedzią wpisałem ceny z CENNIK.md 3C albo zaproponowałem nowe. Te pozycje zatwierdź albo popraw (wszystkie siedzą w `src/data/offer.ts`):

| Pozycja | Wpisane | Skąd |
|---|---|---|
| Pakiet Start Punktu / Salonu | **699 zł** (osobno 798) | 100 wizytówek z projektem 439 + 50 voucherów z projektem 359, rabat ~12% |
| Pakiet Ekipa w Terenie | **749 zł** (osobno 839) | 5 koszulek × 80 + 100 wizytówek z projektem 439, rabat ~11%. Zakłada gotowe logo. |
| Pakiet Firma w Sieci | **2 649 zł** (osobno 2 888) | One-Page 2 449 + 100 wizytówek z projektem 439, rabat ~8% |
| Wektoryzacja / poprawka pliku | **od 149 zł** | rynek: 65–500 zł, proste logo zwykle 100–150 zł |
| Grafika: logo / druk / wielki format / social | 1 099 / od 239 / od 409 / od 189 zł | CENNIK.md 3C |
| Wizytówki 100 szt., vouchery i naklejki sam druk | 199 / 139 / 119 zł | `print-products.ts` (3B) |
| Opłata przygotowawcza (odzież klienta) | **brak, „w cenie”** | Żadna sprawdzona firma jej nie bierze, a Twoje 59/89 zł to już ~2× rynek (25–45 zł). |
| Co obejmuje cena koszulki | „z nadrukiem w pełnym kolorze, drugi nadruk wyceniany osobno” | **Nie wiem, czy cena obejmuje przód + tył. Potwierdź.** |
| Płatność (FAQ) | przelew: przy drobnych całość z góry, przy większych 50% zaliczki, reszta przy odbiorze. Prywatny: rachunek, firma: faktura bez VAT. | wzór „Warunki zamówienia” w `legal-templates.ts` |
| Termin | „zwykle ~3 dni robocze” | Twoja zgoda z 18.12 (pkt 5). Na `/odziez` wciąż jest „termin ustalany indywidualnie”, do ujednolicenia. |
| Rabat 15% za 2+ produkty (stary) | zostawiony, dopisałem „nie łączy się z pakietami” | żeby nie dublować rabatu z pakietami |

**Model B, klauzula dla odzieży klienta.** Napisana pod konsumenta, zgodnie z KC: art. 633 (odpowiednie użycie materiału), art. 634 (obowiązek ostrzeżenia, gdy materiał się nie nadaje), art. 641 (ryzyko przypadkowej szkody i wady materiału po stronie tego, kto go dał, jeśli ostrzegłeś). Nie ma w niej „nie zwracam kosztu odzieży” bez wyjątków, bo wobec konsumenta to klauzula niedozwolona (art. 385³ pkt 2 KC). Za własny błąd odpowiadasz.
- **Do prawnika przed publikacją:** brzmienie klauzuli i to, że spotkania u klienta to *umowy poza lokalem*. Konsument ma wtedy 14 dni na odstąpienie, chyba że przed startem wyraźnie zgodzi się na wykonanie usługi i utratę tego prawa (art. 38 pkt 1 UPK). Warto dopisać to do wiadomości „odpisz OK”.
- Konkurencja (Promonadruk, Stacja Nadruku, NOR) ma w regulaminach limity „ubytków technologicznych” 3–5% i brak zwrotu za odzież. To działa tylko wobec firm (B2B).

**Quiz `/dopasowanie`:** nie wplatałem go. Ma 9 pytań i prowadzi pod strony WWW i identyfikację, a nie pod odzież i druk. Nie ma go też w commicie i potrzebuje migracji bazy 020. Zamiast niego pod pakietami jest pasek „Nie wiesz, od czego zacząć? Napisz dwa zdania…” z linkiem do WhatsApp. Gdy quiz będzie gotowy, wystarczy podmienić link.

**Wnioski z badania rynku (do przemyślenia, cen nie ruszałem):**
- Projekt wizytówki (199/299), ulotki (od 239), grafiki do social mediów (189) i godzina (169) są 1,5–2,5× drożej niż lokalnie (Multibiuro, Afika). Logo 1 099 zł jest w normie.
- Sam druk 100 wizytówek w Rzeszowie kosztuje 30–70 zł brutto. Twoje 199 zł broni się tylko w zestawie z projektem.

## 4. Sprawdzenia

| Sprawdzenie | Wynik |
|---|---|
| `tsc --noEmit` | OK, 0 błędów |
| `eslint` na zmienionych plikach | OK, 0 uwag |
| `npm run lint` (całość) | 0 błędów, 34 ostrzeżenia, wszystkie stare (nieużywane zmienne w innych plikach) |
| `npx vitest run` | 25 plików, 306 testów, wszystkie zielone |
| `npm run build` | OK (Next.js 16.1.6, 202 strony), pełny wynik niżej |
| Podgląd w przeglądarce | `/`, `/cennik`, `/realizacje`: 200. Konsola: tylko 404 skryptów Vercel Analytics (lokalnie ich nie ma, normalne). Menu mobilne i przełącznik działają. |

SEO i linki:
- Tytuł strony głównej został „Grafika Rzeszów: logo, strony internetowe i druk”, bo pilnuje go SEO-radca (`/lab/seo`, bez wdrożenia). Propozycja: „Koszulki z nadrukiem i druk firmowy w Rzeszowie | WUYO”.
- Usunięte kotwice `/#oferta`, `/#portfolio`, `/#proces`: nic w treści ani na blogu do nich nie linkuje. Kotwice `/#oferta-*` zostały tylko w menu EN.
- Wszystkie obrazy realizacji to istniejące pliki z `public/realizacje`.

## 5. Co sprawdzić rano przed scaleniem i wdrożeniem

1. Kliknij stronę główną na telefonie i komputerze. Czy kolejność i akcenty pasują?
2. Ceny pakietów (699 / 749 / 2 649) i wektoryzacji (od 149).
3. Czy 3 dni robocze mają być też na `/odziez`, gdzie dziś jest „termin ustalany indywidualnie”?
4. Klauzula odzieży klienta (`/cennik#odziez`): przeczytaj, najlepiej pokaż prawnikowi.
5. Linki WhatsApp: przycisk otwiera rozmowę z gotowym tekstem (szablon 1 przy odzieży i druku, szablon 2 przy grafice).
6. Najpierw zapisz albo odłóż swoje niezapisane zmiany quizu, potem scal gałąź i wypchnij.

---

## Pełny wynik `npm run build`

```
> portfolio_www@1.0.0 build
> next build

▲ Next.js 16.1.6 (Turbopack)
- Environments: .env.local
- Experiments (use with caution):
  · optimizePackageImports

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead. Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
Browserslist: browsers data (caniuse-lite) is 10 months old. Please run:
  npx update-browserslist-db@latest
  Why you should do it regularly: https://github.com/browserslist/update-db#readme
✓ Compiled successfully in 9.8s
  Running TypeScript ...
  Collecting page data using 11 workers ...
  Generating static pages using 11 workers (0/202) ...
  Generating static pages using 11 workers (50/202) 
  Generating static pages using 11 workers (100/202) 
  Generating static pages using 11 workers (151/202) 
✓ Generating static pages using 11 workers (202/202) in 4.1s
  Finalizing page optimization ...

Route (app)                                      Revalidate  Expire
┌ ○ /                                                    1d      1y
├ ○ /_not-found
├ ƒ /api/analytics/track
├ ƒ /api/audit
├ ƒ /api/brief
├ ƒ /api/brief-klienta
├ ƒ /api/chat
├ ƒ /api/cron/doradca
├ ƒ /api/cron/publish
├ ƒ /api/cron/seo-radca
├ ƒ /api/lab/stickers/export
├ ƒ /api/lab/stickers/generate
├ ƒ /api/lab/stickers/preview
├ ƒ /api/leads/search
├ ƒ /api/oferta
├ ƒ /api/order
├ ƒ /api/pobierz
├ ƒ /api/pobierz/[token]
├ ƒ /api/quiz/callback
├ ƒ /api/quiz/event
├ ƒ /api/quiz/send-otp
├ ƒ /api/quiz/submit
├ ƒ /api/quiz/verify-otp
├ ƒ /api/social/channels
├ ƒ /api/social/publish
├ ƒ /api/social/upload-url
├ ƒ /api/strefa/upload
├ ƒ /api/telegram
├ ○ /audyt
├ ƒ /auth/confirm
├ ƒ /auth/signout
├ ○ /banery-rzeszow                                      1d      1y
├ ○ /blog                                                1d      1y
├ ● /blog/[slug]                                         1d      1y
│ ├ /blog/bluzy-z-nadrukiem                              1d      1y
│ ├ /blog/cmyk-i-rgb-czym-sie-roznia                     1d      1y
│ ├ /blog/co-przygotowac-do-strony-internetowej          1d      1y
│ └ [+63 more paths]
├ ƒ /brief/[token]
├ ƒ /c/[id]
├ ○ /cennik                                              1d      1y
├ ○ /d8167398114a5c4f9fa8792fb8bde877.txt
├ ○ /dopasowanie
├ ○ /druk                                                1d      1y
├ ○ /druk-rzeszow                                        1d      1y
├ ○ /en
├ ○ /en/about
├ ○ /en/apparel-printing
├ ○ /en/blog
├ ● /en/blog/[slug]
│ ├ /en/blog/ai-logo-or-graphic-designer
│ ├ /en/blog/brand-book-guidelines-cost
│ ├ /en/blog/brand-identity-cost
│ └ [+63 more paths]
├ ○ /en/graphic-designer-rzeszow
├ ○ /en/logo-design
├ ○ /en/portfolio
├ ○ /en/price-calculator
├ ○ /en/pricing
├ ○ /en/printing
├ ○ /en/printing-rzeszow
├ ○ /en/privacy-policy
├ ○ /en/web-design-rzeszow
├ ○ /en/websites
├ ○ /grafik-rzeszow                                      1d      1y
├ ○ /kalkulator                                          1d      1y
├ ƒ /lab
├ ƒ /lab/ai-studio
├ ƒ /lab/analytics
├ ƒ /lab/asystent
├ ƒ /lab/audit-log
├ ƒ /lab/calendar
├ ƒ /lab/centrum
├ ƒ /lab/centrum/pliki
├ ƒ /lab/crm
├ ƒ /lab/doradca
├ ƒ /lab/finances
├ ƒ /lab/klienci
├ ƒ /lab/klienci/[id]
├ ƒ /lab/klienci/zlecenie/[jobId]
├ ƒ /lab/lejek
├ ƒ /lab/login
├ ƒ /lab/maile
├ ƒ /lab/nowe-haslo
├ ƒ /lab/oferty
├ ƒ /lab/pomysly
├ ƒ /lab/post
├ ƒ /lab/projects
├ ƒ /lab/publikuj
├ ƒ /lab/quiz
├ ƒ /lab/seo
├ ƒ /lab/social-dashboard
├ ƒ /lab/sprzedaz
├ ƒ /lab/stickers
├ ƒ /lab/szukaj-firm
├ ƒ /lab/wyceny
├ ○ /llms.txt
├ ○ /logo                                                1d      1y
├ ○ /o-mnie                                              1d      1y
├ ○ /odziez                                              1d      1y
├ ƒ /oferta/[token]
├ ƒ /pobierz/[slug]
├ ○ /polityka-prywatnosci
├ ○ /realizacje                                          1d      1y
├ ○ /robots.txt
├ ○ /sitemap.xml
├ ○ /strony-internetowe-rzeszow                          1d      1y
└ ○ /strony-www                                          1d      1y


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
●  (SSG)      prerendered as static HTML (uses generateStaticParams)
ƒ  (Dynamic)  server-rendered on demand
```

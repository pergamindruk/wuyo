import { BackHomeButton } from "@/components/BackHomeButton";
import { AnimatedSection } from "@/components/AnimatedSection";
import Link from "next/link";
import { alternatesFor } from "@/lib/i18n";
import { COMPANY } from "@/lib/company";

export const metadata = {
    title: "Polityka prywatności",
    description: "Informacje o przetwarzaniu danych osobowych, plikach cookies i sposobach ochrony Twojej prywatności na stronie Wuyo.",
    alternates: alternatesFor("privacy", "pl"),
};

export default function PrivacyPolicyPage() {
    return (
        <div className="flex-1 w-full bg-navy-dark pt-40 md:pt-56 pb-24 px-6 md:px-12 relative overflow-hidden">
            <div className="max-w-4xl mx-auto relative z-10">
                <AnimatedSection>
                    <BackHomeButton className="mb-8" />

                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">Polityka prywatności.</h1>
                    <p className="text-white/60 text-lg max-w-2xl mb-16">
                        Poniżej pełne, formalne info o tym, jak dbam o Twoje dane i dlaczego to wszystko jest bezpieczne. Żadnych haczyków, czysty biznes.
                    </p>
                </AnimatedSection>

                <div className="space-y-12 text-white/70 prose prose-invert prose-p:leading-relaxed prose-a:text-gold hover:prose-a:text-white max-w-none">
                    <AnimatedSection delay={0.1}>
                        <h2 className="text-2xl font-bold text-white mb-4 border-b border-white/10 pb-4">§ 1 Informacje ogólne</h2>
                        <ol className="list-decimal pl-5 space-y-2">
                            <li>Niniejsza polityka dotyczy Serwisu www, funkcjonującego pod adresem strony internetowej operatora.</li>
                            <li>Operatorem serwisu oraz Administratorem danych osobowych jest <strong>{COMPANY.name}</strong>, NIP {COMPANY.nip}, REGON {COMPANY.regon}, {COMPANY.street}, {COMPANY.postal}, wpisany do Centralnej Ewidencji i Informacji o Działalności Gospodarczej (CEIDG).</li>
                            <li>Kontakt z Administratorem: e-mail <strong>{COMPANY.email}</strong>, tel. <strong>{COMPANY.phone}</strong>.</li>
                            <li>Operator jest Administratorem Twoich danych osobowych w odniesieniu do danych podanych dobrowolnie w Serwisie.</li>
                            <li>Serwis wykorzystuje dane osobowe w następujących celach:
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>obsługa zapytań przez formularz kontaktowy, czat lub e-mail,</li>
                                    <li>realizacja zamówionych usług i zakupów w sklepie, w tym płatność, dostawa, reklamacje i zwroty,</li>
                                    <li>prezentacja oferty lub informacji.</li>
                                </ul>
                            </li>
                            <li>Serwis realizuje funkcje pozyskiwania informacji o użytkownikach i ich zachowaniu w następujący sposób:
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Poprzez dobrowolnie wprowadzone dane, które zostają wprowadzone do systemów Operatora.</li>
                                    <li>Poprzez zapisywanie w urządzeniach końcowych plików cookie (tzw. „ciasteczka”).</li>
                                </ul>
                            </li>
                        </ol>
                    </AnimatedSection>

                    <AnimatedSection delay={0.2}>
                        <h2 className="text-2xl font-bold text-white mb-4 border-b border-white/10 pb-4">§ 2 Wybrane metody ochrony danych stosowane przez operatora</h2>
                        <ol className="list-decimal pl-5 space-y-2">
                            <li>Miejsca logowania (jeśli dotyczy) i wprowadzania danych osobowych są chronione w warstwie transmisji (certyfikat SSL). Dzięki temu dane osobowe i dane logowania, wprowadzone na stronie, zostają zaszyfrowane w komputerze użytkownika i mogą być odczytane jedynie na docelowym serwerze.</li>
                            <li>W celu ochrony danych Operator regularnie wykonuje kopie bezpieczeństwa.</li>
                            <li>Istotnym elementem ochrony danych jest regularna aktualizacja wszelkiego oprogramowania, wykorzystywanego przez Operatora do przetwarzania danych osobowych.</li>
                        </ol>
                    </AnimatedSection>

                    <AnimatedSection delay={0.3}>
                        <h2 className="text-2xl font-bold text-white mb-4 border-b border-white/10 pb-4">§ 3 Kto przetwarza Twoje dane na moje zlecenie</h2>
                        <ol className="list-decimal pl-5 space-y-2">
                            <li>Do działania Serwisu korzystam z usług firm, którym powierzam przetwarzanie danych (art. 28 RODO). Przetwarzają one dane tylko na moje zlecenie i w zakresie potrzebnym do wykonania usługi:
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li><strong>Vercel Inc.</strong> (USA): hosting Serwisu. Przez jego serwery przechodzą wszystkie dane wysyłane przez stronę, w tym treść formularzy. Vercel zbiera też anonimowe statystyki odwiedzin i szybkości strony (Vercel Analytics, Speed Insights), bez plików cookies.</li>
                                    <li><strong>Supabase Inc.</strong> (serwery w Irlandii, UE): baza danych, w której zapisuję zapytania z formularzy, rozmowy z czatu, w których zostawisz kontakt, adresy e-mail podane przy pobraniu plików zamówienia razem z danymi do dostawy i faktury, wgrane pliki do druku (w prywatnym katalogu, bez publicznego adresu) oraz anonimowe dane o odwiedzanych podstronach: adres podstrony, skąd przyszło wejście (np. wyszukiwarka, Facebook, link z kampanii) i jednodniowy skrót technicznych danych przeglądarki. Skrótu nie da się odwrócić do adresu IP ani powiązać z Tobą między dniami. Na potrzeby tych statystyk nic nie zapisuję w Twojej przeglądarce.</li>
                                    <li><strong>Resend</strong> (Plus Five Five Inc., USA): wysyłka wiadomości e-mail z Serwisu, czyli powiadomień o Twoim zapytaniu i potwierdzeń wysłanych na Twój adres.</li>
                                    <li><strong>Telegram</strong> (Dubaj, Zjednoczone Emiraty Arabskie, poza EOG): powiadomienia o nowych zapytaniach i zamówieniach na mój telefon. Trafia tam tylko rodzaj zdarzenia (np. „nowe zapytanie”) i Twoje imię. Adres e-mail, numer telefonu ani treść wiadomości tam nie trafiają.</li>
                                    <li><strong>Google</strong> (Vertex AI w Google Cloud): czat na stronie. Treść wiadomości wpisanych w czacie trafia do Google, który generuje odpowiedź. Gdy Vertex AI jest dostępny, korzystam z płatnej usługi Google Cloud: Google przetwarza wiadomości na moje zlecenie na podstawie Cloud Data Processing Addendum i nie używa ich do trenowania modeli bez mojej zgody lub instrukcji. Jeśli konfiguracja Vertex AI jest niedostępna, aplikacja może użyć Gemini API (Google AI Studio); zasady użycia danych w tym wariancie zależą od planu API, a bezpłatny plan może wykorzystywać treści do ulepszania usług Google. W obu wariantach wiadomości mogą być przetwarzane poza Europejskim Obszarem Gospodarczym. Jeśli w czacie podasz imię i e-mail, zapisuję w bazie całą tę rozmowę razem z nimi (także wiadomości wysłane później w tym samym okienku) i dostaję ją mailem. Dzięki temu wiem, o co pytasz, i mogę odpisać na temat. Rozmów, w których nie zostawisz kontaktu, nie zapisuję. Nie wpisuj w czacie danych wrażliwych. Jeśli wolisz, napisz na kontakt@wuyo.pl albo skorzystaj z formularza.</li>
                                    <li><strong>MailerLite</strong> (UAB MailerLite, Litwa, UE): wysyłka maili z poradami i ofertami. Trafia tam Twoje imię i e-mail tylko wtedy, gdy w formularzu kontaktowym zaznaczysz zgodę na takie maile.</li>
                                    <li><strong>Google Ireland Limited</strong> i <strong>Meta Platforms Ireland Limited</strong>: statystyki i pomiar reklam, tylko po Twojej zgodzie (szczegóły w § 5).</li>
                                </ul>
                            </li>
                            <li>Przy zamówieniu przekazuję dane także firmom, które same odpowiadają za ich przetwarzanie:
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li><strong>mElements S.A.</strong> i <strong>mBank S.A.</strong> (ul. Prosta 18, 00-850 Warszawa): płatności online Paynow. Dostają Twoje imię i nazwisko, e-mail, numer zamówienia i kwotę. Danych karty i konta nie widzę. Zasady: <a href="https://www.paynow.pl/regulaminy#polityka" target="_blank" rel="noopener noreferrer">polityka prywatności Paynow</a>.</li>
                                    <li><strong>InPost</strong> albo inna firma kurierska: imię i nazwisko, telefon, e-mail oraz adres lub kod Paczkomatu, tylko do doręczenia paczki.</li>
                                    <li><strong>WhatsApp</strong> (WhatsApp Ireland Limited): tylko gdy sam wybierzesz ten sposób kontaktu.</li>
                                </ul>
                            </li>
                            <li>Część z tych firm ma siedzibę lub serwery w USA. Przekazanie danych poza Europejski Obszar Gospodarczy odbywa się na podstawie decyzji Komisji Europejskiej w sprawie EU-U.S. Data Privacy Framework (art. 45 RODO) albo standardowych klauzul umownych zatwierdzonych przez Komisję Europejską (art. 46 RODO).</li>
                            <li>Twoje dane mogą też trafić do organów publicznych, gdy wymaga tego prawo. Dane z rachunków i faktur trafiają do biura rachunkowego i banku (program do faktur), a dane z faktur także do Krajowego Systemu e-Faktur (KSeF).</li>
                            <li>Twoich danych nikomu nie sprzedaję.</li>
                        </ol>
                    </AnimatedSection>

                    <AnimatedSection delay={0.4}>
                        <h2 className="text-2xl font-bold text-white mb-4 border-b border-white/10 pb-4">§ 4 Podstawy prawne, czas przechowywania i Twoje prawa</h2>
                        <ol className="list-decimal pl-5 space-y-2">
                            <li>Podstawy przetwarzania danych:
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>odpowiedź na zapytanie i przygotowanie wyceny: działania przed zawarciem umowy na Twoje żądanie (art. 6 ust. 1 lit. b RODO),</li>
                                    <li>realizacja zamówionej usługi: wykonanie umowy (art. 6 ust. 1 lit. b RODO),</li>
                                    <li>reklamacje, zwroty i odstąpienie od umowy: obowiązek prawny (art. 6 ust. 1 lit. c RODO),</li>
                                    <li>wysłanie pliku do pobrania (np. szablonu briefu) na podany e-mail: wykonanie usługi, o którą prosisz (art. 6 ust. 1 lit. b RODO),</li>
                                    <li>maile z poradami i ofertami: Twoja zgoda zaznaczona przy pobraniu pliku albo w formularzu kontaktowym (art. 6 ust. 1 lit. a RODO oraz art. 398 Prawa komunikacji elektronicznej); zgoda jest dobrowolna, a bez niej nie wysyłam Ci żadnych ofert,</li>
                                    <li>wystawianie rachunków i faktur, prowadzenie ewidencji sprzedaży i księgowości: obowiązek prawny (art. 6 ust. 1 lit. c RODO),</li>
                                    <li>dochodzenie lub obrona przed roszczeniami oraz anonimowe statystyki działania strony: prawnie uzasadniony interes Administratora (art. 6 ust. 1 lit. f RODO),</li>
                                    <li>cookies analityczne i marketingowe: Twoja zgoda (art. 6 ust. 1 lit. a RODO).</li>
                                </ul>
                            </li>
                            <li>Jak długo przechowuję dane:
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>zapytania, po których nie doszło do współpracy (także rozmowy z czatu): do 12 miesięcy od ostatniego kontaktu,</li>
                                    <li>dane klientów: przez czas współpracy, a potem do upływu terminu przedawnienia roszczeń,</li>
                                    <li>pliki do druku i podglądy: do końca czasu na reklamację, czyli 2 lata od dostawy; po zakończeniu zamówienia usunę je wcześniej na Twoją prośbę,</li>
                                    <li>lista rozmiarów ekipy w sklepie (imię, rozmiar i napis na ubraniu, widoczne dla osoby prowadzącej listę i dla mnie; podstawa: art. 6 ust. 1 lit. f RODO, czyli przygotowanie zamówienia dla grupy): 60 dni od założenia albo krócej, jeśli osoba prowadząca skasuje ją wcześniej,</li>
                                    <li>strona zamówienia z podglądami i datą Twojej akceptacji: tak długo jak dane klientów; otwiera ją tylko prywatny link z maila, a jej adres nie trafia do statystyk,</li>
                                    <li>rachunki, faktury i dokumenty księgowe: 5 lat od końca roku, w którym minął termin zapłaty podatku,</li>
                                    <li>e-mail podany przy pobraniu pliku bez zgody na maile: do 12 miesięcy,</li>
                                    <li>imię i e-mail na liście maili z poradami (zgoda przy pobraniu pliku albo w formularzu kontaktowym): do wycofania zgody (wystarczy odpisać „wypisz” albo kliknąć link wypisu w mailu),</li>
                                    <li>dane z cookies: do wycofania zgody lub wygaśnięcia pliku cookie.</li>
                                </ul>
                            </li>
                            <li>Przysługuje Ci prawo żądania od Administratora:
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>dostępu do danych osobowych Ciebie dotyczących,</li>
                                    <li>ich sprostowania, usunięcia, ograniczenia przetwarzania,</li>
                                    <li>przenoszenia danych,</li>
                                    <li>sprzeciwu wobec przetwarzania opartego na prawnie uzasadnionym interesie,</li>
                                    <li>wycofania zgody w dowolnym momencie, bez wpływu na zgodność z prawem przetwarzania przed jej wycofaniem.</li>
                                </ul>
                            </li>
                            <li>Żeby skorzystać ze swoich praw, napisz na <strong>kontakt@wuyo.pl</strong>.</li>
                            <li>Masz prawo wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa).</li>
                            <li>Twoje dane nie są wykorzystywane do zautomatyzowanego podejmowania decyzji, w tym profilowania, które wywołuje wobec Ciebie skutki prawne.</li>
                            <li>Podanie danych osobowych jest dobrowolne, lecz niezbędne do obsługi zapytania ofertowego, zawarcia umowy i dostawy zamówienia.</li>
                        </ol>
                    </AnimatedSection>

                    <AnimatedSection delay={0.5}>
                        <h2 className="text-2xl font-bold text-white mb-4 border-b border-white/10 pb-4">§ 5 Informacja o plikach cookies</h2>
                        <ol className="list-decimal pl-5 space-y-2">
                            <li>Serwis korzysta z plików cookies.</li>
                            <li>Pliki cookies (tzw. „ciasteczka”) stanowią dane informatyczne, w szczególności pliki tekstowe, które przechowywane są w urządzeniu końcowym Użytkownika Serwisu i przeznaczone są do korzystania ze stron internetowych Serwisu.</li>
                            <li>Podmiotem zamieszczającym na urządzeniu końcowym Użytkownika Serwisu pliki cookies oraz uzyskującym do nich dostęp jest operator Serwisu.</li>
                            <li>Pliki cookies wykorzystywane są w celach statystycznych, poprawnego działania witryny oraz technicznych.</li>
                            <li>Oprogramowanie do przeglądania stron internetowych (przeglądarka internetowa) zazwyczaj domyślnie dopuszcza przechowywanie plików cookies w urządzeniu końcowym Użytkownika. Użytkownicy Serwisu mogą dokonać zmiany ustawień w tym zakresie lub zarządzać nimi bezpośrednio w ustawieniach przeglądarki.</li>
                            <li>
                                Serwis korzysta z narzędzi zewnętrznych, które zapisują własne pliki cookies:
                                <ul className="list-disc pl-5 mt-2 space-y-2">
                                    <li><strong>Google Analytics 4</strong> (Google Ireland Limited) — statystyka ruchu: liczba odwiedzin, źródła wejść, oglądane podstrony, wysłane formularze i kliknięcia w kontakt. Cookies analityczne.</li>
                                    <li><strong>Piksel Meta</strong> (Meta Platforms Ireland Limited) — pomiar skuteczności reklam na Facebooku i Instagramie. Cookies marketingowe.</li>
                                </ul>
                                Oba narzędzia mogą przekazywać dane do Stanów Zjednoczonych na podstawie decyzji Komisji Europejskiej o odpowiednim stopniu ochrony (EU–US Data Privacy Framework).
                            </li>
                            <li>Koszyk, dane wpisane w zamówieniu i podsumowanie ostatniego zakupu zapisuję w pamięci Twojej przeglądarki (localStorage i sessionStorage). Są potrzebne do złożenia zamówienia, więc nie wymagają zgody. Dane z formularza znikają po zamknięciu karty, a resztę usuniesz w ustawieniach przeglądarki.</li>
                            <li>Cookies analityczne i marketingowe uruchamiają się dopiero po wyrażeniu zgody w banerze wyświetlanym przy pierwszej wizycie. Do tego momentu są zablokowane — Serwis korzysta z trybu zgody Google (Consent Mode v2). Cookies niezbędne do działania Serwisu nie wymagają zgody.</li>
                            <li>Zgodę można w każdej chwili zmienić lub wycofać, klikając <strong>„Ustawienia ciasteczek”</strong> w stopce Serwisu. Wycofanie zgody nie wpływa na zgodność z prawem przetwarzania, które odbyło się przed jej wycofaniem.</li>
                        </ol>
                    </AnimatedSection>

                    <AnimatedSection delay={0.6}>
                        <h2 className="text-2xl font-bold text-white mb-4 border-b border-white/10 pb-4">§ 6 Postanowienia końcowe</h2>
                        <p>Zawsze wiesz gdzie mnie znaleźć. Napisz na maila <strong>kontakt@wuyo.pl</strong> jeśli masz jakiekolwiek wątpliwości lub pytania o swoje dane.</p>
                        <p className="mt-4 text-sm text-white/50">Ostatnia aktualizacja: 24.12.2026.</p>
                    </AnimatedSection>
                </div>
            </div>
        </div>
    );
}

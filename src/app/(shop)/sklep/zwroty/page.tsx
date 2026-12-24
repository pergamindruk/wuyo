import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/shop/InfoPage";
import { btnGhost, textLink } from "@/components/shop/styles";
import { CANCEL_DESIGN_LINE, NO_RETURN_LINE, SERVICE_LINE } from "@/data/shop/legal-lines";
import { COMPANY } from "@/lib/company";
import { RETURNS_PATH, TERMS_PATH, WITHDRAWAL_PATH } from "@/lib/shop/config";

export const metadata: Metadata = {
    title: "Zwroty i reklamacje",
    description: "Do akceptacji podglądu rezygnujesz bez kosztów. Wadliwy produkt reklamujesz przez 2 lata, odpowiadam w 14 dni.",
    alternates: { canonical: `https://wuyo.pl${RETURNS_PATH}` },
};

export default function ReturnsPage() {
    return (
        <InfoPage title="Zwroty i reklamacje" path={RETURNS_PATH} lead="Najkrócej: przed drukiem rezygnujesz za darmo, a wadliwą rzecz drukuję jeszcze raz albo oddaję pieniądze.">
            <InfoSection title="Chcę zrezygnować">
                <p>Dopóki nie zaakceptujesz podglądu, możesz zrezygnować bez podania przyczyny. Oddam całą wpłatę, najpóźniej w ciągu 14 dni. {CANCEL_DESIGN_LINE}</p>
                <p>{NO_RETURN_LINE}</p>
                <p>{SERVICE_LINE} Jeśli praca ruszyła wcześniej na Twoje życzenie, płacisz za część już zrobioną. Gdy usługa jest skończona, odstąpić już się nie da.</p>
                <p><Link href={WITHDRAWAL_PATH} className={btnGhost}>Odstąp od umowy tutaj</Link></p>
            </InfoSection>
            <InfoSection title="Coś jest nie tak z produktem">
                <p>Wyślij zdjęcie i krótki opis na <a href={`mailto:${COMPANY.email}`} className={textLink}>{COMPANY.email}</a>. Pomoże numer zamówienia.</p>
                <p>Odpowiadam w ciągu 14 dni. Najczęściej drukuję rzecz jeszcze raz. Jeśli się nie da, obniżam cenę albo oddaję pieniądze. Za odesłanie reklamowanego produktu nie płacisz.</p>
                <p>Na reklamację masz 2 lata od odebrania paczki.</p>
            </InfoSection>
            <InfoSection title="Co nie jest wadą">
                <ul className="list-disc space-y-2 pl-5">
                    <li>Literówka z Twojej treści, którą widać na zaakceptowanym podglądzie. Sprawdź proszę imiona i numery dwa razy.</li>
                    <li>Drobna różnica między kolorem na ekranie a kolorem na materiale.</li>
                    <li>Uszkodzenie po praniu albo prasowaniu wbrew zaleceniom ze strony produktu.</li>
                </ul>
            </InfoSection>
            <InfoSection title="Nie dogadaliśmy się?">
                <p>Bezpłatnie pomoże powiatowy rzecznik konsumentów albo Inspekcja Handlowa w Rzeszowie. Szczegóły i wzór odstąpienia od umowy są w <Link href={TERMS_PATH} className={textLink}>regulaminie</Link>.</p>
            </InfoSection>
        </InfoPage>
    );
}

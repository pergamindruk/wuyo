import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/shop/InfoPage";
import { textLink } from "@/components/shop/styles";
import { fillPrices } from "@/data/price-tokens";
import { FULFILLMENT_OPTIONS, PACZKOMAT_B_GROSZE, formatGrosze } from "@/lib/print-order";
import { DELIVERY_INFO_PATH, FREE_DELIVERY_FROM_GROSZE, TERMS_PATH } from "@/lib/shop/config";

export const metadata: Metadata = {
    title: "Dostawa i płatność",
    description: fillPrices("Paczkomat od {{cena:paczkomat}} zł, kurier od {{cena:kurier}} zł, odbiór w Rzeszowie za darmo po umówieniu. BLIK, szybki przelew i karta."),
    alternates: { canonical: `https://wuyo.pl${DELIVERY_INFO_PATH}` },
};

const NOTES: Record<string, string> = {
    odbior: "Miejsce i godzinę ustalamy w wiadomości.",
    paczkomat: `Większa paczka, na przykład kilka bluz: ${formatGrosze(PACZKOMAT_B_GROSZE)}. Koszyk policzy to sam.`,
    kurier: "Pod wskazany adres w Polsce.",
};

export default function DeliveryInfoPage() {
    return (
        <InfoPage title="Dostawa i płatność" path={DELIVERY_INFO_PATH} lead="Koszt dostawy widzisz w koszyku, zanim cokolwiek zapłacisz.">
            <InfoSection title="Ile kosztuje dostawa">
                <ul className="divide-y divide-shop-line border-y border-shop-line">
                    {FULFILLMENT_OPTIONS.map((o) => (
                        <li key={o.id} className="flex items-center justify-between gap-6 py-4">
                            <span><strong className="block text-white">{o.label}</strong><span className="text-[15px]">{NOTES[o.id]}</span></span>
                            <strong className="whitespace-nowrap text-lg text-gold">{formatGrosze(o.priceGrosze)}</strong>
                        </li>
                    ))}
                </ul>
                {FREE_DELIVERY_FROM_GROSZE !== null && <p>Od {formatGrosze(FREE_DELIVERY_FROM_GROSZE)} dostawa jest za darmo. Liczy się wartość zamówienia po rabatach.</p>}
                <p>Wysyłam tylko na terenie Polski.</p>
                <p>Bardzo dużej paczki nie wyślę Paczkomatem. Wtedy zostaje kurier albo odbiór.</p>
            </InfoSection>
            <InfoSection title="Kiedy będzie gotowe">
                <p>Sprawdzam plik, wysyłam podgląd i razem z nim podaję termin. Drukuję po Twojej akceptacji.</p>
                <p>Masz konkretną datę, na przykład urodziny albo targi? Wpisz ją w uwagach do zamówienia. Odpiszę, czy zdążę.</p>
            </InfoSection>
            <InfoSection title="Jak zapłacić">
                <p>BLIK, szybki przelew, karta, Google Pay i Apple Pay. Płatność obsługuje Paynow, usługa mElements S.A. i mBanku S.A., na swojej zabezpieczonej stronie.</p>
                <p>Ceny w sklepie to cała kwota do zapłaty. Korzystam ze zwolnienia z VAT, więc firma dostaje fakturę bez VAT.</p>
            </InfoSection>
            <InfoSection title="Masz pytanie?">
                <p>Napisz na <a href="mailto:kontakt@wuyo.pl" className={textLink}>kontakt@wuyo.pl</a> albo zajrzyj do <Link href={TERMS_PATH} className={textLink}>regulaminu</Link>.</p>
            </InfoSection>
        </InfoPage>
    );
}

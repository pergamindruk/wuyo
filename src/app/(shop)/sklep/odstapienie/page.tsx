import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/shop/InfoPage";
import { WithdrawalForm } from "@/components/shop/WithdrawalForm";
import { textLink } from "@/components/shop/styles";
import { CANCEL_DESIGN_LINE, NO_RETURN_LINE, SERVICE_LINE } from "@/data/shop/legal-lines";
import { COMPANY } from "@/lib/company";
import { RETURNS_PATH, WITHDRAWAL_PATH } from "@/lib/shop/config";

export const metadata: Metadata = {
    title: "Odstąpienie od umowy",
    description: "Formularz rezygnacji z zamówienia i odstąpienia od umowy. Potwierdzenie z datą i godziną przychodzi od razu na e-mail.",
    alternates: { canonical: `https://wuyo.pl${WITHDRAWAL_PATH}` },
};

export default function WithdrawalPage() {
    return (
        <InfoPage title="Odstąpienie od umowy" path={WITHDRAWAL_PATH} lead="Wypełnij formularz, a potwierdzenie z datą i godziną od razu przyjdzie na Twój e-mail. Nie musisz podawać powodu.">
            <WithdrawalForm />
            <InfoSection title="Kiedy możesz to zrobić">
                <p>Przed akceptacją podglądu rezygnujesz bez kosztów. {CANCEL_DESIGN_LINE}</p>
                <p>{SERVICE_LINE}</p>
                <p>{NO_RETURN_LINE}</p>
                <p>
                    Możesz też napisać na <a href={`mailto:${COMPANY.email}`} className={textLink}>{COMPANY.email}</a>. Wadliwy produkt zgłoś jako reklamację, zasady są na stronie{" "}
                    <Link href={RETURNS_PATH} className={textLink}>zwroty i reklamacje</Link>.
                </p>
            </InfoSection>
        </InfoPage>
    );
}

import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage, InfoSection } from "@/components/shop/InfoPage";
import { textLink } from "@/components/shop/styles";
import { TERMS, TERMS_UPDATED, WITHDRAWAL_FORM, WITHDRAWAL_FORM_NOTE } from "@/data/shop/terms";
import { TERMS_PATH, WITHDRAWAL_PATH } from "@/lib/shop/config";

export const metadata: Metadata = {
    title: "Regulamin sklepu",
    description: "Zasady zakupów w sklepie WUYO: zamówienie, projekt i podgląd, płatność, dostawa, reklamacje i odstąpienie od umowy.",
    alternates: { canonical: `https://wuyo.pl${TERMS_PATH}` },
};

export default function TermsPage() {
    return (
        <InfoPage title="Regulamin sklepu" path={TERMS_PATH} lead={`Obowiązuje od: ${TERMS_UPDATED}`}>
            <nav aria-label="Spis treści" className="mt-6 columns-1 gap-8 text-[15px] sm:columns-2">
                <ul>
                    {[...TERMS.map((s) => ({ id: s.id, title: s.title })), { id: "wzor", title: "Wzór odstąpienia od umowy" }].map((s) => (
                        <li key={s.id}><a href={`#${s.id}`} className={`${textLink} inline-block py-1.5`}>{s.title}</a></li>
                    ))}
                </ul>
            </nav>
            {TERMS.map((s) => (
                <InfoSection key={s.id} id={s.id} title={s.title}>
                    {s.items.map((t) => (t.startsWith("• ") ? <p key={t} className="pl-5">{t.slice(2)}</p> : <p key={t}>{t}</p>))}
                </InfoSection>
            ))}
            <InfoSection id="wzor" title="Wzór odstąpienia od umowy">
                <p>{WITHDRAWAL_FORM_NOTE} Szybciej zrobisz to przez <Link href={WITHDRAWAL_PATH} className={textLink}>formularz na stronie</Link>.</p>
                {WITHDRAWAL_FORM.map((t) => <p key={t} className="break-words">{t}</p>)}
            </InfoSection>
        </InfoPage>
    );
}

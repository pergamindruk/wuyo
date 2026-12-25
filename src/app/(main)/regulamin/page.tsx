import type { Metadata } from "next";
import Link from "next/link";
import { WITHDRAWAL_FORM } from "@/data/shop/terms";
import { SALES_TERMS, SALES_TERMS_UPDATED } from "@/data/sales-terms";
import { SALES_TERMS_PATH } from "@/lib/shop/config";

export const metadata: Metadata = {
    title: "Regulamin sprzedaży i reklamacji",
    description: "Zasady zamówień w WUYO: składanie zamówienia, akceptacja podglądu, ceny, przelew, dostawa, odstąpienie od umowy i reklamacje.",
    alternates: { canonical: `https://wuyo.pl${SALES_TERMS_PATH}` },
};

const H2 = "text-2xl font-bold text-white mb-4 border-b border-white/10 pb-4";

export default function SalesTermsPage() {
    return (
        <div className="flex-1 w-full px-6 md:px-12 pt-32 md:pt-56 pb-24">
            <div className="max-w-4xl mx-auto">
                <nav aria-label="Okruszki" className="text-sm text-white/60 mb-6">
                    <Link href="/" className="underline underline-offset-4 hover:text-white">Strona główna</Link>
                    <span aria-hidden="true"> / </span>
                    <span className="text-white/80">Regulamin</span>
                </nav>
                <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">Regulamin sprzedaży i reklamacji</h1>
                <p className="text-white/70 mb-10">Obowiązuje od: {SALES_TERMS_UPDATED}</p>
                <nav aria-label="Spis treści" className="mb-14 sm:columns-2">
                    <ul>
                        {[...SALES_TERMS, { id: "wzor", title: "Wzór odstąpienia od umowy" }].map((s) => (
                            <li key={s.id}><a href={`#${s.id}`} className="inline-block py-1.5 text-gold underline underline-offset-4">{s.title}</a></li>
                        ))}
                    </ul>
                </nav>
                <div className="space-y-12 text-white/75 leading-relaxed">
                    {SALES_TERMS.map((s) => (
                        <section key={s.id} id={s.id} className="scroll-mt-28">
                            <h2 className={H2}>{s.title}</h2>
                            <div className="space-y-3">
                                {s.items.map((t) => (t.startsWith("• ") ? <p key={t} className="pl-5">{t.slice(2)}</p> : <p key={t}>{t}</p>))}
                            </div>
                        </section>
                    ))}
                    <section id="wzor" className="scroll-mt-28">
                        <h2 className={H2}>Wzór odstąpienia od umowy</h2>
                        <div className="space-y-3 break-words">{WITHDRAWAL_FORM.map((t) => <p key={t}>{t}</p>)}</div>
                    </section>
                </div>
            </div>
        </div>
    );
}

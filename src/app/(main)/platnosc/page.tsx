import type { Metadata } from "next";
import Link from "next/link";

// Tu Paynow odsyła klienta po płatności (?paymentId=…&paymentStatus=…).
// Status z adresu to tylko podpowiedź; prawdziwe potwierdzenie przychodzi powiadomieniem na serwer.
export const metadata: Metadata = {
    title: "Płatność",
    robots: { index: false, follow: false },
};

export default async function PlatnoscPage({ searchParams }: { searchParams: Promise<{ paymentStatus?: string }> }) {
    const { paymentStatus } = await searchParams;
    const ok = paymentStatus === "CONFIRMED" || paymentStatus === "PENDING" || paymentStatus === undefined;
    return (
        <section className="px-6 pt-36 pb-24">
            <div className="max-w-xl mx-auto text-center">
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
                    {ok ? "Dziękuję, płatność przyjęta." : "Płatność nie doszła do skutku."}
                </h1>
                <p className="text-white/75 mb-8">
                    {ok
                        ? "Potwierdzenie dostanę w kilka minut. Ruszam z realizacją i napiszę, kiedy zamówienie będzie gotowe."
                        : "Pieniądze nie zostały pobrane. Spróbuj jeszcze raz z tego samego linku albo napisz, wyślę nowy."}
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <a href="tel:+48725182053" className="btn-gold px-8 py-3.5 rounded-full font-bold text-sm">Zadzwoń: 725 182 053</a>
                    <Link href="/" className="px-8 py-3.5 rounded-full font-bold text-sm border border-white/15 text-white/80 hover:text-white">Strona główna</Link>
                </div>
            </div>
        </section>
    );
}

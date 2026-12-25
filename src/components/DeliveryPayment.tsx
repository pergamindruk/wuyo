import Link from "next/link";
import { FULFILLMENT_OPTIONS, LARGEST_PARCEL_NOTE, PACZKOMAT_B_GROSZE, formatGrosze } from "@/lib/print-order";
import { SALES_TERMS_PATH } from "@/lib/shop/config";

/** Koszt dostawy i zasady płatności. Kwoty z print-order.ts, czyli te same, które liczy koszyk i serwer. */
export function DeliveryPayment({ className = "py-16 px-6 md:px-12" }: { className?: string }) {
    return (
        <section id="dostawa" className={`scroll-mt-28 ${className}`}>
            <div className="max-w-5xl mx-auto">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">Dostawa i płatność</h2>
                <div className="grid gap-4 md:grid-cols-2">
                    <dl className="rounded-2xl border border-white/10 p-6 divide-y divide-white/10">
                        {FULFILLMENT_OPTIONS.map((o) => (
                            <div key={o.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                                <dt className="text-white/85">
                                    {o.label}
                                    {o.id === "paczkomat" && (
                                        <span className="block text-sm text-white/60">większa paczka {formatGrosze(PACZKOMAT_B_GROSZE)}</span>
                                    )}
                                </dt>
                                <dd className="whitespace-nowrap font-bold text-gold">{formatGrosze(o.priceGrosze)}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="rounded-2xl border border-white/10 p-6 space-y-3 text-white/75">
                        <p>{LARGEST_PARCEL_NOTE}</p>
                        <p>Płacisz przelewem, dopiero gdy potwierdzę zamówienie i termin. Drobne zamówienia opłacasz w całości przed realizacją, przy większych wpłacasz 50% zaliczki, a resztę przy odbiorze.</p>
                        <p>Osoba prywatna dostaje potwierdzenie sprzedaży, firma fakturę bez VAT.</p>
                        <p>
                            <Link href={SALES_TERMS_PATH} className="text-gold underline underline-offset-4">Regulamin sprzedaży i reklamacji</Link>
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}

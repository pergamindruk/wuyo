"use client";

// "use client": podsumowanie liczy się na żywo z koszyka w przeglądarce.

import type { ReactNode } from "react";
import { NEXT_PRINT_DISCOUNT_PERCENT } from "@/lib/shop/config";
import { formatGrosze } from "@/lib/print-order";
import type { PricedCart } from "@/lib/shop/pricing";
import { card } from "@/components/shop/styles";

interface Props {
    cart: PricedCart;
    /** null = jeszcze nie wybrana. */
    delivery: number | null;
    deliveryNote?: string;
    promo?: string;
    showLines?: boolean;
    children?: ReactNode;
}

function Row({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
    return (
        <div className="flex items-baseline justify-between gap-4">
            <dt>{label}</dt>
            <dd className={`whitespace-nowrap font-bold ${accent ? "text-gold" : "text-white"}`}>{value}</dd>
        </div>
    );
}

export function OrderSummary({ cart, delivery, deliveryNote, promo, showLines = false, children }: Props) {
    const total = cart.total + (delivery ?? 0);
    return (
        <aside aria-label="Podsumowanie" className={`${card} p-6 sm:p-7 lg:sticky lg:top-44 lg:self-start`}>
            <h2 className="font-heading text-xl font-bold text-white">Podsumowanie</h2>
            {showLines && (
                <ul className="mt-4 space-y-3 border-b border-shop-line pb-4 text-sm">
                    {cart.lines.map((l, i) => (
                        <li key={i} className="flex justify-between gap-4">
                            <span>
                                <strong className="text-white">{l.name}{l.unit !== null && ` × ${l.input.quantity}`}</strong>
                                <span className="block text-shop-mute">{l.details.join(", ")}</span>
                            </span>
                            <span className="whitespace-nowrap font-bold text-white">{formatGrosze(l.total)}</span>
                        </li>
                    ))}
                </ul>
            )}
            <dl className="mt-4 space-y-2.5 text-[15px]">
                <Row label="Produkty" value={formatGrosze(cart.goods)} />
                {cart.design > 0 && <Row label="Projekty graficzne" value={formatGrosze(cart.design)} />}
                {cart.multiDiscount > 0 && <Row accent label={`Kolejny druk ${NEXT_PRINT_DISCOUNT_PERCENT}% taniej`} value={`-${formatGrosze(cart.multiDiscount)}`} />}
                {cart.promoDiscount > 0 && <Row accent label={`Kod ${promo ?? ""}`} value={`-${formatGrosze(cart.promoDiscount)}`} />}
                <Row label="Dostawa" value={delivery === null ? (deliveryNote ?? "w następnym kroku") : formatGrosze(delivery)} />
            </dl>
            <div className="mt-5 flex items-end justify-between gap-4 border-t border-shop-line pt-5">
                <p className="font-bold text-white">
                    Do zapłaty
                    <span className="block text-xs font-normal text-shop-mute">cena ostateczna, faktura bez VAT</span>
                </p>
                <strong className="whitespace-nowrap text-[28px] leading-none text-gold" aria-live="polite">{formatGrosze(total)}</strong>
            </div>
            {children && <div className="mt-6">{children}</div>}
        </aside>
    );
}

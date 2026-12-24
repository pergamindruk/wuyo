"use client";

// "use client": koszyk jest w localStorage, a zmiana sztuk i kod rabatowy przeliczają cenę od razu.

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Paperclip, Trash2 } from "lucide-react";
import { OrderFileUpload } from "@/components/print/OrderFileUpload";
import { CartLoading, EmptyCart } from "@/components/shop/EmptyCart";
import { OrderSummary } from "@/components/shop/OrderSummary";
import { QuantityStepper } from "@/components/shop/fields";
import { btnGhost, btnPrimary, card, h1, input as inputClass, textLink } from "@/components/shop/styles";
import { CANCEL_DESIGN_LINE, CANCEL_LINE, SHIPPING_PAYMENT_LINE } from "@/data/shop/legal-lines";
import { getProduct } from "@/data/shop/products";
import { formatGrosze } from "@/lib/print-order";
import { patchCheckout, removeLine, setLineFiles, updateLine, useCheckoutForm, useHydrated, useShopCart, type ShopCartLine } from "@/lib/shop/cart";
import { DELIVERY_PATH, FREE_DELIVERY_FROM_GROSZE, SHOP_HOME, productPath } from "@/lib/shop/config";
import { lineImage } from "@/lib/shop/preview";
import { maxQuantityFor, priceCart, tierFor, type PricedLine } from "@/lib/shop/pricing";

function PromoField() {
    const form = useCheckoutForm();
    const [code, setCode] = useState("");
    const [state, setState] = useState<"idle" | "busy" | string>("idle");

    async function apply(e: React.FormEvent) {
        e.preventDefault();
        if (!code.trim()) return;
        setState("busy");
        try {
            const res = await fetch("/api/shop/promo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
            const j = (await res.json()) as { code?: string; percent?: number; error?: string };
            if (!res.ok || !j.code || !j.percent) return setState(j.error ?? "Nie udało się sprawdzić kodu.");
            patchCheckout({ promo: j.code, promoPercent: j.percent });
            setState("idle");
        } catch {
            setState("Nie udało się sprawdzić kodu. Spróbuj jeszcze raz.");
        }
    }

    if (form.promo) {
        return (
            <p className="flex items-center justify-between gap-4 rounded-2xl border border-gold/40 bg-[#29260f] px-5 py-3 text-white">
                <span>Kod <strong>{form.promo}</strong>: {form.promoPercent}% taniej, bez projektów i dostawy</span>
                <button type="button" className={`${textLink} py-2 text-sm`} onClick={() => patchCheckout({ promo: "", promoPercent: 0 })}>Usuń</button>
            </p>
        );
    }
    return (
        <form onSubmit={apply}>
            <label htmlFor="kod" className="mb-1.5 block text-sm font-bold text-white">Kod rabatowy</label>
            <div className="flex gap-2">
                <input id="kod" value={code} onChange={(e) => { setCode(e.target.value); setState("idle"); }} autoComplete="off" className={`${inputClass} border-shop-line`} />
                <button type="submit" disabled={state === "busy"} className={btnGhost}>{state === "busy" ? "Sprawdzam" : "Zastosuj"}</button>
            </div>
            {state !== "idle" && state !== "busy" && <p role="alert" className="mt-1.5 text-sm font-bold text-red-300">{state}</p>}
        </form>
    );
}

function CartLine({ line, priced, pieces }: { line: ShopCartLine; priced: PricedLine; pieces: number }) {
    const [filesOpen, setFilesOpen] = useState(false);
    const product = getProduct(line.input.productId);
    if (!product) return null;
    const max = maxQuantityFor(product);
    const tier = product.kind === "apparel" ? tierFor(product.tiers, pieces) : null;
    const missing = tier?.next ? tier.next.from - pieces : 0;

    return (
        <li className={`${card} p-4 sm:p-5`}>
            <div className="flex gap-4 sm:gap-5">
                <Link href={productPath(product.slug)} className="relative block h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-shop-raised sm:h-28 sm:w-28" aria-label={`Zobacz: ${product.name}`}>
                    {/* Miniatura z wzorem klienta to data URL z localStorage */}
                    {line.thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={line.thumb} alt="" className="h-full w-full object-contain p-1" />
                    ) : (
                        <Image src={lineImage(line.input)} alt="" fill sizes="112px" className="object-contain p-1" />
                    )}
                </Link>
                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                        <h2 className="font-heading text-lg font-bold leading-snug text-white">{priced.name}</h2>
                        <button type="button" onClick={() => removeLine(line.id)} aria-label={`Usuń ${priced.name}`} className="-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-shop-mute hover:bg-white/5 hover:text-white">
                            <Trash2 size={18} />
                        </button>
                    </div>
                    <p className="text-sm leading-relaxed">{priced.details.join(", ")}</p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm">
                        <span className="inline-flex min-w-0 items-center gap-2">
                        <Paperclip size={14} className="shrink-0 text-gold" aria-hidden="true" />
                        {line.files.length ? <span className="min-w-0 break-all text-white">{line.files.map((f) => f.name).join(", ")}</span> : <span>{priced.needsFile ? "Plik doślesz po zamówieniu" : "Bez pliku, projekt robię od zera"}</span>}
                        </span>
                        <button type="button" onClick={() => setFilesOpen((v) => !v)} aria-expanded={filesOpen} className={`${textLink} py-1.5`}>
                            {filesOpen ? "Gotowe" : line.files.length ? "Zmień" : "Dodaj plik"}
                        </button>
                    </p>
                </div>
            </div>

            {filesOpen && (
                <div className="mt-4 rounded-2xl border border-shop-line p-4">
                    <OrderFileUpload
                        id={`plik-${line.id}`}
                        files={line.files}
                        onChange={(f) => setLineFiles(line.id, f)}
                        onBusyChange={() => {}}
                        required={false}
                        label="Wzór albo logo do tej pozycji"
                        note="(nieobowiązkowe)"
                    />
                </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-shop-line pt-4">
                {product.kind === "print" ? (
                    <label className="flex items-center gap-3 text-sm">
                        Nakład
                        <select
                            value={line.input.options.variant}
                            onChange={(e) => updateLine(line.id, (i) => ({ ...i, options: { ...i.options, variant: e.target.value } }))}
                            className="min-h-[44px] rounded-full border border-shop-line bg-shop-bg px-4 text-base font-bold text-white"
                        >
                            {product.variants.map((v) => <option key={v.id} value={v.id}>{v.id}</option>)}
                        </select>
                    </label>
                ) : (
                    <QuantityStepper value={line.input.quantity} max={max} label={`Liczba sztuk: ${priced.name}`} onChange={(n) => updateLine(line.id, (i) => ({ ...i, quantity: n }))} />
                )}
                <p className="ml-auto text-right">
                    <strong className="whitespace-nowrap text-xl text-gold">{formatGrosze(priced.total)}</strong>
                    {priced.unit !== null && line.input.quantity > 1 && <span className="block text-sm text-shop-mute">{formatGrosze(priced.unit)} za sztukę</span>}
                    {priced.discount > 0 && <span className="block text-sm text-shop-mute">w tym rabat -{formatGrosze(priced.discount)}</span>}
                </p>
            </div>
            {tier?.next && missing > 0 && missing <= 3 && (
                <p className="mt-3 text-sm">Dołóż {missing} szt., a każda będzie po <strong className="text-gold">{formatGrosze(tier.next.unit)}</strong>.</p>
            )}
        </li>
    );
}

export function CartView({ promoEnabled }: { promoEnabled: boolean }) {
    const lines = useShopCart();
    const form = useCheckoutForm();
    const ready = useHydrated();
    if (!ready) return <CartLoading />;
    if (lines.length === 0) return <EmptyCart />;

    const cart = priceCart(lines.map((l) => l.input), form.promo ? form.promoPercent : 0);
    const piecesOf = (id: string) => lines.filter((l) => l.input.productId === id).reduce((s, l) => s + l.input.quantity, 0);
    const free = FREE_DELIVERY_FROM_GROSZE;
    const missing = free === null ? 0 : Math.max(0, free - cart.total);

    return (
        <>
            <h1 className={`${h1} mt-8`}>Twój koszyk</h1>
            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="space-y-4">
                    {free !== null && (
                        <div className={`${card} p-5`}>
                            <p className="font-bold text-white">{missing ? `Do darmowej dostawy brakuje ${formatGrosze(missing)}` : "Masz darmową dostawę"}</p>
                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                                <div className="h-full bg-gold" style={{ width: `${Math.min(100, Math.round((cart.total / free) * 100))}%` }} />
                            </div>
                        </div>
                    )}
                    <ul className="space-y-4">
                        {lines.map((l, i) => <CartLine key={l.id} line={l} priced={cart.lines[i]} pieces={piecesOf(l.input.productId)} />)}
                    </ul>
                    {promoEnabled && <PromoField />}
                    <Link href={SHOP_HOME} className={`${textLink} inline-block py-2`}>Dodaj coś jeszcze</Link>
                </div>
                <OrderSummary cart={cart} delivery={null} promo={form.promo}>
                    <Link href={DELIVERY_PATH} className={`${btnPrimary} w-full`}>Przejdź do dostawy <ArrowRight size={18} aria-hidden="true" /></Link>
                    <p className="mt-4 text-center text-sm leading-relaxed text-shop-mute">{CANCEL_LINE}{cart.lines.some((l) => l.service && !l.needsFile) && ` ${CANCEL_DESIGN_LINE}`}</p>
                    <p className="mt-3 text-center text-sm leading-relaxed text-shop-mute">{SHIPPING_PAYMENT_LINE}</p>
                </OrderSummary>
            </div>
        </>
    );
}

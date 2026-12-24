"use client";

// "use client": formularz z podpowiedziami na bieżąco; dane trzyma sessionStorage do końca zamówienia.

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Package, Store, Truck, type LucideIcon } from "lucide-react";
import { CartLoading, EmptyCart } from "@/components/shop/EmptyCart";
import { OrderSummary } from "@/components/shop/OrderSummary";
import { RadioTile, TextField } from "@/components/shop/fields";
import { btnGhost, btnPrimary, card, h1, input as inputClass, textLink } from "@/components/shop/styles";
import { PACZKOMAT_FINDER_URL, formatGrosze } from "@/lib/print-order";
import { patchCheckout, useCheckoutForm, useHydrated, useShopCart } from "@/lib/shop/cart";
import { checkoutErrors, type CheckoutErrors } from "@/lib/shop/checkout";
import { CART_PATH, PAYMENT_PATH } from "@/lib/shop/config";
import { deliveryOptions } from "@/lib/shop/delivery";
import { priceCart } from "@/lib/shop/pricing";

const ICONS: Record<string, LucideIcon> = { odbior: Store, paczkomat: Package, kurier: Truck };
const ORDER = ["paczkomat", "kurier", "odbior"];

export function DeliveryForm() {
    const lines = useShopCart();
    const form = useCheckoutForm();
    const ready = useHydrated();
    const router = useRouter();
    const [errors, setErrors] = useState<CheckoutErrors>({});
    if (!ready) return <CartLoading />;
    if (lines.length === 0) return <EmptyCart />;

    const inputs = lines.map((l) => l.input);
    const cart = priceCart(inputs, form.promo ? form.promoPercent : 0);
    const options = deliveryOptions(inputs, cart.total).sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
    const selected = options.find((o) => o.id === form.fulfillment && o.available) ?? null;

    const field = (key: keyof CheckoutErrors & keyof typeof form) => ({
        id: key,
        name: key,
        value: String(form[key]),
        error: errors[key],
        onValue: (v: string) => {
            patchCheckout({ [key]: v });
            if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
        },
    });

    function submit(e: React.FormEvent) {
        e.preventDefault();
        const found = checkoutErrors(form, inputs, cart.total);
        setErrors(found);
        const first = Object.keys(found)[0];
        if (first) {
            document.getElementById(first)?.focus();
            return;
        }
        router.push(PAYMENT_PATH);
    }

    return (
        <form onSubmit={submit} noValidate>
            <h1 className={`${h1} mt-8`}>Dane i dostawa</h1>
            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="space-y-6">
                    <section className={`${card} p-5 sm:p-7`} aria-labelledby="dane">
                        <h2 id="dane" className="font-heading text-xl font-bold text-white">Twoje dane</h2>
                        <fieldset className="mt-4">
                            <legend className="sr-only">Kupujesz jako</legend>
                            <div className="grid grid-cols-2 gap-2">
                                <RadioTile name="kupujacy" value="osoba" checked={form.invoiceKind === "osoba"} onChange={() => patchCheckout({ invoiceKind: "osoba" })} className="justify-center text-center font-bold">Osoba prywatna</RadioTile>
                                <RadioTile name="kupujacy" value="firma" checked={form.invoiceKind === "firma"} onChange={() => patchCheckout({ invoiceKind: "firma" })} className="justify-center text-center font-bold">Firma</RadioTile>
                            </div>
                        </fieldset>
                        <div className="mt-5 grid gap-5 sm:grid-cols-2">
                            <TextField {...field("name")} label="Imię i nazwisko" autoComplete="name" className="sm:col-span-2" />
                            <TextField {...field("email")} label="E-mail" type="email" autoComplete="email" inputMode="email" hint="Tu wyślę potwierdzenie i podgląd." />
                            <TextField {...field("phone")} label="Telefon" type="tel" autoComplete="tel" inputMode="tel" hint="Zadzwonię tylko, gdy coś jest nie tak z plikiem." />
                            {form.invoiceKind === "firma" && (
                                <>
                                    <TextField {...field("company")} label="Nazwa firmy" autoComplete="organization" />
                                    <TextField {...field("nip")} label="NIP" inputMode="numeric" autoComplete="off" hint="Faktura bez VAT, korzystam ze zwolnienia." />
                                </>
                            )}
                        </div>
                    </section>

                    <section className={`${card} p-5 sm:p-7`} aria-labelledby="dostawa">
                        <h2 id="dostawa" className="font-heading text-xl font-bold text-white">Sposób dostawy</h2>
                        <fieldset className="mt-4" aria-describedby={errors.fulfillment ? "fulfillment-error" : undefined}>
                            <legend className="sr-only">Wybierz dostawę</legend>
                            <div className="grid gap-2">
                                {options.map((o) => {
                                    const Icon = ICONS[o.id] ?? Package;
                                    const on = selected?.id === o.id;
                                    return (
                                        <label key={o.id} className={`flex min-h-[68px] items-center gap-4 rounded-2xl border px-4 py-3 transition-colors ${on ? "border-gold bg-[#29260f]" : "border-shop-line bg-shop-raised"} ${o.available ? "cursor-pointer hover:border-gold/50" : "opacity-50"}`}>
                                            <input
                                                type="radio"
                                                name="dostawa"
                                                id={o.id === options[0].id ? "fulfillment" : undefined}
                                                value={o.id}
                                                checked={on}
                                                disabled={!o.available}
                                                onChange={() => { patchCheckout({ fulfillment: o.id }); setErrors((e) => ({ ...e, fulfillment: undefined })); }}
                                                className="h-5 w-5 shrink-0 accent-[#ffeb52]"
                                            />
                                            <Icon size={22} className="hidden shrink-0 text-gold sm:block" aria-hidden="true" />
                                            <span className="flex-1 leading-snug"><strong className="block text-white">{o.label}</strong><span className="text-sm">{o.hint}</span></span>
                                            <strong className="whitespace-nowrap text-gold">{formatGrosze(o.price)}</strong>
                                        </label>
                                    );
                                })}
                            </div>
                            {errors.fulfillment && <p id="fulfillment-error" role="alert" className="mt-2 text-sm font-bold text-red-300">{errors.fulfillment}</p>}
                        </fieldset>

                        {selected?.id === "paczkomat" && (
                            <TextField
                                {...field("paczkomat")}
                                className="mt-5"
                                label="Kod Paczkomatu"
                                autoComplete="off"
                                autoCapitalize="characters"
                                placeholder="RZE01M"
                                hint={<>Kod znajdziesz na <a href={PACZKOMAT_FINDER_URL} target="_blank" rel="noopener noreferrer" className={textLink}>mapie InPost</a>.</>}
                            />
                        )}
                        {selected?.id === "kurier" && (
                            <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_2fr]">
                                <TextField {...field("street")} label="Ulica i numer" autoComplete="street-address" className="sm:col-span-2" />
                                <TextField {...field("postCode")} label="Kod pocztowy" autoComplete="postal-code" inputMode="numeric" placeholder="35-001" />
                                <TextField {...field("city")} label="Miejscowość" autoComplete="address-level2" />
                            </div>
                        )}
                    </section>

                    <section className={`${card} p-5 sm:p-7`}>
                        <label htmlFor="note" className="block font-heading text-xl font-bold text-white">Uwagi do zamówienia</label>
                        <p id="note-opis" className="mt-1 text-sm text-shop-mute">Nieobowiązkowe. Na przykład wielkość wzoru albo data, na którą potrzebujesz.</p>
                        <textarea id="note" rows={4} maxLength={2000} aria-describedby="note-opis" value={form.note} onChange={(e) => patchCheckout({ note: e.target.value })} className={`${inputClass} mt-3 border-shop-line py-3`} />
                    </section>
                </div>

                <OrderSummary cart={cart} delivery={selected ? selected.price : null} deliveryNote="wybierz sposób" promo={form.promo} showLines>
                    <button type="submit" className={`${btnPrimary} w-full`}>Przejdź do płatności <ArrowRight size={18} aria-hidden="true" /></button>
                    <Link href={CART_PATH} className={`${btnGhost} mt-3 w-full`}><ArrowLeft size={18} aria-hidden="true" /> Wróć do koszyka</Link>
                </OrderSummary>
            </div>
        </form>
    );
}

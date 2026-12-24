"use client";

// "use client": wybór metody, zgody i wysłanie zamówienia. Kwotę wiążącą liczy /api/shop/order.

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Banknote, CreditCard, Landmark, Loader2, Lock, Smartphone, type LucideIcon } from "lucide-react";
import { CartLoading, EmptyCart } from "@/components/shop/EmptyCart";
import { OrderSummary } from "@/components/shop/OrderSummary";
import { btnGhost, btnPrimary, card, h1, textLink } from "@/components/shop/styles";
import { NO_RETURN_LINE, SERVICE_LINE, SERVICE_START, type ServiceStart } from "@/data/shop/legal-lines";
import { formatGrosze } from "@/lib/print-order";
import { clearShopCart, patchCheckout, saveLastOrder, useCheckoutForm, useHydrated, useShopCart } from "@/lib/shop/cart";
import { checkoutErrors } from "@/lib/shop/checkout";
import { CONFIRMATION_PATH, DELIVERY_PATH, TERMS_PATH } from "@/lib/shop/config";
import { deliveryOptions } from "@/lib/shop/delivery";
import { priceCart } from "@/lib/shop/pricing";
import { gtagEvent } from "@/lib/tracking";

const METHODS: { id: string; label: string; hint: string; icon: LucideIcon }[] = [
    { id: "blik", label: "BLIK", hint: "Kod z aplikacji banku", icon: Smartphone },
    { id: "przelew", label: "Szybki przelew", hint: "Wybierasz swój bank", icon: Landmark },
    { id: "karta", label: "Karta płatnicza", hint: "Visa albo Mastercard", icon: CreditCard },
    { id: "portfel", label: "Google Pay albo Apple Pay", hint: "Zależnie od telefonu", icon: Banknote },
];

type OrderResponse = { success?: boolean; demo?: boolean; orderNo?: string; token?: string | null; total?: number; payment?: "online" | "link"; redirectUrl?: string; error?: string };

export function PaymentForm({ online }: { online: boolean }) {
    const lines = useShopCart();
    const form = useCheckoutForm();
    const ready = useHydrated();
    const router = useRouter();
    const [method, setMethod] = useState("blik");
    const [terms, setTerms] = useState(false);
    const [serviceStart, setServiceStart] = useState<ServiceStart | null>(null);
    const [ownGarment, setOwnGarment] = useState(false);
    const [state, setState] = useState<"idle" | "busy" | "done">("idle");
    const [error, setError] = useState<string | null>(null);
    const hp = useRef<HTMLInputElement>(null);

    if (state === "done") return <p className="py-24 text-center text-lg text-white" role="status">Zamówienie przyjęte, przechodzę dalej…</p>;
    if (!ready) return <CartLoading />;
    if (lines.length === 0) return <EmptyCart />;

    const inputs = lines.map((l) => l.input);
    const cart = priceCart(inputs, form.promo ? form.promoPercent : 0);
    const delivery = deliveryOptions(inputs, cart.total).find((o) => o.id === form.fulfillment && o.available) ?? null;
    const missing = Object.keys(checkoutErrors(form, inputs, cart.total)).length > 0 || !delivery;
    if (missing) {
        return (
            <div className="mx-auto max-w-md py-16 text-center">
                <h1 className={h1}>Brakuje danych do dostawy</h1>
                <p className="mt-3">Uzupełnij je, a potem wrócisz tutaj.</p>
                <Link href={DELIVERY_PATH} className={`${btnPrimary} mt-6`}>Uzupełnij dane</Link>
            </div>
        );
    }

    const total = cart.total + delivery.price;
    const hasOwnGarment = inputs.some((l) => l.productId === "wlasna-odziez");
    const hasService = cart.lines.some((l) => l.service);
    const hasGoods = cart.lines.some((l) => l.input.productId !== "wlasna-odziez");
    const address = form.fulfillment === "paczkomat" ? form.paczkomat.toUpperCase() : form.fulfillment === "kurier" ? `${form.street}, ${form.postCode} ${form.city}` : "miejsce i godzinę ustalimy w wiadomości";

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        if (state === "busy" || !delivery) return;
        if (!terms || (hasOwnGarment && !ownGarment)) {
            setError("Zaznacz wymagane zgody.");
            document.getElementById(terms ? "zasady-odziezy" : "regulamin")?.focus();
            return;
        }
        if (hasService && !serviceStart) {
            setError("Wybierz, kiedy mam zacząć pracę nad usługą.");
            document.getElementById("start-now")?.focus();
            return;
        }
        setState("busy");
        setError(null);
        try {
            const res = await fetch("/api/shop/order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    lines: lines.map((l) => ({ ...l.input, files: l.files })),
                    name: form.name, email: form.email, phone: form.phone, note: form.note,
                    invoice: form.invoiceKind === "firma" ? { kind: "firma", company: form.company, nip: form.nip } : { kind: "osoba" },
                    fulfillment: form.fulfillment,
                    delivery: { paczkomat: form.paczkomat, street: form.street, postCode: form.postCode, city: form.city },
                    promo: form.promo || undefined,
                    method, terms, ownGarment, serviceStart: serviceStart ?? undefined,
                    expectedTotal: total,
                    hp: hp.current?.value ?? "",
                }),
            });
            const j = (await res.json().catch(() => ({}))) as OrderResponse;
            if (!res.ok || !j.success || !j.orderNo) {
                setState("idle");
                setError(j.error ?? "Nie udało się wysłać zamówienia. Spróbuj jeszcze raz albo napisz na WhatsApp.");
                return;
            }
            saveLastOrder({
                orderNo: j.orderNo,
                token: j.token ?? null,
                createdAt: new Date().toISOString(),
                email: form.email.trim(),
                lines: cart.lines.map((l) => ({ name: l.name, details: l.details, quantity: l.unit === null ? 1 : l.input.quantity, total: l.total })),
                discount: cart.promoDiscount,
                deliveryLabel: `${delivery.label}: ${address}`,
                deliveryPrice: delivery.price,
                total,
                payment: j.payment ?? "link",
                needsFile: cart.lines.some((l, i) => l.needsFile && lines[i].files.length === 0),
            });
            gtagEvent("generate_lead", { lead_type: "sklep", currency: "PLN", value: total / 100 });
            setState("done");
            clearShopCart();
            patchCheckout({ note: "", promo: "", promoPercent: 0 });
            if (j.redirectUrl) window.location.assign(j.redirectUrl);
            else router.push(`${CONFIRMATION_PATH}?nr=${encodeURIComponent(j.orderNo)}${j.demo ? "&podglad=1" : ""}`);
        } catch {
            setState("idle");
            setError("Brak połączenia. Sprawdź internet i spróbuj jeszcze raz, zamówienie się nie zdubluje.");
        }
    }

    const consent = "flex cursor-pointer items-start gap-3 leading-relaxed";
    const checkbox = "mt-1 h-5 w-5 shrink-0 accent-[#ffeb52]";

    return (
        <form onSubmit={submit} noValidate>
            <h1 className={`${h1} mt-8`}>{online ? "Płatność" : "Potwierdzenie"}</h1>
            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
                <div className="space-y-6">
                    {online ? (
                        <fieldset className={`${card} p-5 sm:p-7`}>
                            <legend className="float-left font-heading text-xl font-bold text-white">Jak chcesz zapłacić?</legend>
                            <div className="clear-both grid gap-2 pt-4 sm:grid-cols-2">
                                {METHODS.map((m) => (
                                    <label key={m.id} className={`flex min-h-[76px] cursor-pointer items-center gap-4 rounded-2xl border px-4 py-3 transition-colors ${method === m.id ? "border-gold bg-[#29260f]" : "border-shop-line bg-shop-raised hover:border-gold/50"}`}>
                                        <input type="radio" name="metoda" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="h-5 w-5 shrink-0 accent-[#ffeb52]" />
                                        <span className="flex-1 leading-snug"><strong className="block text-white">{m.label}</strong><span className="text-sm">{m.hint}</span></span>
                                        <m.icon size={22} className="text-gold" aria-hidden="true" />
                                    </label>
                                ))}
                            </div>
                            <p className="mt-4 flex items-start gap-2 text-sm text-shop-mute">
                                <Lock size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                                Płatność obsługuje Paynow, usługa mElements S.A. i mBanku S.A. Dokończysz ją na ich stronie, nie widzę danych Twojej karty ani konta.
                            </p>
                        </fieldset>
                    ) : (
                        <section className={`${card} p-5 sm:p-7`}>
                            <h2 className="font-heading text-xl font-bold text-white">Teraz nic nie płacisz</h2>
                            <p className="mt-2 leading-relaxed">Najpierw sprawdzam plik i potwierdzam termin. Potem wysyłam na Twój e-mail link do płatności: BLIK, szybki przelew albo karta.</p>
                        </section>
                    )}

                    <section className={`${card} p-5 sm:p-7`} aria-labelledby="sprawdz">
                        <div className="flex items-center justify-between gap-4">
                            <h2 id="sprawdz" className="font-heading text-xl font-bold text-white">Sprawdź dane</h2>
                            <Link href={DELIVERY_PATH} className={`${textLink} py-2`}>Zmień</Link>
                        </div>
                        <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-[130px_1fr]">
                            <dt className="text-shop-mute">Kupujący</dt>
                            <dd className="text-white">{form.name}{form.invoiceKind === "firma" && `, ${form.company}, NIP ${form.nip}`}</dd>
                            <dt className="text-shop-mute">Kontakt</dt>
                            <dd className="break-words text-white">{form.email}, {form.phone}</dd>
                            <dt className="text-shop-mute">Dostawa</dt>
                            <dd className="text-white">{delivery.label}: {address}</dd>
                        </dl>
                    </section>

                    <section className={`${card} space-y-4 p-5 sm:p-7`} aria-label="Zgody">
                        <label className={consent}>
                            <input id="regulamin" type="checkbox" checked={terms} onChange={(e) => { setTerms(e.target.checked); setError(null); }} aria-required="true" className={checkbox} />
                            <span>
                                Znam i akceptuję <Link href={TERMS_PATH} target="_blank" className={textLink}>regulamin sklepu</Link>. Zasady dotyczące danych opisuje{" "}
                                <Link href="/polityka-prywatnosci" target="_blank" className={textLink}>polityka prywatności</Link>.
                            </span>
                        </label>
                        {hasOwnGarment && (
                            <label className={consent}>
                                <input id="zasady-odziezy" type="checkbox" checked={ownGarment} onChange={(e) => { setOwnGarment(e.target.checked); setError(null); }} aria-required="true" className={checkbox} />
                                <span>Znam <Link href={`${TERMS_PATH}#wlasna-odziez`} target="_blank" className={textLink}>zasady nadruku na mojej odzieży</Link>. Przed przekazaniem ubrań wyślę zdjęcie metki.</span>
                            </label>
                        )}
                        {hasService && (
                            <fieldset className="space-y-3 border-t border-shop-line pt-4">
                                <legend className="float-left font-bold text-white">Kiedy mam zacząć?</legend>
                                <p className="clear-both text-sm leading-relaxed">{SERVICE_LINE}</p>
                                {(["now", "later"] as const).map((id) => (
                                    <label key={id} className={consent}>
                                        <input id={`start-${id}`} type="radio" name="start-uslugi" checked={serviceStart === id} onChange={() => { setServiceStart(id); setError(null); }} className={checkbox} />
                                        <span><strong className="block text-white">{SERVICE_START[id].label}</strong><span className="text-sm">{SERVICE_START[id].text}</span></span>
                                    </label>
                                ))}
                            </fieldset>
                        )}
                        {hasGoods && <p className="rounded-2xl bg-shop-raised p-4 text-sm leading-relaxed">{NO_RETURN_LINE}</p>}
                    </section>

                    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                        <label>Nie wypełniaj<input ref={hp} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
                    </div>
                </div>

                <OrderSummary cart={cart} delivery={delivery.price} promo={form.promo} showLines>
                    {error && <p role="alert" className="mb-4 rounded-2xl border border-red-400/60 bg-red-950/40 p-4 text-sm font-bold text-red-200">{error}</p>}
                    <button type="submit" disabled={state === "busy"} className={`${btnPrimary} w-full`}>
                        {state === "busy" && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
                        {state === "busy" ? "Wysyłam zamówienie…" : online ? `Zamawiam i płacę ${formatGrosze(total)}` : "Zamawiam z obowiązkiem zapłaty"}
                    </button>
                    <Link href={DELIVERY_PATH} className={`${btnGhost} mt-3 w-full`}><ArrowLeft size={18} aria-hidden="true" /> Wróć do dostawy</Link>
                </OrderSummary>
            </div>
        </form>
    );
}

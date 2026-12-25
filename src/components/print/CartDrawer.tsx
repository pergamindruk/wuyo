"use client";

// "use client": szuflada koszyka z formularzem zamówienia (stan, walidacja, wysyłka).

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Tag, X, Loader2, CheckCircle, AlertCircle, Phone, MessageCircle } from "lucide-react";
import { trackOrderSubmit } from "@/lib/tracking";
import { COMPANY } from "@/lib/company";
import { NEXT_PRINT_DISCOUNT_PERCENT, SALES_TERMS_PATH } from "@/lib/shop/config";
import { clearCart, type CartItem } from "@/lib/cart-store";
import { PRINT_EXTRAS, nextPrintDiscountGrosze, pricedLine } from "@/data/print-products";
import {
    FULFILLMENT_OPTIONS,
    ORDER_STEPS,
    PAYMENT_NOTE,
    PACZKOMAT_FINDER_URL,
    deliveryPriceGrosze,
    formatGrosze,
    validateDelivery,
    isValidNip,
    isValidPhone,
    type FulfillmentId,
} from "@/lib/print-order";
import { OrderFileUpload, type UploadedFile } from "@/components/print/OrderFileUpload";

export type OrderForm = {
    name: string;
    email: string;
    phone: string;
    fulfillment: FulfillmentId | "";
    paczkomat: string;
    street: string;
    postCode: string;
    city: string;
    invoiceKind: "osoba" | "firma";
    company: string;
    nip: string;
    note: string;
    files: UploadedFile[];
};

export const EMPTY_ORDER_FORM: OrderForm = {
    name: "",
    email: "",
    phone: "",
    fulfillment: "",
    paczkomat: "",
    street: "",
    postCode: "",
    city: "",
    invoiceKind: "osoba",
    company: "",
    nip: "",
    note: "",
    files: [],
};

type FieldKey = "name" | "email" | "phone" | "fulfillment" | "paczkomat" | "street" | "postCode" | "city" | "company" | "nip" | "files";
type Errors = Partial<Record<FieldKey, string>>;

// Kolejność = kolejność pól w formularzu, żeby fokus trafił w pierwszy błąd od góry.
const FIELD_ORDER: FieldKey[] = ["files", "name", "email", "phone", "fulfillment", "paczkomat", "street", "postCode", "city", "company", "nip"];
const FIELD_ID: Record<FieldKey, string> = {
    files: "order-files",
    name: "order-name",
    email: "order-email",
    phone: "order-phone",
    fulfillment: "order-fulfillment-odbior",
    paczkomat: "order-paczkomat",
    street: "order-street",
    postCode: "order-postcode",
    city: "order-city",
    company: "order-company",
    nip: "order-nip",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(f: OrderForm, needsFile: boolean): Errors {
    const e: Errors = {};
    if (needsFile && f.files.length === 0) e.files = "Dodaj plik z projektem. Bez niego nie sprawdzę, czy nadaje się do druku.";
    if (!f.name.trim()) e.name = "Podaj imię i nazwisko.";
    if (!EMAIL_RE.test(f.email.trim())) e.email = "Sprawdź adres e-mail, np. jan@firma.pl.";
    if (!isValidPhone(f.phone)) e.phone = "Podaj numer telefonu, np. 600 100 200.";
    if (!f.fulfillment) e.fulfillment = "Wybierz, jak chcesz odebrać zamówienie.";
    else Object.assign(e, validateDelivery(f.fulfillment, f));
    if (f.invoiceKind === "firma") {
        if (!f.company.trim()) e.company = "Podaj nazwę firmy do faktury.";
        if (!isValidNip(f.nip)) e.nip = "NIP powinien mieć 10 cyfr, a ten się nie zgadza.";
    }
    return e;
}

const inputBase =
    "w-full bg-white/5 border rounded-xl px-4 py-3 text-white text-base placeholder-white/30 focus:outline-none transition-colors";
const inputCls = (err?: string) =>
    `${inputBase} ${err ? "border-red-500/60 focus:border-red-500" : "border-white/10 focus:border-[#ffeb52]/50"}`;

function FieldError({ id, msg }: { id: string; msg?: string }) {
    if (!msg) return null;
    return (
        <p id={id} className="text-red-400 text-xs mt-1.5">
            {msg}
        </p>
    );
}

/** „laminat mat, zaokrąglone rogi”, puste bez wyboru. */
function optionsLabel(i: CartItem): string {
    const extras = PRINT_EXTRAS.filter((e) => i.extras?.includes(e.id)).map((e) => e.label.toLowerCase());
    return [...(i.finish ? [`laminat ${i.finish}`] : []), ...extras].join(", ");
}

interface CartDrawerProps {
    /** Czy szuflada jest w stanie „otwarta" — steruje animacją CSS. */
    widoczna: boolean;
    items: CartItem[];
    form: OrderForm;
    onFormChange: (f: OrderForm) => void;
    onRemove: (id: string) => void;
    onClose: () => void;
}

/** total w groszach (z dostawą). */
type Done = { orderNo: string | null; items: CartItem[]; total: number; hasCustom: boolean; fulfillment: string };

export function CartDrawer({ items, form, onFormChange, onRemove, onClose, widoczna }: CartDrawerProps) {
    const [honeypot, setHoneypot] = useState(""); // pułapka na boty, niewidoczna dla ludzi
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [errors, setErrors] = useState<Errors>({});
    const [submitted, setSubmitted] = useState(false);
    const [serverError, setServerError] = useState("");
    const [done, setDone] = useState<Done | null>(null);
    const closeRef = useRef<HTMLButtonElement>(null);

    const needsFile = items.some((i) => !i.withDesign);

    const set = <K extends keyof OrderForm>(k: K, v: OrderForm[K]) => {
        const next = { ...form, [k]: v };
        onFormChange(next);
        // Po pierwszej próbie wysyłki błędy gasną na bieżąco, w miarę poprawiania.
        if (submitted) setErrors(validate(next, needsFile));
    };

    // Podgląd w groszach. Druk i projekt to pełne złote, dostawa z groszami. Wiążącą kwotę liczy serwer.
    const itemsTotal = items.reduce((s, i) => s + i.priceNum, 0) * 100;
    const design = items.reduce((s, i) => s + (i.priceNum > 0 ? i.designFee : 0), 0) * 100;
    const products = itemsTotal - design;
    const discount = nextPrintDiscountGrosze(items.map((i) => pricedLine(i) ?? { priceNum: i.priceNum, designNum: i.designFee }));
    const delivery = form.fulfillment ? deliveryPriceGrosze(form.fulfillment) ?? 0 : null;
    const total = itemsTotal - discount + (delivery ?? 0);
    const hasCustom = items.some((i) => i.priceNum === 0);

    // Fokus na zamknięciu po otwarciu, Esc zamyka. Atrybut overlayOpen chowa pasek kontaktu i czat.
    useEffect(() => {
        closeRef.current?.focus();
        const root = document.documentElement;
        root.dataset.overlayOpen = "koszyk";
        function onKey(e: KeyboardEvent) {
            if (e.key === "Escape") onClose();
        }
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("keydown", onKey);
            delete root.dataset.overlayOpen;
        };
    }, [onClose]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (honeypot) return; // cicho odrzucamy bota
        if (items.length === 0 || uploading) return;
        setSubmitted(true);
        const errs = validate(form, needsFile);
        setErrors(errs);
        const first = FIELD_ORDER.find((k) => errs[k]);
        if (first) {
            document.getElementById(FIELD_ID[first])?.focus();
            return;
        }
        setLoading(true);
        setServerError("");
        try {
            const res = await fetch("/api/order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items: items.map(({ productId, productName, qty, withDesign, finish, extras }) => ({ productId, productName, qty, withDesign, finish, extras })),
                    name: form.name.trim(),
                    email: form.email.trim(),
                    phone: form.phone.trim(),
                    fulfillment: form.fulfillment,
                    delivery:
                        form.fulfillment === "paczkomat"
                            ? { paczkomat: form.paczkomat.trim() }
                            : form.fulfillment === "kurier"
                              ? { street: form.street.trim(), postCode: form.postCode.trim(), city: form.city.trim() }
                              : undefined,
                    invoice:
                        form.invoiceKind === "firma"
                            ? { kind: "firma", company: form.company.trim(), nip: form.nip.trim() }
                            : { kind: "osoba" },
                    files: form.files,
                    note: form.note.trim(),
                    hp: honeypot,
                }),
            });
            const info = (await res.json().catch(() => null)) as { error?: string; orderNo?: string | null } | null;
            if (!res.ok) {
                setServerError(
                    typeof info?.error === "string" && res.status < 500
                        ? info.error
                        : "Coś poszło nie tak. Spróbuj jeszcze raz albo napisz na WhatsApp."
                );
                return;
            }
            trackOrderSubmit(items.length);
            setDone({
                orderNo: info?.orderNo ?? null,
                items,
                total,
                hasCustom,
                fulfillment: FULFILLMENT_OPTIONS.find((o) => o.id === form.fulfillment)?.label ?? "",
            });
            clearCart();
            onFormChange(EMPTY_ORDER_FORM);
        } catch {
            setServerError("Brak połączenia. Sprawdź internet i spróbuj jeszcze raz.");
        } finally {
            setLoading(false);
        }
    }

    const err = (k: FieldKey) => errors[k];
    const desc = (k: FieldKey, extra?: string) => [extra, err(k) ? `${FIELD_ID[k]}-error` : ""].filter(Boolean).join(" ") || undefined;

    return (
        <>
            <div
                data-widoczny={widoczna ? "tak" : undefined}
                className="kurtyna-koszyka fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                onClick={onClose}
                aria-hidden="true"
            />

            <aside
                data-widoczny={widoczna ? "tak" : undefined}
                className="szuflada-koszyka fixed top-0 right-0 h-full w-full sm:w-[440px] bg-[#111109] border-l border-white/10 z-50 flex flex-col overflow-hidden"
                role="dialog"
                aria-modal="true"
                aria-labelledby="cart-title"
            >
                <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 shrink-0">
                    <h2 id="cart-title" className="text-white font-bold text-lg">
                        {done ? "Zamówienie wysłane" : "Twoje zamówienie"}
                    </h2>
                    <button
                        ref={closeRef}
                        onClick={onClose}
                        className="w-11 h-11 flex items-center justify-center text-white/60 hover:text-white transition-colors rounded-lg hover:bg-white/5"
                        aria-label="Zamknij koszyk"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
                    {done ? (
                        <div className="flex flex-col gap-4" role="status">
                            <div className="flex flex-col items-center gap-2 text-center">
                                <CheckCircle size={40} className="text-green-400" aria-hidden="true" />
                                <p className="text-white font-bold text-base">Dziękuję, mam Twoje zamówienie.</p>
                                {done.orderNo && (
                                    <p className="text-white/70 text-sm">
                                        Numer: <strong className="text-[#ffeb52]">{done.orderNo}</strong>
                                    </p>
                                )}
                                <p className="text-white/60 text-sm">Potwierdzenie poszło na Twój e-mail. {PAYMENT_NOTE}</p>
                            </div>
                            <ul className="bg-white/5 rounded-xl px-4 py-3 space-y-1 text-sm">
                                {done.items.map((i) => (
                                    <li key={i.id} className="flex justify-between gap-3 text-white/70">
                                        <span>
                                            {i.productName}, {i.qty}{optionsLabel(i) && `, ${optionsLabel(i)}`}
                                        </span>
                                        <span className="whitespace-nowrap">{i.priceNum === 0 ? "wycena" : i.price}</span>
                                    </li>
                                ))}
                                <li className="flex justify-between gap-3 text-[#ffeb52] font-bold pt-1 border-t border-white/10">
                                    <span>Razem</span>
                                    <span>{done.total > 0 ? `${formatGrosze(done.total)}${done.hasCustom ? " + wycena" : ""}` : "do wyceny"}</span>
                                </li>
                                {done.fulfillment && <li className="text-white/50 text-xs pt-1">{done.fulfillment}</li>}
                            </ul>
                            <div>
                                <p className="text-white/60 text-xs uppercase tracking-widest font-semibold mb-2">Co dalej</p>
                                <ol className="space-y-1 text-sm text-white/70 list-decimal list-inside">
                                    {ORDER_STEPS.map((s) => (
                                        <li key={s}>{s}</li>
                                    ))}
                                </ol>
                                <p className="text-white/50 text-xs mt-2">Potwierdzenie z terminem wysyłam zwykle w ciągu 24 godzin w dni robocze.</p>
                            </div>
                            <div className="flex gap-2">
                                <a href="tel:+48725182053" className="flex-1 min-h-[44px] flex items-center justify-center gap-2 rounded-full bg-white/5 text-white text-sm font-bold">
                                    <Phone size={16} aria-hidden="true" /> Zadzwoń
                                </a>
                                <a
                                    href="https://wa.me/48725182053"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 min-h-[44px] flex items-center justify-center gap-2 rounded-full bg-white/5 text-white text-sm font-bold"
                                >
                                    <MessageCircle size={16} aria-hidden="true" /> WhatsApp
                                </a>
                            </div>
                        </div>
                    ) : items.length === 0 ? (
                        <p className="text-white/60 text-sm text-center mt-8">Koszyk jest pusty</p>
                    ) : (
                        <>
                            <ul className="space-y-3">
                                {items.map((item) => (
                                    <li key={item.id} className="flex items-center justify-between gap-3 bg-white/5 rounded-xl pl-4 pr-1 py-2">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-white font-semibold text-sm truncate">{item.productName}</p>
                                            <p className="text-white/50 text-xs mt-0.5">
                                                {item.qty}{optionsLabel(item) && ` · ${optionsLabel(item)}`} · {item.withDesign ? "z projektem" : "własny projekt"}
                                            </p>
                                        </div>
                                        <span className={`font-bold text-sm whitespace-nowrap ${item.priceNum === 0 ? "text-white/50 text-xs" : "text-[#ffeb52]"}`}>
                                            {item.priceNum === 0 ? "wycena ind." : item.price}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => onRemove(item.id)}
                                            className="w-11 h-11 flex items-center justify-center rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-colors"
                                            aria-label={`Usuń ${item.productName}`}
                                        >
                                            <X size={16} />
                                        </button>
                                    </li>
                                ))}
                            </ul>

                            {/* Rozbicie sumy. Podgląd: wiążącą kwotę liczy serwer i potwierdzam ją po sprawdzeniu pliku. */}
                            <dl className="bg-white/5 rounded-xl px-4 py-3 text-sm space-y-1">
                                <div className="flex justify-between text-white/60">
                                    <dt>Druk</dt>
                                    <dd>{products > 0 ? formatGrosze(products) : "do wyceny"}</dd>
                                </div>
                                <div className="flex justify-between text-white/60">
                                    <dt>Projekt</dt>
                                    <dd>{formatGrosze(design)}</dd>
                                </div>
                                {discount > 0 && (
                                    <div className="flex justify-between text-[#ffeb52]">
                                        <dt className="flex items-center gap-1.5"><Tag size={14} aria-hidden="true" /> Rabat {NEXT_PRINT_DISCOUNT_PERCENT}% na kolejny druk</dt>
                                        <dd>-{formatGrosze(discount)}</dd>
                                    </div>
                                )}
                                <div className="flex justify-between text-white/60">
                                    <dt>Dostawa</dt>
                                    <dd>{delivery === null ? "wybierz odbiór" : formatGrosze(delivery)}</dd>
                                </div>
                                <div className="flex justify-between text-[#ffeb52] font-bold pt-1 border-t border-white/10">
                                    <dt>Razem</dt>
                                    <dd>
                                        {itemsTotal > 0 ? formatGrosze(total) : "do wyceny"}
                                        {hasCustom && itemsTotal > 0 && <span className="block text-white/60 text-xs font-normal text-right">+ wycena ind.</span>}
                                    </dd>
                                </div>
                            </dl>

                            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 mt-1">
                                <input
                                    type="text"
                                    name="company_hp"
                                    value={honeypot}
                                    onChange={(e) => setHoneypot(e.target.value)}
                                    tabIndex={-1}
                                    autoComplete="off"
                                    aria-hidden="true"
                                    style={{ position: "absolute", left: "-9999px", opacity: 0, height: 0 }}
                                />

                                <OrderFileUpload
                                    files={form.files}
                                    onChange={(files) => set("files", files)}
                                    onBusyChange={setUploading}
                                    required={needsFile}
                                    error={err("files")}
                                />

                                <p className="text-white/60 text-xs uppercase tracking-widest font-semibold mt-2">Dane kontaktowe</p>

                                <div>
                                    <label className="text-white/60 text-xs mb-1.5 block" htmlFor="order-name">
                                        Imię i nazwisko <span className="text-[#ffeb52]">*</span>
                                    </label>
                                    <input
                                        id="order-name"
                                        type="text"
                                        autoComplete="name"
                                        value={form.name}
                                        onChange={(e) => set("name", e.target.value)}
                                        placeholder="Jan Kowalski"
                                        aria-invalid={err("name") ? true : undefined}
                                        aria-describedby={desc("name")}
                                        className={inputCls(err("name"))}
                                    />
                                    <FieldError id="order-name-error" msg={err("name")} />
                                </div>

                                <div>
                                    <label className="text-white/60 text-xs mb-1.5 block" htmlFor="order-email">
                                        E-mail <span className="text-[#ffeb52]">*</span>
                                    </label>
                                    <input
                                        id="order-email"
                                        type="email"
                                        autoComplete="email"
                                        inputMode="email"
                                        value={form.email}
                                        onChange={(e) => set("email", e.target.value)}
                                        placeholder="jan@firma.pl"
                                        aria-invalid={err("email") ? true : undefined}
                                        aria-describedby={desc("email")}
                                        className={inputCls(err("email"))}
                                    />
                                    <FieldError id="order-email-error" msg={err("email")} />
                                </div>

                                <div>
                                    <label className="text-white/60 text-xs mb-1.5 block" htmlFor="order-phone">
                                        Telefon <span className="text-[#ffeb52]">*</span>
                                    </label>
                                    <input
                                        id="order-phone"
                                        type="tel"
                                        autoComplete="tel"
                                        inputMode="tel"
                                        value={form.phone}
                                        onChange={(e) => set("phone", e.target.value)}
                                        placeholder="600 100 200"
                                        aria-invalid={err("phone") ? true : undefined}
                                        aria-describedby={desc("phone", "order-phone-hint")}
                                        className={inputCls(err("phone"))}
                                    />
                                    <p id="order-phone-hint" className="text-white/50 text-xs mt-1.5">
                                        Zadzwonię, jeśli w pliku coś będzie do poprawy.
                                    </p>
                                    <FieldError id="order-phone-error" msg={err("phone")} />
                                </div>

                                <fieldset aria-describedby={err("fulfillment") ? "order-fulfillment-odbior-error" : undefined}>
                                    <legend className="text-white/60 text-xs mb-1.5">
                                        Odbiór <span className="text-[#ffeb52]">*</span>
                                    </legend>
                                    <div className="flex flex-col gap-2">
                                        {FULFILLMENT_OPTIONS.map((o) => (
                                            <label
                                                key={o.id}
                                                className={`flex items-start gap-3 min-h-[44px] rounded-xl border px-4 py-3 cursor-pointer transition-colors ${
                                                    form.fulfillment === o.id
                                                        ? "border-[#ffeb52] bg-[#ffeb52]/10"
                                                        : err("fulfillment")
                                                          ? "border-red-500/60"
                                                          : "border-white/10 hover:border-white/30"
                                                }`}
                                            >
                                                <input
                                                    id={`order-fulfillment-${o.id}`}
                                                    type="radio"
                                                    name="fulfillment"
                                                    value={o.id}
                                                    checked={form.fulfillment === o.id}
                                                    onChange={() => set("fulfillment", o.id)}
                                                    aria-invalid={err("fulfillment") ? true : undefined}
                                                    className="mt-1 accent-[#ffeb52]"
                                                />
                                                <span className="flex-1">
                                                    <span className="flex justify-between gap-3 text-white text-sm font-semibold">
                                                        <span>{o.label}</span>
                                                        <span className="whitespace-nowrap">{formatGrosze(o.priceGrosze)}</span>
                                                    </span>
                                                    <span className="block text-white/50 text-xs">{o.hint}</span>
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                    <FieldError id="order-fulfillment-odbior-error" msg={err("fulfillment")} />
                                </fieldset>

                                {form.fulfillment === "paczkomat" && (
                                    <div>
                                        <label className="text-white/60 text-xs mb-1.5 block" htmlFor="order-paczkomat">
                                            Kod paczkomatu <span className="text-[#ffeb52]">*</span>
                                        </label>
                                        <input
                                            id="order-paczkomat"
                                            type="text"
                                            autoCapitalize="characters"
                                            value={form.paczkomat}
                                            onChange={(e) => set("paczkomat", e.target.value.toUpperCase())}
                                            placeholder="RZE01M"
                                            aria-invalid={err("paczkomat") ? true : undefined}
                                            aria-describedby={desc("paczkomat", "order-paczkomat-hint")}
                                            className={inputCls(err("paczkomat"))}
                                        />
                                        <p id="order-paczkomat-hint" className="text-white/50 text-xs mt-1.5">
                                            Nie znasz kodu?{" "}
                                            <a href={PACZKOMAT_FINDER_URL} target="_blank" rel="noopener noreferrer" className="underline text-white/70">
                                                Znajdź paczkomat na mapie InPost
                                            </a>
                                        </p>
                                        <FieldError id="order-paczkomat-error" msg={err("paczkomat")} />
                                    </div>
                                )}

                                {form.fulfillment === "kurier" && (
                                    <>
                                        <div>
                                            <label className="text-white/60 text-xs mb-1.5 block" htmlFor="order-street">
                                                Ulica i numer <span className="text-[#ffeb52]">*</span>
                                            </label>
                                            <input
                                                id="order-street"
                                                type="text"
                                                autoComplete="street-address"
                                                value={form.street}
                                                onChange={(e) => set("street", e.target.value)}
                                                placeholder="ul. Grunwaldzka 10/5"
                                                aria-invalid={err("street") ? true : undefined}
                                                aria-describedby={desc("street")}
                                                className={inputCls(err("street"))}
                                            />
                                            <FieldError id="order-street-error" msg={err("street")} />
                                        </div>
                                        <div className="flex gap-3">
                                            <div className="w-32 shrink-0">
                                                <label className="text-white/60 text-xs mb-1.5 block" htmlFor="order-postcode">
                                                    Kod <span className="text-[#ffeb52]">*</span>
                                                </label>
                                                <input
                                                    id="order-postcode"
                                                    type="text"
                                                    inputMode="numeric"
                                                    autoComplete="postal-code"
                                                    value={form.postCode}
                                                    onChange={(e) => set("postCode", e.target.value)}
                                                    placeholder="35-001"
                                                    aria-invalid={err("postCode") ? true : undefined}
                                                    aria-describedby={desc("postCode")}
                                                    className={inputCls(err("postCode"))}
                                                />
                                                <FieldError id="order-postcode-error" msg={err("postCode")} />
                                            </div>
                                            <div className="flex-1">
                                                <label className="text-white/60 text-xs mb-1.5 block" htmlFor="order-city">
                                                    Miejscowość <span className="text-[#ffeb52]">*</span>
                                                </label>
                                                <input
                                                    id="order-city"
                                                    type="text"
                                                    autoComplete="address-level2"
                                                    value={form.city}
                                                    onChange={(e) => set("city", e.target.value)}
                                                    placeholder="Rzeszów"
                                                    aria-invalid={err("city") ? true : undefined}
                                                    aria-describedby={desc("city")}
                                                    className={inputCls(err("city"))}
                                                />
                                                <FieldError id="order-city-error" msg={err("city")} />
                                            </div>
                                        </div>
                                    </>
                                )}

                                <fieldset>
                                    <legend className="text-white/60 text-xs mb-1.5">Potwierdzenie sprzedaży lub faktura</legend>
                                    <div className="flex gap-2">
                                        {(["osoba", "firma"] as const).map((k) => (
                                            <label
                                                key={k}
                                                className={`flex-1 min-h-[44px] flex items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold cursor-pointer transition-colors ${
                                                    form.invoiceKind === k ? "border-[#ffeb52] bg-[#ffeb52]/10 text-[#ffeb52]" : "border-white/10 text-white/60 hover:border-white/30"
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="invoiceKind"
                                                    value={k}
                                                    checked={form.invoiceKind === k}
                                                    onChange={() => set("invoiceKind", k)}
                                                    className="sr-only"
                                                />
                                                {k === "osoba" ? "Osoba prywatna" : "Firma"}
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>

                                {form.invoiceKind === "firma" && (
                                    <>
                                        <div>
                                            <label className="text-white/60 text-xs mb-1.5 block" htmlFor="order-company">
                                                Nazwa firmy <span className="text-[#ffeb52]">*</span>
                                            </label>
                                            <input
                                                id="order-company"
                                                type="text"
                                                autoComplete="organization"
                                                value={form.company}
                                                onChange={(e) => set("company", e.target.value)}
                                                aria-invalid={err("company") ? true : undefined}
                                                aria-describedby={desc("company")}
                                                className={inputCls(err("company"))}
                                            />
                                            <FieldError id="order-company-error" msg={err("company")} />
                                        </div>
                                        <div>
                                            <label className="text-white/60 text-xs mb-1.5 block" htmlFor="order-nip">
                                                NIP <span className="text-[#ffeb52]">*</span>
                                            </label>
                                            <input
                                                id="order-nip"
                                                type="text"
                                                inputMode="numeric"
                                                value={form.nip}
                                                onChange={(e) => set("nip", e.target.value)}
                                                placeholder="1234567890"
                                                aria-invalid={err("nip") ? true : undefined}
                                                aria-describedby={desc("nip")}
                                                className={inputCls(err("nip"))}
                                            />
                                            <FieldError id="order-nip-error" msg={err("nip")} />
                                        </div>
                                    </>
                                )}

                                <div>
                                    <label className="text-white/60 text-xs mb-1.5 block" htmlFor="order-note">
                                        Uwagi <span className="text-white/50">(opcjonalnie)</span>
                                    </label>
                                    <textarea
                                        id="order-note"
                                        value={form.note}
                                        onChange={(e) => set("note", e.target.value)}
                                        placeholder="Na kiedy potrzebujesz, papier, inne wymagania"
                                        rows={3}
                                        className={`${inputCls()} resize-none`}
                                    />
                                </div>

                                {serverError && (
                                    <div role="alert" className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                                        <AlertCircle size={16} className="shrink-0" aria-hidden="true" />
                                        <span>{serverError}</span>
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={loading || uploading}
                                    className="w-full bg-[#ffeb52] text-[#1c1b17] font-bold py-4 rounded-full hover:bg-[#ffe000] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-1"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                                            Wysyłam...
                                        </>
                                    ) : uploading ? (
                                        "Czekam na plik..."
                                    ) : (
                                        "Wyślij zamówienie"
                                    )}
                                </button>

                                <ol className="text-white/50 text-xs space-y-0.5 list-decimal list-inside">
                                    {ORDER_STEPS.map((s) => (
                                        <li key={s}>{s}</li>
                                    ))}
                                </ol>
                                <p className="text-white/50 text-xs -mt-2">{PAYMENT_NOTE}</p>
                                <div className="text-white/60 text-xs space-y-2 border-t border-white/10 pt-4">
                                    <p>
                                        Administratorem danych jest {COMPANY.name} (NIP {COMPANY.nip}). Używam ich do wyceny i realizacji zamówienia.{" "}
                                        <Link href="/polityka-prywatnosci" className="underline hover:text-white">Polityka prywatności</Link>
                                    </p>
                                    <p>
                                        Druk powstaje na indywidualne zamówienie, więc nie ma przy nim 14 dni na odstąpienie od umowy (art. 38 ustawy o prawach konsumenta). Gdy coś jest źle wydrukowane, zgłoś reklamację na kontakt@wuyo.pl. Zasady, także dla projektu graficznego, są w{" "}
                                        <Link href={SALES_TERMS_PATH} className="underline hover:text-white">regulaminie</Link>.
                                    </p>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            </aside>
        </>
    );
}

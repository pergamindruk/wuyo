"use client";

// "use client": kalkulator liczy na żywo i przepisuje wynik do formularza zapytania.

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { CheckTile, OptionGroup, QuantityStepper, RadioTile, TextField } from "@/components/shop/fields";
import { btnGhost, btnPrimary, card, h2, input as inputClass, textLink } from "@/components/shop/styles";
import { getProduct } from "@/data/shop/products";
import { formatGrosze } from "@/lib/print-order";
import { NAME_PRINT_GROSZE, productPath } from "@/lib/shop/config";
import { tierFor } from "@/lib/shop/pricing";
import { trackFormSubmit } from "@/lib/tracking";

const CHOICES = [
    { id: "koszulka", label: "Koszulka" },
    { id: "bluza", label: "Bluza" },
    { id: "a5", label: "Własna odzież, mały wzór" },
    { id: "przod", label: "Własna odzież, cały przód" },
];

function unitPrice(id: string, pieces: number): number {
    const p = getProduct(id);
    if (p?.kind === "apparel") return tierFor(p.tiers, pieces).current.unit;
    const own = getProduct("wlasna-odziez");
    return own?.kind === "own-garment" ? (own.areas.find((a) => a.id === id)?.unit ?? 0) : 0;
}

export function TeamQuote() {
    const [product, setProduct] = useState("koszulka");
    const [pieces, setPieces] = useState(20);
    const [names, setNames] = useState(false);
    const [form, setForm] = useState({ name: "", email: "", message: "" });
    const [errors, setErrors] = useState<Partial<Record<"name" | "email" | "message", string>>>({});
    const [state, setState] = useState<"idle" | "busy" | "sent" | "failed">("idle");
    const hp = useRef<HTMLInputElement>(null);

    const unit = unitPrice(product, pieces) + (names ? NAME_PRINT_GROSZE : 0);
    const total = unit * pieces;
    const single = unitPrice(product, 1) + (names ? NAME_PRINT_GROSZE : 0);
    const saved = (single - unit) * pieces;
    const label = CHOICES.find((x) => x.id === product)?.label ?? product;
    const slug = getProduct(product)?.slug ?? getProduct("wlasna-odziez")?.slug ?? "";

    function copyToForm() {
        const text = `${label}, ${pieces} szt.${names ? ", z imionami albo numerami" : ""}. Wyliczenie ze strony: ${formatGrosze(total)}.\nRozmiary: \nKiedy potrzebne: `;
        setForm((f) => ({ ...f, message: text }));
        document.getElementById("zapytanie")?.scrollIntoView({ behavior: "smooth" });
        document.getElementById("zapytanie-tresc")?.focus({ preventScroll: true });
    }

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        const found: typeof errors = {};
        if (!form.name.trim()) found.name = "Podaj imię albo nazwę firmy.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) found.email = "Podaj adres e-mail, na niego odpiszę.";
        if (form.message.trim().length < 5) found.message = "Napisz, czego potrzebujesz.";
        setErrors(found);
        const first = Object.keys(found)[0];
        if (first) return document.getElementById({ name: "zapytanie-imie", email: "zapytanie-email", message: "zapytanie-tresc" }[first] ?? "")?.focus();
        setState("busy");
        try {
            const res = await fetch("/api/brief", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ path: "quick", name: form.name.trim(), email: form.email.trim(), quickMessage: `[Sklep, dla ekipy] ${form.message.trim()}`, hp: hp.current?.value ?? "" }),
            });
            if (!res.ok) throw new Error(String(res.status));
            trackFormSubmit("quick");
            setState("sent");
        } catch {
            setState("failed");
        }
    }

    return (
        <>
            <section aria-labelledby="kalkulator" className={`${card} mt-14 grid gap-8 p-6 sm:p-9 lg:grid-cols-[1.2fr_1fr]`}>
                <div className="space-y-6">
                    <h2 id="kalkulator" className={h2}>Policz sam</h2>
                    <OptionGroup legend="Co zamawiasz">
                        <div className="grid gap-2 sm:grid-cols-2">
                            {CHOICES.map((x) => (
                                <RadioTile key={x.id} name="kalkulator-produkt" value={x.id} checked={product === x.id} onChange={setProduct} className="font-bold">{x.label}</RadioTile>
                            ))}
                        </div>
                    </OptionGroup>
                    <div>
                        <div className="flex items-center justify-between gap-4">
                            <label htmlFor="kalkulator-sztuki">Liczba sztuk</label>
                            <QuantityStepper value={pieces} max={300} label="Liczba sztuk" onChange={setPieces} />
                        </div>
                        <input id="kalkulator-sztuki" type="range" min={1} max={100} value={Math.min(100, pieces)} onChange={(e) => setPieces(Number(e.target.value))} className="mt-3 h-6 w-full accent-[#ffeb52]" />
                    </div>
                    <CheckTile checked={names} onChange={setNames} title="Imię, ksywka albo numer na każdej sztuce" price={`+${formatGrosze(NAME_PRINT_GROSZE)}/szt.`} />
                </div>
                <div className="flex flex-col justify-between gap-6 rounded-[22px] bg-shop-raised p-6">
                    <div aria-live="polite">
                        <p>{formatGrosze(unit)} × {pieces} szt.</p>
                        <p className="mt-1 text-[42px] font-bold leading-tight text-gold">{formatGrosze(total)}</p>
                        <p className="mt-1 text-sm">{saved > 0 ? `To o ${formatGrosze(saved)} mniej niż w cenie za pojedynczą sztukę.` : "Cena koszulki i bluzy spada od 5 i od 20 sztuk."}</p>
                        <p className="mt-3 text-sm text-shop-mute">Nadruk w jednym miejscu, w pełnym kolorze. Haft wyceniam po obejrzeniu logo.</p>
                    </div>
                    <div className="grid gap-3">
                        <button type="button" onClick={copyToForm} className={btnPrimary}>Wpisz to do zapytania <ArrowRight size={18} aria-hidden="true" /></button>
                        <Link href={productPath(slug)} className={btnGhost}>Zamów od razu</Link>
                    </div>
                </div>
            </section>

            <section id="zapytanie" aria-labelledby="zapytanie-naglowek" className={`${card} mt-8 scroll-mt-44 p-6 sm:p-9`}>
                <h2 id="zapytanie-naglowek" className={h2}>Zapytaj o większe zamówienie</h2>
                {state === "sent" ? (
                    <p role="status" className="mt-5 flex items-center gap-3 text-lg text-white">
                        <Check size={24} className="shrink-0 text-gold" aria-hidden="true" /> Dziękuję, wiadomość dotarła. Odpiszę na {form.email}.
                    </p>
                ) : (
                    <form onSubmit={submit} noValidate className="mt-5 grid gap-5 sm:grid-cols-2">
                        <TextField id="zapytanie-imie" label="Imię albo nazwa firmy" autoComplete="name" value={form.name} error={errors.name} onValue={(name) => setForm({ ...form, name })} />
                        <TextField id="zapytanie-email" label="E-mail" type="email" autoComplete="email" value={form.email} error={errors.email} onValue={(email) => setForm({ ...form, email })} />
                        <div className="sm:col-span-2">
                            <label htmlFor="zapytanie-tresc" className="mb-1.5 block text-sm font-bold text-white">Czego potrzebujesz?</label>
                            <textarea
                                id="zapytanie-tresc"
                                rows={5}
                                maxLength={1500}
                                value={form.message}
                                onChange={(e) => setForm({ ...form, message: e.target.value })}
                                placeholder="Na przykład 12 koszulek z logo dla ekipy, rozmiary M do XXL"
                                aria-invalid={errors.message ? true : undefined}
                                aria-describedby={errors.message ? "zapytanie-tresc-error" : undefined}
                                className={`${inputClass} py-3 ${errors.message ? "border-red-400" : "border-shop-line"}`}
                            />
                            {errors.message && <p id="zapytanie-tresc-error" role="alert" className="mt-1.5 text-sm font-bold text-red-300">{errors.message}</p>}
                        </div>
                        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                            <label>Nie wypełniaj<input ref={hp} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
                        </div>
                        <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                            <p className="max-w-md text-sm text-shop-mute">
                                Danych używam tylko do odpowiedzi. Więcej w <Link href="/polityka-prywatnosci" className={textLink}>polityce prywatności</Link>.
                            </p>
                            <button type="submit" disabled={state === "busy"} className={btnPrimary}>
                                {state === "busy" && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
                                {state === "busy" ? "Wysyłam…" : "Wyślij zapytanie"}
                            </button>
                        </div>
                        {state === "failed" && <p role="alert" className="text-sm font-bold text-red-300 sm:col-span-2">Nie udało się wysłać. Spróbuj jeszcze raz albo napisz na kontakt@wuyo.pl.</p>}
                    </form>
                )}
            </section>
        </>
    );
}

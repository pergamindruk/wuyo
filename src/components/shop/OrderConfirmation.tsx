"use client";

// "use client": ostatnie zamówienie jest w przeglądarce, a status płatności dopytujemy po powrocie z bramki.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Clock, CreditCard, FileCheck2, Mail, PackageCheck, Printer, Shirt, X, type LucideIcon } from "lucide-react";
import { btnGhost, btnPrimary, card, h1 } from "@/components/shop/styles";
import { COMPANY } from "@/lib/company";
import { formatGrosze } from "@/lib/print-order";
import { useHydrated, useLastOrder } from "@/lib/shop/cart";
import { SHOP_HOME } from "@/lib/shop/config";
import { orderPath } from "@/lib/shop/order-model";
import { whatsappLink } from "@/lib/whatsapp";

type Phase = "paid" | "waiting" | "failed" | "link";

const FAILED = ["REJECTED", "ERROR", "EXPIRED", "ABANDONED"];
const POLL_MS = 4000;
const POLL_MAX = 15;

function phaseOf(status: string | null): Phase {
    if (status === "CONFIRMED") return "paid";
    if (status && FAILED.includes(status)) return "failed";
    return "waiting";
}

const HEAD: Record<Phase, { title: string; text: string }> = {
    paid: { title: "Dziękuję, zamówienie jest opłacone", text: "Potwierdzenie jest już w Twojej skrzynce. Teraz sprawdzam plik i wysyłam podgląd razem z terminem." },
    waiting: { title: "Zamówienie przyjęte, czekam na płatność", text: "Bank zwykle potwierdza wpłatę w minutę. Możesz zamknąć tę stronę, potwierdzenie przyjdzie mailem." },
    failed: { title: "Płatność nie przeszła", text: "Zamówienie jest zapisane i nic nie przepadło. Możesz zapłacić jeszcze raz albo napisać, wtedy wyślę link." },
    link: { title: "Dziękuję, mam Twoje zamówienie", text: "Nic jeszcze nie płacisz. Sprawdzę plik, potwierdzę termin i wyślę na e-mail link do płatności." },
};

const STEPS: { icon: LucideIcon; label: string }[] = [
    { icon: CreditCard, label: "Płatność" },
    { icon: FileCheck2, label: "Sprawdzenie pliku" },
    { icon: Shirt, label: "Druk" },
    { icon: PackageCheck, label: "Wysyłka albo odbiór" },
];

export function OrderConfirmation() {
    const params = useSearchParams();
    const order = useLastOrder();
    const ready = useHydrated();
    const nr = params.get("nr") ?? order?.orderNo ?? null;
    const paymentId = params.get("paymentId");
    const demo = params.get("podglad") === "1";
    const [status, setStatus] = useState<string | null>(params.get("paymentStatus"));
    const [retry, setRetry] = useState<"idle" | "busy" | string>("idle");

    // Adres powrotu niesie status z chwili przekierowania, więc pytamy bramkę, aż będzie ostateczny.
    useEffect(() => {
        if (!paymentId) return;
        let left = POLL_MAX;
        let timer: ReturnType<typeof setTimeout> | undefined;
        let stopped = false;
        const ask = async () => {
            try {
                const res = await fetch(`/api/shop/status?paymentId=${encodeURIComponent(paymentId)}`);
                const j = (await res.json()) as { status?: string | null };
                if (stopped) return;
                if (j.status) setStatus(j.status);
                // ERROR bywa chwilowy, więc pytamy dalej.
                if (j.status === "CONFIRMED" || (j.status && j.status !== "ERROR" && FAILED.includes(j.status))) return;
            } catch {
                // Chwilowy brak sieci: spróbujemy przy następnym pytaniu.
            }
            if (!stopped && --left > 0) timer = setTimeout(ask, POLL_MS);
        };
        void ask();
        return () => {
            stopped = true;
            clearTimeout(timer);
        };
    }, [paymentId]);

    if (!ready) return <p className="py-24 text-center text-shop-mute" role="status">Wczytuję zamówienie…</p>;
    if (!nr) {
        return (
            <div className="mx-auto max-w-md py-16 text-center">
                <h1 className={h1}>Nie widzę tu zamówienia</h1>
                <p className="mt-3">Szczegóły złożonego zamówienia są w mailu z potwierdzeniem.</p>
                <Link href={SHOP_HOME} className={`${btnPrimary} mt-6`}>Wróć do sklepu</Link>
            </div>
        );
    }

    const mine = order && order.orderNo === nr ? order : null;
    const phase: Phase = demo ? "paid" : mine?.payment === "link" && !paymentId ? "link" : phaseOf(status);
    const Icon = phase === "failed" ? X : phase === "waiting" ? Clock : Check;

    async function payAgain() {
        if (!mine?.token) return;
        setRetry("busy");
        try {
            const res = await fetch("/api/shop/pay", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderNo: mine.orderNo, token: mine.token }) });
            const j = (await res.json()) as { redirectUrl?: string; error?: string };
            if (res.ok && j.redirectUrl) return window.location.assign(j.redirectUrl);
            setRetry(j.error ?? "Nie udało się otworzyć płatności. Napisz, wyślę link.");
        } catch {
            setRetry("Brak połączenia. Spróbuj jeszcze raz.");
        }
    }

    return (
        <div className="shop-print mx-auto max-w-3xl pt-10">
            <div className="text-center" role="status">
                <span className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${phase === "failed" ? "bg-red-400 text-navy-dark" : "bg-gold text-navy-dark"}`}>
                    <Icon size={38} strokeWidth={3} aria-hidden="true" />
                </span>
                <h1 className={`${h1} mt-5`}>{HEAD[phase].title}</h1>
                <p className="mt-3 text-lg">Numer zamówienia: <strong className="text-gold">{nr}</strong></p>
                <p className="mx-auto mt-2 max-w-xl leading-relaxed">{HEAD[phase].text}</p>
            </div>

            {/* Przy PENDING bank jeszcze liczy: drugi przycisk groziłby podwójną wpłatą. */}
            {(phase === "failed" || (phase === "waiting" && status !== "PENDING")) && mine?.token && (
                <div className="mt-6 flex flex-col items-center gap-3 print:hidden">
                    <button type="button" onClick={payAgain} disabled={retry === "busy"} className={phase === "failed" ? btnPrimary : btnGhost}>
                        {retry === "busy" ? "Otwieram płatność…" : "Zapłać jeszcze raz"}
                    </button>
                    {retry !== "idle" && retry !== "busy" && <p role="alert" className="text-sm font-bold text-red-300">{retry}</p>}
                </div>
            )}

            {phase !== "failed" && (
                <ol className={`${card} mt-8 grid gap-4 p-6 sm:grid-cols-4`}>
                    {STEPS.map((s, i) => {
                        const done = phase === "paid" && i === 0;
                        const now = phase === "paid" ? i === 1 : phase === "link" ? i === 1 : i === 0;
                        return (
                            <li key={s.label} aria-current={now ? "step" : undefined} className="flex items-center gap-3 sm:flex-col sm:text-center">
                                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${done ? "border-gold bg-gold text-navy-dark" : now ? "border-gold text-gold" : "border-shop-line text-shop-mute"}`}>
                                    {done ? <Check size={18} aria-hidden="true" /> : <s.icon size={18} aria-hidden="true" />}
                                </span>
                                <span className="text-sm leading-snug">
                                    <strong className={done || now ? "text-white" : "font-normal text-shop-mute"}>{s.label}</strong>
                                    {(done || now) && <span className="block text-gold">{done ? "gotowe" : "teraz"}</span>}
                                </span>
                            </li>
                        );
                    })}
                </ol>
            )}

            {mine?.needsFile && phase !== "failed" && (
                <section className="mt-6 flex items-start gap-4 rounded-[28px] border border-gold/40 bg-[#29260f] p-6 print:hidden">
                    <Mail size={24} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                    <div>
                        <h2 className="font-bold text-white">Doślij wzór albo logo</h2>
                        <p className="mt-1 leading-relaxed">Odpowiedz na mail z potwierdzeniem albo wyślij plik na WhatsApp. Podaj numer <strong className="whitespace-nowrap text-white">{nr}</strong>.</p>
                        <a href={whatsappLink(null, `Dzień dobry, wysyłam plik do zamówienia ${nr}.`)} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} mt-4`}>Wyślij plik na WhatsApp</a>
                    </div>
                </section>
            )}

            {mine && (
                <section className={`${card} mt-6 p-6 sm:p-7`} aria-labelledby="zamowione">
                    <h2 id="zamowione" className="font-heading text-xl font-bold text-white">Zamówione produkty</h2>
                    <ul className="mt-3 divide-y divide-shop-line">
                        {mine.lines.map((l, i) => (
                            <li key={i} className="flex justify-between gap-4 py-3">
                                <span><strong className="text-white">{l.name}{l.quantity > 1 && ` × ${l.quantity}`}</strong><span className="block text-sm text-shop-mute">{l.details.join(", ")}</span></span>
                                <strong className="whitespace-nowrap text-white">{formatGrosze(l.total)}</strong>
                            </li>
                        ))}
                        {mine.discount > 0 && <li className="flex justify-between gap-4 py-3"><span>Kod rabatowy</span><strong className="whitespace-nowrap text-gold">-{formatGrosze(mine.discount)}</strong></li>}
                        <li className="flex justify-between gap-4 py-3"><span>{mine.deliveryLabel}</span><strong className="whitespace-nowrap text-white">{formatGrosze(mine.deliveryPrice)}</strong></li>
                        <li className="flex justify-between gap-4 pt-4 text-lg"><strong className="text-white">Razem</strong><strong className="whitespace-nowrap text-gold">{formatGrosze(mine.total)}</strong></li>
                    </ul>
                    <p className="mt-4 text-sm text-shop-mute">
                        Złożone {new Date(mine.createdAt).toLocaleDateString("pl-PL")}. Sprzedawca: {COMPANY.name}, NIP {COMPANY.nip}, {COMPANY.email}. Ten wydruk to podsumowanie, nie faktura.
                    </p>
                </section>
            )}

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row print:hidden">
                {/* Zwykły odnośnik: adres strony zamówienia jest sekretem, a pełne wczytanie omija statystyki. */}
                {mine?.token && <a href={orderPath(mine.token)} className={phase === "failed" ? btnGhost : btnPrimary}>Śledź zamówienie</a>}
                <Link href={SHOP_HOME} className={mine?.token || phase === "failed" ? btnGhost : btnPrimary}>Wróć do sklepu</Link>
                {mine && <button type="button" onClick={() => window.print()} className={btnGhost}><Printer size={18} aria-hidden="true" /> Drukuj albo zapisz PDF</button>}
            </div>
        </div>
    );
}

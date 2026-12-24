"use client";

// "use client": formularz sprawdza pola i pokazuje potwierdzenie bez przeładowania strony.

import { useRef, useState } from "react";
import { TextField } from "@/components/shop/fields";
import { btnPrimary, card } from "@/components/shop/styles";

const EMPTY = { name: "", email: "", orderNo: "", scope: "" };

export function WithdrawalForm() {
    const [form, setForm] = useState(EMPTY);
    const [state, setState] = useState<"idle" | "busy" | "done">("idle");
    const [error, setError] = useState<string | null>(null);
    const [receivedAt, setReceivedAt] = useState("");
    const hp = useRef<HTMLInputElement>(null);
    const field = (id: keyof typeof EMPTY) => ({ id, name: id, value: form[id], onValue: (v: string) => { setForm((f) => ({ ...f, [id]: v })); setError(null); } });

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        if (state === "busy") return;
        setState("busy");
        setError(null);
        try {
            const res = await fetch("/api/shop/withdraw", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, hp: hp.current?.value ?? "" }) });
            const j = (await res.json().catch(() => ({}))) as { success?: boolean; receivedAt?: string; error?: string };
            if (res.ok && j.success) {
                setReceivedAt(j.receivedAt ?? "");
                return setState("done");
            }
            setError(j.error ?? "Nie udało się wysłać. Spróbuj jeszcze raz albo napisz maila.");
        } catch {
            setError("Brak połączenia. Spróbuj jeszcze raz albo napisz maila.");
        }
        setState("idle");
    }

    if (state === "done") {
        return (
            <div role="status" className={`${card} mt-8 p-6 sm:p-7`}>
                <p className="font-heading text-xl font-bold text-white">Mam Twoje oświadczenie</p>
                <p className="mt-2 leading-relaxed">Data i godzina otrzymania: <strong className="text-white">{receivedAt}</strong>. Potwierdzenie wysyłam na {form.email.trim()}.</p>
            </div>
        );
    }
    return (
        <form onSubmit={submit} className={`${card} mt-8 grid gap-5 p-6 sm:grid-cols-2 sm:p-7`}>
            <TextField {...field("name")} label="Imię i nazwisko" autoComplete="name" required maxLength={200} />
            <TextField {...field("email")} label="E-mail" type="email" autoComplete="email" required maxLength={200} />
            <TextField {...field("orderNo")} label="Numer zamówienia" autoComplete="off" required maxLength={40} placeholder="SK-1224-AB12" hint="Jest w mailu z potwierdzeniem." />
            <TextField {...field("scope")} label="Czego dotyczy (nieobowiązkowe)" autoComplete="off" maxLength={300} hint="Puste pole oznacza całe zamówienie." />
            <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                <label>Nie wypełniaj<input ref={hp} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
            </div>
            <div className="sm:col-span-2">
                <p className="mb-4 leading-relaxed">Informuję o odstąpieniu od umowy albo rezygnacji z tego zamówienia.</p>
                {error && <p role="alert" className="mb-4 font-bold text-red-300">{error}</p>}
                <button type="submit" disabled={state === "busy"} className={btnPrimary}>{state === "busy" ? "Wysyłam…" : "Potwierdź odstąpienie od umowy"}</button>
            </div>
        </form>
    );
}

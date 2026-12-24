"use client";

// "use client": przyciski na stronie zamówienia (decyzja, płatność, dosłanie plików, ponowne zamówienie).

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, PencilLine, RotateCcw } from "lucide-react";
import { OrderFileUpload, type UploadedFile } from "@/components/print/OrderFileUpload";
import { btnGhost, btnPrimary, input as inputClass } from "@/components/shop/styles";
import { addLines, patchCheckout } from "@/lib/shop/cart";
import { CART_PATH } from "@/lib/shop/config";
import type { RepeatLine } from "@/lib/shop/order-model";

/** Wysyła JSON i zwraca komunikat błędu albo null. */
export async function send(url: string, method: "POST" | "PUT" | "PATCH", body: unknown): Promise<{ error: string | null; data: Record<string, unknown> }> {
    try {
        const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        return { error: res.ok ? null : typeof data.error === "string" ? data.error : "Nie udało się. Spróbuj jeszcze raz.", data };
    } catch {
        return { error: "Brak połączenia. Spróbuj jeszcze raz.", data: {} };
    }
}

export const alertText = "mt-3 text-sm font-bold text-red-300";

export function ProofDecision({ token, proof }: { token: string; proof: string }) {
    const router = useRouter();
    const [fixing, setFixing] = useState(false);
    const [note, setNote] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function decide(decision: "akceptacja" | "poprawki") {
        if (busy) return;
        if (decision === "poprawki" && note.trim().length < 3) return setError("Napisz, co poprawić.");
        setBusy(true);
        setError(null);
        const r = await send("/api/shop/decision", "POST", { token, proof, decision, note });
        setBusy(false);
        if (r.error) return setError(r.error);
        router.refresh();
    }

    return (
        <div className="mt-5">
            {fixing ? (
                <>
                    <label htmlFor="uwagi" className="mb-1.5 block text-sm font-bold text-white">Co poprawić?</label>
                    <textarea id="uwagi" rows={4} maxLength={2000} value={note} onChange={(e) => { setNote(e.target.value); setError(null); }} className={`${inputClass} border-shop-line py-3`} />
                    <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                        <button type="button" onClick={() => decide("poprawki")} disabled={busy} className={btnPrimary}>{busy ? "Wysyłam…" : "Wyślij uwagi"}</button>
                        <button type="button" onClick={() => { setFixing(false); setError(null); }} className={btnGhost}>Wróć</button>
                    </div>
                </>
            ) : (
                <>
                    <p className="text-sm leading-relaxed">Po akceptacji zamówienie idzie do druku, więc nie zrezygnujesz już bez kosztów. Sprawdź pisownię, daty i numery.</p>
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                        <button type="button" onClick={() => decide("akceptacja")} disabled={busy} className={`${btnPrimary} flex-1`}>
                            {busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Check size={18} aria-hidden="true" />} Akceptuję, drukuj
                        </button>
                        <button type="button" onClick={() => setFixing(true)} disabled={busy} className={`${btnGhost} flex-1`}><PencilLine size={18} aria-hidden="true" /> Chcę poprawki</button>
                    </div>
                </>
            )}
            {error && <p role="alert" className={alertText}>{error}</p>}
        </div>
    );
}

export function PayButton({ orderNo, token }: { orderNo: string; token: string }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    async function pay() {
        setBusy(true);
        setError(null);
        const r = await send("/api/shop/pay", "POST", { orderNo, token });
        if (typeof r.data.redirectUrl === "string") return window.location.assign(r.data.redirectUrl);
        setBusy(false);
        setError(r.error ?? "Nie udało się otworzyć płatności. Napisz, wyślę link.");
    }
    return (
        <>
            <button type="button" onClick={pay} disabled={busy} className={`${btnPrimary} mt-4`}>{busy ? "Otwieram płatność…" : "Zapłać teraz"}</button>
            {error && <p role="alert" className={alertText}>{error}</p>}
        </>
    );
}

export function LateFiles({ token }: { token: string }) {
    const router = useRouter();
    const [files, setFiles] = useState<UploadedFile[]>([]);
    const [uploading, setUploading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
    async function submit() {
        setBusy(true);
        const r = await send("/api/shop/files", "POST", { token, files });
        setBusy(false);
        if (r.error) return setResult({ ok: false, text: r.error });
        setFiles([]);
        setResult({ ok: true, text: "Mam Twoje pliki, dziękuję." });
        router.refresh();
    }
    return (
        <div className="mt-4">
            <OrderFileUpload files={files} onChange={(f) => { setFiles(f); setResult(null); }} onBusyChange={setUploading} required={false} label="Pliki" note="" id="doslij" />
            {files.length > 0 && <button type="button" onClick={submit} disabled={busy || uploading} className={`${btnPrimary} mt-4`}>{busy || uploading ? "Wysyłam…" : "Dołącz do zamówienia"}</button>}
            {result && <p role={result.ok ? "status" : "alert"} className={result.ok ? "mt-3 text-sm font-bold text-gold" : alertText}>{result.text}</p>}
        </div>
    );
}

export function RepeatOrder({ orderNo, lines }: { orderNo: string; lines: RepeatLine[] }) {
    function repeat() {
        addLines(lines);
        patchCheckout({ note: `Ponowne zamówienie. Pliki i projekt jak w ${orderNo}.` });
        // Pełne przejście zamiast routera: adres tej strony jest sekretem i nie ma zostać w statystykach.
        window.location.assign(CART_PATH);
    }
    return (
        <div className="mt-5">
            <button type="button" onClick={repeat} className={btnGhost}><RotateCcw size={18} aria-hidden="true" /> Zamów ponownie</button>
            <p className="mt-2 text-sm text-shop-mute">To samo trafi do koszyka w aktualnych cenach. Liczbę sztuk zmienisz w koszyku, a projektu nie płacisz drugi raz.</p>
        </div>
    );
}

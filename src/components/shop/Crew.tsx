"use client";

// "use client": formularze listy ekipy (założenie, dopisanie się, zarządzanie i przerzut do koszyka).

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Lock, MessageCircle, ShoppingCart, Trash2, Unlock } from "lucide-react";
import { CheckTile, ColorSwatch, OptionGroup, RadioTile, TextField } from "@/components/shop/fields";
import { alertText, send } from "@/components/shop/OrderActions";
import { btnGhost, btnPrimary, card, h2 } from "@/components/shop/styles";
import { GARMENT_COLORS, PLACEMENTS, SIZE_TABLES } from "@/data/shop/products";
import { formatGrosze } from "@/lib/print-order";
import { addLines } from "@/lib/shop/cart";
import { CART_PATH, NAME_PRINT_GROSZE } from "@/lib/shop/config";
import { CREW_PRODUCTS, crewProduct } from "@/lib/shop/crew";
import { crewPath } from "@/lib/shop/order-model";
import { priceCart, type LineInput } from "@/lib/shop/pricing";

function Honeypot({ inputRef }: { inputRef: React.RefObject<HTMLInputElement | null> }) {
    return (
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>Nie wypełniaj<input ref={inputRef} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>
    );
}

export function CrewCreate() {
    const [form, setForm] = useState({ title: "", productId: "koszulka", color: "czarny", placement: "przod", withNames: false });
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const hp = useRef<HTMLInputElement>(null);
    const set = (p: Partial<typeof form>) => { setForm((f) => ({ ...f, ...p })); setError(null); };
    const colors: readonly string[] = crewProduct(form.productId)?.colors ?? [];

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        const color = colors.includes(form.color) ? form.color : colors[0];
        const r = await send("/api/shop/crew", "POST", { ...form, color, hp: hp.current?.value ?? "" });
        if (typeof r.data.adminToken === "string") return window.location.assign(crewPath(r.data.adminToken));
        setBusy(false);
        setError(r.error ?? "Nie udało się założyć listy.");
    }

    return (
        <section id="lista" className={`${card} mt-8 scroll-mt-44 p-6 sm:p-9`} aria-labelledby="lista-tytul">
            <h2 id="lista-tytul" className={h2}>Zbierz rozmiary jednym linkiem</h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed">Zakładasz listę i wysyłasz link na grupę. Każdy wpisuje swój rozmiar, a Ty jednym kliknięciem wrzucasz całość do koszyka. Bez konta.</p>
            <form onSubmit={submit} className="mt-6 grid gap-6">
                <TextField id="ekipa-nazwa" label="Nazwa ekipy" value={form.title} onValue={(title) => set({ title })} maxLength={60} required placeholder="Wieczór panieński Kasi" autoComplete="off" />
                <OptionGroup legend="Co zamawiacie">
                    <div className="flex flex-wrap gap-2">
                        {CREW_PRODUCTS.map((id) => <RadioTile key={id} name="ekipa-produkt" value={id} checked={form.productId === id} onChange={(productId) => set({ productId })} className="font-bold">{id === "koszulka" ? "Koszulki" : "Bluzy"}</RadioTile>)}
                    </div>
                </OptionGroup>
                <OptionGroup legend="Kolor">
                    <div className="flex flex-wrap gap-2">
                        {GARMENT_COLORS.filter((g) => colors.includes(g.id)).map((g) => <ColorSwatch key={g.id} name="ekipa-kolor" value={g.id} label={g.label} hex={g.hex} checked={(colors.includes(form.color) ? form.color : colors[0]) === g.id} onChange={(color) => set({ color })} />)}
                    </div>
                </OptionGroup>
                <OptionGroup legend="Miejsce nadruku">
                    <div className="flex flex-wrap gap-2">
                        {PLACEMENTS.map((p) => <RadioTile key={p.id} name="ekipa-miejsce" value={p.id} checked={form.placement === p.id} onChange={(placement) => set({ placement })} className="font-bold">{p.label}</RadioTile>)}
                    </div>
                </OptionGroup>
                <CheckTile checked={form.withNames} title="Każdy może mieć swoje imię albo numer" hint="Dopłata tylko za sztuki z napisem" price={`+${formatGrosze(NAME_PRINT_GROSZE)}/szt.`} onChange={(withNames) => set({ withNames })} />
                <Honeypot inputRef={hp} />
                <div>
                    <button type="submit" disabled={busy} className={btnPrimary}>{busy ? "Zakładam listę…" : "Załóż listę"}</button>
                    {error && <p role="alert" className={alertText}>{error}</p>}
                </div>
            </form>
        </section>
    );
}

export function CrewJoin({ token, sizes, garment, withNames }: { token: string; sizes: string[]; garment: "koszulka" | "bluza"; withNames: boolean }) {
    const empty = { person: "", size: "", print: "" };
    const [form, setForm] = useState(empty);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [done, setDone] = useState<string | null>(null);
    const hp = useRef<HTMLInputElement>(null);
    const set = (p: Partial<typeof empty>) => { setForm((f) => ({ ...f, ...p })); setError(null); };

    async function submit(e: React.FormEvent) {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        const r = await send("/api/shop/crew", "PUT", { token, ...form, hp: hp.current?.value ?? "" });
        setBusy(false);
        if (r.error) return setError(r.error);
        setDone(`${form.person.trim()}, rozmiar ${form.size}`);
        setForm(empty);
    }

    if (done) {
        return (
            <div role="status" className={`${card} mt-6 p-6 sm:p-7`}>
                <p className="font-heading text-xl font-bold text-white">Zapisane: {done}</p>
                <p className="mt-2 leading-relaxed">To wszystko. Pomyłkę może usunąć osoba, która prowadzi listę.</p>
                <button type="button" onClick={() => setDone(null)} className={`${btnGhost} mt-5`}>Dopisz kolejną osobę</button>
            </div>
        );
    }
    return (
        <form onSubmit={submit} className={`${card} mt-6 grid gap-6 p-6 sm:p-7`}>
            <TextField id="osoba" label="Twoje imię" value={form.person} onValue={(person) => set({ person })} maxLength={40} required autoComplete="given-name" />
            <OptionGroup legend="Rozmiar" value={form.size || undefined}>
                <div className="flex flex-wrap gap-2">
                    {sizes.map((s) => <RadioTile key={s} name="rozmiar" value={s} checked={form.size === s} onChange={(size) => set({ size })} className="min-w-[56px] justify-center font-bold">{s}</RadioTile>)}
                </div>
            </OptionGroup>
            <details className="rounded-2xl border border-shop-line px-4 py-3">
                <summary className="cursor-pointer py-1 font-bold text-white">Jaki rozmiar wybrać?</summary>
                <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                    {SIZE_TABLES[garment].map((r) => <li key={r.size}><strong className="text-white">{r.size}</strong>: szerokość {r.a} cm, długość {r.b} cm</li>)}
                </ul>
                <p className="mt-2 text-sm text-shop-mute">Wymiary są orientacyjne, na płasko. Porównaj z ubraniem, które dobrze leży.</p>
            </details>
            {withNames && <TextField id="napis" label="Imię, ksywka albo numer na ubraniu (nieobowiązkowe)" value={form.print} onValue={(print) => set({ print })} maxLength={20} autoComplete="off" hint={`Dopłata ${formatGrosze(NAME_PRINT_GROSZE)}. Puste pole: bez napisu.`} />}
            <Honeypot inputRef={hp} />
            <div>
                <button type="submit" disabled={busy} className={btnPrimary}>{busy ? "Zapisuję…" : "Zapisz mój rozmiar"}</button>
                {error && <p role="alert" className={alertText}>{error}</p>}
            </div>
        </form>
    );
}

type Entry = { entryId: string; person: string; size: string; print: string };

export function CrewAdmin({ token, joinUrl, title, closed, withNames, entries, lines }: { token: string; joinUrl: string; title: string; closed: boolean; withNames: boolean; entries: Entry[]; lines: LineInput[] }) {
    const router = useRouter();
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
    const [asking, setAsking] = useState(false);
    const total = lines.length ? priceCart(lines).total : 0;

    async function act(action: string, entryId?: string) {
        setBusy(true);
        const r = await send("/api/shop/crew", "PATCH", { token, action, entryId });
        setBusy(false);
        if (r.error) return setMessage({ ok: false, text: r.error });
        if (action === "delete") return window.location.assign("/sklep/dla-ekipy");
        setMessage(null);
        router.refresh();
    }
    async function copy() {
        try {
            await navigator.clipboard.writeText(joinUrl);
            setMessage({ ok: true, text: "Link skopiowany." });
        } catch {
            setMessage({ ok: false, text: "Zaznacz link i skopiuj go ręcznie." });
        }
    }
    function toCart() {
        addLines(lines.map((input) => ({ input, files: [] })));
        window.location.assign(CART_PATH);
    }

    return (
        <>
            <section className={`${card} mt-6 p-6 sm:p-7`} aria-labelledby="link-ekipy">
                <h2 id="link-ekipy" className="font-heading text-xl font-bold text-white">Link dla ekipy</h2>
                <p className="mt-1 leading-relaxed">Wyślij go na grupę. Strona, którą teraz widzisz, jest tylko dla Ciebie: dodaj ją do zakładek.</p>
                <p className="mt-3 select-all break-all rounded-2xl bg-shop-raised p-4 text-sm text-white">{joinUrl}</p>
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <button type="button" onClick={copy} className={btnPrimary}><Copy size={18} aria-hidden="true" /> Kopiuj link</button>
                    <a href={`https://wa.me/?text=${encodeURIComponent(`${title}: wpisz swój rozmiar ${joinUrl}`)}`} target="_blank" rel="noopener noreferrer" className={btnGhost}><MessageCircle size={18} aria-hidden="true" /> Wyślij na WhatsApp</a>
                </div>
                {message && <p role={message.ok ? "status" : "alert"} className={message.ok ? "mt-3 text-sm font-bold text-gold" : alertText}>{message.text}</p>}
            </section>
            <section className={`${card} mt-6 p-6 sm:p-7`} aria-labelledby="kto">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 id="kto" className="font-heading text-xl font-bold text-white">Na liście: {entries.length}</h2>
                    <button type="button" onClick={() => router.refresh()} className="min-h-11 font-bold text-gold underline underline-offset-4">Odśwież</button>
                </div>
                {entries.length === 0 ? <p className="mt-2">Jeszcze nikt się nie wpisał.</p> : (
                    <ul className="mt-2 divide-y divide-shop-line">
                        {entries.map((e) => (
                            <li key={e.entryId} className="flex items-center justify-between gap-3 py-2">
                                <span className="min-w-0 break-words"><strong className="text-white">{e.person}</strong>, {e.size}{withNames && (e.print ? `, napis: ${e.print}` : ", bez napisu")}</span>
                                <button type="button" disabled={busy} onClick={() => act("remove", e.entryId)} aria-label={`Usuń: ${e.person}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-shop-mute hover:text-red-300"><Trash2 size={18} /></button>
                            </li>
                        ))}
                    </ul>
                )}
                {entries.length > 0 && <p className="mt-4 text-lg">Razem: <strong className="text-gold">{formatGrosze(total)}</strong> <span className="text-sm text-shop-mute">bez dostawy</span></p>}
                <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                    <button type="button" onClick={toCart} disabled={entries.length === 0} className={btnPrimary}><ShoppingCart size={18} aria-hidden="true" /> Wrzuć do koszyka</button>
                    <button type="button" onClick={() => act(closed ? "open" : "close")} disabled={busy} className={btnGhost}>{closed ? <><Unlock size={18} aria-hidden="true" /> Otwórz listę</> : <><Lock size={18} aria-hidden="true" /> Zamknij listę</>}</button>
                </div>
                <p className="mt-3 text-sm text-shop-mute">Wzór wgrasz w koszyku albo na stronie zamówienia.</p>
                {asking ? (
                    <p className="mt-4 flex flex-wrap items-center gap-3">Skasować listę na stałe? <button type="button" disabled={busy} onClick={() => act("delete")} className="min-h-11 font-bold text-red-300 underline">Tak, skasuj</button><button type="button" onClick={() => setAsking(false)} className="min-h-11 font-bold text-white underline">Nie</button></p>
                ) : (
                    <button type="button" onClick={() => setAsking(true)} className="mt-4 min-h-11 text-sm text-shop-mute underline">Skasuj listę</button>
                )}
            </section>
        </>
    );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { LateFiles, PayButton, ProofDecision, RepeatOrder } from "@/components/shop/OrderActions";
import { btnGhost, card, h1, textLink, wrap } from "@/components/shop/styles";
import { COMPANY } from "@/lib/company";
import { formatGrosze } from "@/lib/print-order";
import { paynowConfigured } from "@/lib/paynow";
import { WITHDRAWAL_PATH, shopDemo } from "@/lib/shop/config";
import { STAGE_INFO, latestProof, openProof, repeatLines, trackingUrl, type Stage } from "@/lib/shop/order-model";
import { fileUrl, orderByToken, paymentState, paymentsFor } from "@/lib/shop/orders";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Twoje zamówienie" };
export const dynamic = "force-dynamic";

const STEPS: { label: string; stages: Stage[] }[] = [
    { label: "Sprawdzam plik", stages: ["nowe"] },
    { label: "Akceptacja podglądu", stages: ["podglad", "poprawki"] },
    { label: "Druk", stages: ["akceptacja", "druk"] },
    { label: "Dostawa", stages: ["wyslane", "odbior"] },
    { label: "Gotowe", stages: ["zakonczone"] },
];

const date = (iso: string) => new Date(iso).toLocaleString("pl-PL", { timeZone: "Europe/Warsaw", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;
    const row = await orderByToken(token);
    if (!row) notFound();
    const o = row.data;
    const info = STAGE_INFO[o.stage];
    const pay = paymentState(o, await paymentsFor(o.orderNo));
    const proof = latestProof(o);
    const proofUrl = proof && !o.filesDeletedAt ? await fileUrl(proof.path) : null;
    const waiting = openProof(o);
    const step = STEPS.findIndex((s) => s.stages.includes(o.stage));
    const track = trackingUrl(o);
    const missing = o.lines.some((l) => l.needsFile && l.files.length === 0) && o.lateFiles.length === 0;
    const canSend = o.stage === "nowe" || o.stage === "poprawki" || o.stage === "podglad";

    return (
        <div className={wrap}>
            <div className="mx-auto max-w-3xl pt-6">
                <p className="text-shop-mute">Zamówienie {o.orderNo}</p>
                <h1 className={`${h1} mt-2 max-[480px]:text-[25px]`}>{info.title}</h1>
                <p className="mt-3 text-lg leading-relaxed">{info.text}</p>
                {o.term && o.stage !== "zakonczone" && o.stage !== "anulowane" && <p className="mt-2 text-lg">Termin: <strong className="text-gold">{o.term}</strong></p>}

                {o.stage !== "anulowane" && (
                    <ol className={`${card} mt-7 grid gap-3 p-5 sm:grid-cols-5 sm:p-6`} aria-label="Etapy zamówienia">
                        {STEPS.map((s, i) => {
                            const done = i < step || o.stage === "zakonczone";
                            const now = i === step && !done;
                            return (
                                <li key={s.label} aria-current={now ? "step" : undefined} className="flex items-center gap-3 sm:flex-col sm:text-center">
                                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border font-bold ${done ? "border-gold bg-gold text-navy-dark" : now ? "border-gold text-gold" : "border-shop-line text-shop-mute"}`}>
                                        {done ? <Check size={18} aria-hidden="true" /> : i + 1}
                                    </span>
                                    <span className={`text-sm leading-snug ${done || now ? "font-bold text-white" : "text-shop-mute"}`}>{s.label}</span>
                                </li>
                            );
                        })}
                    </ol>
                )}

                {proof && proofUrl && (
                    <section className={`${card} mt-6 p-5 sm:p-7`} aria-labelledby="podglad">
                        <h2 id="podglad" className="font-heading text-xl font-bold text-white">Podgląd{o.proofs.length > 1 && `, wersja ${o.proofs.length}`}</h2>
                        <p className="mt-1 text-sm text-shop-mute">Wysłany {date(proof.sentAt)}</p>
                        {proof.message && <p className="mt-3 whitespace-pre-wrap leading-relaxed">{proof.message}</p>}
                        {proof.path.endsWith(".pdf") ? (
                            <a href={proofUrl} target="_blank" rel="noopener noreferrer" className={`${btnGhost} mt-4`}>Otwórz podgląd PDF</a>
                        ) : (
                            <a href={proofUrl} target="_blank" rel="noopener noreferrer" className="mt-4 block overflow-hidden rounded-2xl bg-white" aria-label="Powiększ podgląd">
                                {/* Prywatny link ważny godzinę, więc next/image nie ma czego trzymać w pamięci. */}
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={proofUrl} alt="Podgląd Twojego zamówienia przed drukiem" className="mx-auto max-h-[70vh] w-auto" />
                            </a>
                        )}
                        {waiting ? (
                            <ProofDecision token={o.token} proof={waiting.id} />
                        ) : (
                            proof.decidedAt && (
                                <p className="mt-4 leading-relaxed">
                                    {proof.decision === "akceptacja" ? "Zaakceptowany" : "Prośba o poprawki"} {date(proof.decidedAt)}.
                                    {proof.note && <span className="mt-1 block whitespace-pre-wrap text-shop-mute">{proof.note}</span>}
                                </p>
                            )
                        )}
                    </section>
                )}

                {o.stage !== "anulowane" && (
                    <section className={`${card} mt-6 p-5 sm:p-7`} aria-labelledby="platnosc">
                        <h2 id="platnosc" className="font-heading text-xl font-bold text-white">Płatność</h2>
                        {pay === "oplacone" ? (
                            <p className="mt-2 flex items-center gap-2"><Check size={18} className="text-gold" aria-hidden="true" /> Opłacone, {formatGrosze(o.total)}.</p>
                        ) : pay === "w-toku" ? (
                            <p className="mt-2 leading-relaxed">Bank potwierdza wpłatę. Odśwież stronę za chwilę.</p>
                        ) : (
                            <>
                                <p className="mt-2 leading-relaxed">Do zapłaty <strong className="text-gold">{formatGrosze(o.total)}</strong>. Drukuję po wpłacie i akceptacji podglądu.</p>
                                {paynowConfigured() || shopDemo() ? <PayButton orderNo={o.orderNo} token={o.token} /> : <p className="mt-1 text-shop-mute">Link do płatności wyślę mailem.</p>}
                            </>
                        )}
                    </section>
                )}

                {(o.tracking || o.stage === "wyslane") && (
                    <section className={`${card} mt-6 p-5 sm:p-7`} aria-labelledby="przesylka">
                        <h2 id="przesylka" className="font-heading text-xl font-bold text-white">Przesyłka</h2>
                        <p className="mt-2 leading-relaxed">{o.deliveryText}</p>
                        {o.tracking && <p className="mt-1">Numer przesyłki: <strong className="break-all text-white">{o.tracking}</strong></p>}
                        {track && <a href={track} target="_blank" rel="noopener noreferrer" className={`${btnGhost} mt-4`}>Śledź paczkę</a>}
                    </section>
                )}

                {canSend && (
                    <section className={`${card} mt-6 p-5 sm:p-7`} aria-labelledby="pliki">
                        <h2 id="pliki" className="font-heading text-xl font-bold text-white">{missing ? "Doślij wzór albo logo" : "Dodatkowe pliki"}</h2>
                        <p className="mt-1 leading-relaxed">{missing ? "Bez pliku nie przygotuję podglądu." : "Masz lepszą wersję albo coś do dodania? Wgraj ją tutaj."}</p>
                        {o.lateFiles.length > 0 && <p className="mt-2 text-sm text-shop-mute">Dosłane: {o.lateFiles.map((f) => f.name).join(", ")}</p>}
                        <LateFiles token={o.token} />
                    </section>
                )}

                <section className={`${card} mt-6 p-5 sm:p-7`} aria-labelledby="produkty">
                    <h2 id="produkty" className="font-heading text-xl font-bold text-white">Produkty</h2>
                    <ul className="mt-2 divide-y divide-shop-line">
                        {o.lines.map((l, i) => (
                            <li key={i} className="flex justify-between gap-4 py-3">
                                <span className="min-w-0"><strong className="text-white">{l.name}{l.quantity > 1 && ` × ${l.quantity}`}</strong><span className="block break-words text-sm text-shop-mute">{l.details.join(", ")}</span></span>
                                <strong className="whitespace-nowrap text-white">{formatGrosze(l.total)}</strong>
                            </li>
                        ))}
                        <li className="flex justify-between gap-4 pt-4"><span>Razem z dostawą</span><strong className="whitespace-nowrap text-gold">{formatGrosze(o.total)}</strong></li>
                    </ul>
                    <RepeatOrder orderNo={o.orderNo} lines={repeatLines(o)} />
                </section>

                <p className="mt-6 leading-relaxed text-shop-mute">
                    Masz pytanie? <a href={whatsappLink(null, `Dzień dobry, piszę w sprawie zamówienia ${o.orderNo}. `)} target="_blank" rel="noopener noreferrer" className={textLink}>WhatsApp</a>,{" "}
                    <a href={`mailto:${COMPANY.email}?subject=${encodeURIComponent(`Zamówienie ${o.orderNo}`)}`} className={textLink}>{COMPANY.email}</a>. Chcesz zrezygnować? <a href={WITHDRAWAL_PATH} className={textLink}>Formularz rezygnacji</a>.
                    Ten link jest prywatny: kto go ma, widzi zamówienie.
                </p>
            </div>
        </div>
    );
}

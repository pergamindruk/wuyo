"use client";

// "use client": wybór opcji, podgląd wzoru na ubraniu, wgrywanie pliku i dodanie do koszyka.
// Cena tutaj to podgląd z tej samej funkcji, której używa serwer.

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, MessageCircle, Ruler, ShoppingCart, Type } from "lucide-react";
import { OrderFileUpload, type UploadedFile } from "@/components/print/OrderFileUpload";
import { CheckTile, ColorSwatch, OptionGroup, QuantityStepper, RadioTile } from "@/components/shop/fields";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { ShopDialog } from "@/components/shop/ShopDialog";
import { TextDesigner } from "@/components/shop/TextDesigner";
import { btnGhost, btnPrimary, h1, input as inputClass, kicker, textLink } from "@/components/shop/styles";
import { CANCEL_DESIGN_LINE, CANCEL_LINE } from "@/data/shop/legal-lines";
import { GARMENT_COLORS, PLACEMENTS, SIZE_TABLES, garmentColor, variantAt, type ShopProduct } from "@/data/shop/products";
import { ORDER_FILE_MAX_COUNT, formatGrosze } from "@/lib/print-order";
import { addLines } from "@/lib/shop/cart";
import { buildLines, initialConfig, piecesPicked, type ConfigError, type ProductConfig } from "@/lib/shop/configurator";
import { CART_PATH, NAME_PRINT_GROSZE, SECOND_PRINT_GROSZE, TEAM_PATH } from "@/lib/shop/config";
import { garmentImage, printBox, qualityHint } from "@/lib/shop/preview";
import { maxQuantityFor, percentUp, priceCart, secondPlacement, startingPrice, tierFor } from "@/lib/shop/pricing";
import { gtagEvent } from "@/lib/tracking";
import { whatsappLink } from "@/lib/whatsapp";

type Art = { url: string; width: number; height: number; jpg: boolean };

function loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new window.Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });
}

/** Miniatura do koszyka: ubranie z wzorem klienta, 240 px. Błąd nie blokuje dodania do koszyka. */
async function composeThumb(garment: "bluza" | "koszulka", color: string, placement: string, art: Art): Promise<string | undefined> {
    const box = printBox(garment, placement);
    if (!box) return undefined;
    try {
        const [base, print] = await Promise.all([loadImage(garmentImage(garment, color)), loadImage(art.url)]);
        const size = 240;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return undefined;
        ctx.drawImage(base, 0, 0, size, size);
        const w = (box.width / 100) * size;
        const h = (box.height / 100) * size;
        const scale = Math.min(w / print.naturalWidth, h / print.naturalHeight);
        const dw = print.naturalWidth * scale;
        ctx.drawImage(print, (box.left / 100) * size + (w - dw) / 2, (box.top / 100) * size, dw, print.naturalHeight * scale);
        return canvas.toDataURL("image/webp", 0.8);
    } catch {
        return undefined;
    }
}

function tierLabel(from: number, next: number | undefined): string {
    return next ? (from === next - 1 ? `${from} szt.` : `${from} do ${next - 1} szt.`) : `od ${from} szt.`;
}

export function ProductConfigurator({ product }: { product: ShopProduct }) {
    const [c, setC] = useState<ProductConfig>(() => initialConfig(product));
    const [files, setFiles] = useState<UploadedFile[]>([]);
    const [art, setArt] = useState<Art | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<ConfigError | null>(null);
    const [active, setActive] = useState(0);
    const [sizesOpen, setSizesOpen] = useState(false);
    const [added, setAdded] = useState(false);
    const [stuck, setStuck] = useState(false);
    const [designing, setDesigning] = useState(false);
    /** Napis z kreatora: który plik i czy powstał na jasne ubranie. */
    const [design, setDesign] = useState<{ path: string; light: boolean } | null>(null);
    const buyRef = useRef<HTMLDivElement>(null);
    const optionsRef = useRef<HTMLDivElement>(null);

    // Pasek z ceną na dole telefonu, dopóki właściwy przycisk jest poza ekranem.
    useEffect(() => {
        const el = buyRef.current;
        if (!el || typeof IntersectionObserver === "undefined") return;
        const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top > 0));
        io.observe(el);
        return () => io.disconnect();
    }, []);

    useEffect(() => () => { if (art) URL.revokeObjectURL(art.url); }, [art]);

    const set = (p: Partial<ProductConfig>) => {
        setC((old) => ({ ...old, ...p }));
        setError(null);
        if ("color" in p || "placement" in p) setActive(0);
    };

    const built = useMemo(() => buildLines(product, c), [product, c]);
    const price = useMemo(() => ("lines" in built ? priceCart(built.lines) : null), [built]);

    async function showOnGarment(picked: File[]) {
        const file = picked.find((f) => /^image\/(png|jpe?g)$/.test(f.type));
        if (!file) return;
        const url = URL.createObjectURL(file);
        try {
            const img = await loadImage(url);
            setArt({ url, width: img.naturalWidth, height: img.naturalHeight, jpg: file.type !== "image/png" });
            setActive(0);
        } catch {
            URL.revokeObjectURL(url);
        }
    }

    async function add() {
        if ("error" in built) {
            setError(built.error);
            optionsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
        }
        const thumb = product.kind === "apparel" && art ? await composeThumb(product.garment, c.color, c.placement, art) : undefined;
        addLines(built.lines.map((input) => ({ input, files, ...(thumb ? { thumb } : {}) })));
        gtagEvent("add_to_cart", { currency: "PLN", value: (price?.total ?? 0) / 100, item_id: product.id });
        setAdded(true);
    }

    const start = startingPrice(product);
    const pieces = product.kind === "apparel" ? (c.multi ? piecesPicked(c) : c.quantity) : 0;
    const tier = product.kind === "apparel" ? tierFor(product.tiers, Math.max(1, pieces)) : null;
    const names = c.namesOn && (product.kind === "apparel" || product.kind === "own-garment");
    const headline =
        product.kind === "apparel" && tier
            ? { amount: tier.current.unit + (names ? NAME_PRINT_GROSZE : 0) + (c.second ? SECOND_PRINT_GROSZE : 0), note: "za sztukę z nadrukiem" }
            : price
              ? { amount: price.total, note: product.kind === "print" ? `za ${c.variant.replace("szt.", "sztuk")}` : c.quantity > 1 ? `za ${c.quantity} szt.` : (start?.unitLabel ?? "") }
              : { amount: start?.amount ?? 0, note: start?.unitLabel ?? "" };
    const total = price?.total ?? null;
    const buyLabel = busy ? "Wysyłam plik…" : total !== null ? `Dodaj do koszyka, ${formatGrosze(total)}` : "Dodaj do koszyka";
    const hint = art && product.kind === "apparel" ? qualityHint(art.width, c.placement) : null;
    const light = garmentColor(c.color)?.light ?? false;
    // Biały napis na białej koszulce byłby niewidoczny, więc po zmianie koloru prosimy o nowy.
    const wrongInk = design !== null && design.light !== light && files.some((f) => f.path === design.path);
    const needsFile = !(c.design && (product.kind === "print" || product.kind === "unit"));

    const sizeGrid = (sizes: string[]) => (
        <ul className="grid gap-2 sm:grid-cols-2">
            {sizes.map((s) => (
                <li key={s} className="flex items-center justify-between rounded-2xl border border-shop-line bg-shop-raised py-1.5 pl-4 pr-2">
                    <span className="font-bold text-white">{s}</span>
                    <QuantityStepper small min={0} max={99} value={c.sizes[s] ?? 0} label={`Rozmiar ${s}`} onChange={(n) => set({ sizes: { ...c.sizes, [s]: n } })} />
                </li>
            ))}
        </ul>
    );

    return (
        <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:gap-12">
            <ProductGallery product={product} color={c.color} placement={c.placement} art={art?.url ?? null} active={active} onActive={setActive} />

            <div className="min-w-0">
                <p className={kicker}>{product.kicker}</p>
                <h1 className={`${h1} mt-2`}>{product.name}</h1>
                <p className="mt-3 text-lg leading-relaxed">{product.short}</p>

                {product.kind === "quote" ? (
                    <p className="mt-4 text-2xl font-bold text-gold">{product.priceNote}</p>
                ) : (
                    <p className="mt-4 flex flex-wrap items-baseline gap-x-3" aria-live="polite">
                        <strong className="text-[34px] leading-none text-gold">{formatGrosze(headline.amount)}</strong>
                        <span>{headline.note}</span>
                    </p>
                )}

                <ul className="mt-5 flex flex-wrap gap-2">
                    {product.ticks.map((t) => (
                        <li key={t} className="inline-flex items-center gap-2 rounded-full border border-shop-line bg-shop-card px-3.5 py-1.5 text-sm">
                            <Check size={15} className="text-gold" aria-hidden="true" /> {t}
                        </li>
                    ))}
                </ul>

                <div ref={optionsRef} className="mt-7 scroll-mt-44 space-y-7">
                    {(product.kind === "apparel" || product.kind === "bundle") && (
                        <OptionGroup legend={product.kind === "bundle" ? "Kolor koszulek" : "Kolor"} value={garmentColor(c.color)?.label}>
                            <div className="flex flex-wrap gap-2">
                                {GARMENT_COLORS.filter((g) => product.colors.includes(g.id)).map((g) => (
                                    <ColorSwatch key={g.id} name="kolor" value={g.id} label={g.label} hex={g.hex} checked={c.color === g.id} onChange={(color) => set({ color })} />
                                ))}
                            </div>
                        </OptionGroup>
                    )}

                    {product.kind === "apparel" && (
                        <OptionGroup
                            legend="Rozmiar"
                            value={c.multi ? `${piecesPicked(c)} szt. razem` : c.size || undefined}
                            error={error?.field === "size" || error?.field === "sizes" ? error.message : undefined}
                            aside={
                                <button type="button" onClick={() => setSizesOpen(true)} className={`${textLink} inline-flex items-center gap-1.5 text-sm`}>
                                    <Ruler size={15} aria-hidden="true" /> Tabela rozmiarów
                                </button>
                            }
                        >
                            {c.multi ? sizeGrid(product.sizes) : (
                                <div className="flex flex-wrap gap-2">
                                    {product.sizes.map((s) => (
                                        <RadioTile key={s} name="rozmiar" value={s} checked={c.size === s} onChange={(size) => set({ size })} className="min-w-[56px] justify-center font-bold">{s}</RadioTile>
                                    ))}
                                </div>
                            )}
                            <button type="button" onClick={() => set({ multi: !c.multi })} className={`${textLink} mt-3 py-1 text-sm`}>
                                {c.multi ? "Wróć do jednego rozmiaru" : "Zamawiam kilka rozmiarów naraz"}
                            </button>
                        </OptionGroup>
                    )}

                    {product.kind === "bundle" && (
                        <OptionGroup legend="Rozmiary" value={`${piecesPicked(c)} z ${product.pieces} koszulek`} error={error?.field === "sizes" ? error.message : undefined}>
                            {sizeGrid(product.sizes)}
                        </OptionGroup>
                    )}

                    {product.kind === "apparel" && (
                        <OptionGroup legend="Miejsce nadruku">
                            <div className="grid gap-2 sm:grid-cols-3">
                                {PLACEMENTS.map((p) => (
                                    <RadioTile key={p.id} name="miejsce" value={p.id} checked={c.placement === p.id} onChange={(placement) => set({ placement })}>
                                        <span className="py-2 leading-tight"><strong className="block">{p.label}</strong><span className="text-sm">{p.hint}</span></span>
                                    </RadioTile>
                                ))}
                            </div>
                            <div className="mt-2">
                                <CheckTile checked={c.second} title={`Drugi nadruk: ${secondPlacement(c.placement).label.toLowerCase()}`} hint="Ten sam wzór albo inny, wyślesz dwa pliki" price={`+${formatGrosze(SECOND_PRINT_GROSZE)}/szt.`} onChange={(second) => set({ second })} />
                            </div>
                        </OptionGroup>
                    )}

                    {product.kind === "own-garment" && (
                        <OptionGroup legend="Wielkość nadruku">
                            <div className="grid gap-2">
                                {product.areas.map((a) => (
                                    <RadioTile key={a.id} name="wielkosc" value={a.id} checked={c.area === a.id} onChange={(area) => set({ area })} className="justify-between gap-4">
                                        <span>{a.label}</span><strong className="whitespace-nowrap">{formatGrosze(a.unit)}</strong>
                                    </RadioTile>
                                ))}
                            </div>
                        </OptionGroup>
                    )}

                    {product.kind === "print" && (
                        <OptionGroup legend="Nakład">
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                                {product.variants.map((v) => (
                                    <RadioTile key={v.id} name="naklad" value={v.id} checked={c.variant === v.id} onChange={(variant) => set({ variant })}>
                                        <span className="py-2 leading-tight"><strong className="block">{v.id}</strong><span className="text-sm">{formatGrosze(variantAt(v, c.finish).price)}</span></span>
                                    </RadioTile>
                                ))}
                            </div>
                        </OptionGroup>
                    )}

                    {product.kind === "unit" && product.formats.length > 1 && (
                        <OptionGroup legend="Format">
                            <div className="grid grid-cols-2 gap-2">
                                {product.formats.map((f) => (
                                    <RadioTile key={f.id} name="format" value={f.id} checked={c.format === f.id} onChange={(format) => set({ format })} className="justify-between gap-3">
                                        <strong>{f.label}</strong><span>{formatGrosze(f.unit)}</span>
                                    </RadioTile>
                                ))}
                            </div>
                        </OptionGroup>
                    )}

                    {product.kind === "print" && product.finishes && (
                        <OptionGroup legend="Laminat">
                            <div className="flex flex-wrap gap-2">
                                {product.finishes.map((f) => (
                                    <RadioTile key={f} name="laminat" value={f} checked={c.finish === f} onChange={(finish) => set({ finish })} className="font-bold">{f}</RadioTile>
                                ))}
                            </div>
                        </OptionGroup>
                    )}

                    {product.kind === "print" && product.extras && (
                        <OptionGroup legend="Dodatki">
                            <div className="grid gap-2">
                                {product.extras.map((e) => {
                                    const on = c.extras.includes(e.id);
                                    const picked = product.variants.find((v) => v.id === c.variant);
                                    const base = picked ? variantAt(picked, c.finish).price : 0;
                                    return (
                                        <CheckTile key={e.id} checked={on} title={e.label} hint={e.hint} price={`+${formatGrosze(percentUp(base, e.percent))}`} onChange={(v) => set({ extras: v ? [...c.extras, e.id] : c.extras.filter((x) => x !== e.id) })} />
                                    );
                                })}
                            </div>
                        </OptionGroup>
                    )}

                    {(product.kind === "print" || (product.kind === "unit" && product.designFee !== null)) && (
                        <OptionGroup legend="Projekt">
                            <div className="grid gap-2 sm:grid-cols-2">
                                <RadioTile name="projekt" value="plik" checked={!c.design} onChange={() => set({ design: false })}>
                                    <span className="py-2 leading-tight"><strong className="block">Mam gotowy plik</strong><span className="text-sm">bez dopłaty</span></span>
                                </RadioTile>
                                <RadioTile name="projekt" value="od-zera" checked={c.design} onChange={() => set({ design: true })}>
                                    <span className="py-2 leading-tight">
                                        <strong className="block">Potrzebuję projektu</strong>
                                        <span className="text-sm">+{formatGrosze(product.kind === "print" ? (product.variants.filter((v) => v.id === c.variant).map((v) => variantAt(v, c.finish).designFee)[0] ?? 0) : (product.designFee ?? 0))}</span>
                                    </span>
                                </RadioTile>
                            </div>
                        </OptionGroup>
                    )}

                    {(product.kind === "apparel" || product.kind === "own-garment") && (
                        <div>
                            <CheckTile checked={c.namesOn} title="Dodaj imię, ksywkę albo numer" hint="Inny napis na każdej sztuce" price={`+${formatGrosze(NAME_PRINT_GROSZE)}/szt.`} onChange={(namesOn) => set({ namesOn })} />
                            {c.namesOn && (
                                <div className="mt-3">
                                    <label htmlFor="imiona" className="mb-1.5 block text-sm font-bold text-white">Co ma być na każdej sztuce?</label>
                                    <textarea
                                        id="imiona"
                                        rows={3}
                                        maxLength={500}
                                        value={c.names}
                                        onChange={(e) => set({ names: e.target.value })}
                                        placeholder={"Kasia 7, rozmiar M\nTomek 9, rozmiar L"}
                                        aria-describedby="imiona-opis"
                                        aria-invalid={error?.field === "names" || undefined}
                                        className={`${inputClass} py-3 ${error?.field === "names" ? "border-red-400" : "border-shop-line"}`}
                                    />
                                    <p id="imiona-opis" className="mt-1.5 text-sm text-shop-mute">Jedna osoba w jednej linii. Jeśli imiona mają być tylko na części sztuk, dodaj je do koszyka osobno.</p>
                                    {error?.field === "names" && <p role="alert" className="mt-1.5 text-sm font-bold text-red-300">{error.message}</p>}
                                </div>
                            )}
                        </div>
                    )}

                    {product.kind !== "quote" && (
                        <div className="rounded-[22px] border border-shop-line bg-shop-card p-5">
                            <OrderFileUpload
                                files={files}
                                onChange={(f) => {
                                    setFiles(f);
                                    if (f.length === 0) setArt(null);
                                }}
                                onBusyChange={setBusy}
                                onPicked={showOnGarment}
                                required={false}
                                label={needsFile ? "Wgraj wzór albo logo" : "Logo albo przykład, który Ci się podoba"}
                                note={needsFile ? "(możesz też dosłać go po zamówieniu)" : "(nieobowiązkowe)"}
                            />
                            {product.kind === "apparel" && (
                                <div className="mt-4 border-t border-shop-line pt-4">
                                    <p className="text-sm">Nie masz wzoru? Wpisz tekst i wybierz układ, od razu zobaczysz go na ubraniu.</p>
                                    <button type="button" onClick={() => setDesigning(true)} className={`${btnGhost} mt-3 w-full sm:w-auto`}><Type size={18} aria-hidden="true" /> {design ? "Zmień napis" : "Zrób napis"}</button>
                                    {wrongInk && <p role="alert" className="mt-3 text-sm font-bold text-red-300">Ten napis powstał na {design?.light ? "jasne" : "ciemne"} ubranie i na tym kolorze będzie słabo widoczny. Kliknij „Zmień napis” i zapisz go jeszcze raz.</p>}
                                </div>
                            )}
                            {art && product.kind === "apparel" && (
                                <p className="mt-3 text-sm leading-relaxed">
                                    {hint ?? "Podgląd na zdjęciu jest orientacyjny. Dokładny wyślę przed drukiem."}
                                    {art.jpg && " Plik JPG ma zawsze tło. Jeśli ma zniknąć, wgraj PNG bez tła albo napisz to w uwagach."}
                                </p>
                            )}
                        </div>
                    )}

                    {((product.kind === "apparel" && !c.multi) || product.kind === "own-garment" || product.kind === "unit") && (
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-[15px]">Liczba sztuk</span>
                            <QuantityStepper value={c.quantity} max={maxQuantityFor(product)} label="Liczba sztuk" onChange={(quantity) => set({ quantity })} />
                        </div>
                    )}

                    {product.kind === "apparel" && tier && (
                        <div>
                            <ul className="grid grid-cols-3 overflow-hidden rounded-2xl border border-shop-line text-center">
                                {product.tiers.map((t, i) => {
                                    const on = t.from === tier.current.from;
                                    return (
                                        <li key={t.from} className={`px-2 py-3 ${i ? "border-l border-shop-line" : ""} ${on ? "bg-[#29260f]" : ""}`}>
                                            <span className="block text-sm">{tierLabel(t.from, product.tiers[i + 1]?.from)}</span>
                                            <strong className={on ? "text-gold" : "text-white"}>{formatGrosze(t.unit)}/szt.</strong>
                                        </li>
                                    );
                                })}
                            </ul>
                            <p className="mt-2 text-sm text-shop-mute" aria-live="polite">
                                {tier.next && pieces > 0 && tier.next.from - pieces <= 3
                                    ? `Dołóż ${tier.next.from - pieces} szt., a każda będzie po ${formatGrosze(tier.next.unit)}.`
                                    : "Rozmiary i kolory tego samego produktu liczą się razem."}
                            </p>
                        </div>
                    )}
                </div>

                <div ref={buyRef} className="mt-7 flex flex-col gap-3 sm:flex-row">
                    {product.kind === "quote" ? (
                        <>
                            <a href={whatsappLink(null, product.whatsapp)} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} flex-1`}>
                                <MessageCircle size={18} aria-hidden="true" /> Wyślij logo do wyceny
                            </a>
                            <Link href={`${TEAM_PATH}#zapytanie`} className={btnGhost}>Napisz przez formularz</Link>
                        </>
                    ) : (
                        <>
                            <button type="button" onClick={add} disabled={busy} className={`${btnPrimary} flex-1`}>
                                <ShoppingCart size={18} aria-hidden="true" /> {buyLabel}
                            </button>
                            {product.kind === "print" || product.kind === "unit" ? (
                                <a href={whatsappLink(null, `Dzień dobry, mam pytanie o produkt: ${product.name}. `)} target="_blank" rel="noopener noreferrer" className={btnGhost}>Mam pytanie</a>
                            ) : (
                                <Link href={TEAM_PATH} className={btnGhost}>Zamów dla ekipy</Link>
                            )}
                        </>
                    )}
                </div>
                {product.kind !== "quote" && (
                    <p className="mt-4 text-sm leading-relaxed text-shop-mute">
                        {CANCEL_LINE}{(!needsFile || product.kind === "bundle") && ` ${CANCEL_DESIGN_LINE}`}
                    </p>
                )}
            </div>

            {product.kind !== "quote" && stuck && (
                <div className="fixed inset-x-0 bottom-0 z-40 border-t border-shop-line bg-shop-bg/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:hidden">
                    <button type="button" onClick={add} disabled={busy} className={`${btnPrimary} w-full`}>
                        <ShoppingCart size={18} aria-hidden="true" /> {buyLabel}
                    </button>
                </div>
            )}

            {product.kind === "apparel" && (
                <TextDesigner
                    open={designing}
                    onClose={() => setDesigning(false)}
                    garmentHex={garmentColor(c.color)?.hex ?? "#1a1a19"}
                    light={light}
                    onReady={(file, uploaded) => {
                        // Nowa wersja napisu zastępuje poprzednią, pliki wgrane ręcznie zostają.
                        setFiles((old) => [uploaded, ...old.filter((f) => f.path !== design?.path)].slice(0, ORDER_FILE_MAX_COUNT));
                        setDesign({ path: uploaded.path, light });
                        void showOnGarment([file]);
                    }}
                />
            )}

            {product.kind === "apparel" && (
                <ShopDialog open={sizesOpen} onClose={() => setSizesOpen(false)} title="Tabela rozmiarów">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="text-sm text-shop-mute">
                                <th scope="col" className="py-2 font-normal">Rozmiar</th>
                                <th scope="col" className="py-2 font-normal">Szerokość</th>
                                <th scope="col" className="py-2 font-normal">Długość</th>
                            </tr>
                        </thead>
                        <tbody>
                            {SIZE_TABLES[product.garment].map((r) => (
                                <tr key={r.size} className="border-t border-shop-line">
                                    <th scope="row" className="py-2.5 text-white">{r.size}</th>
                                    <td className="py-2.5">{r.a} cm</td>
                                    <td className="py-2.5">{r.b} cm</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <p className="mt-4 text-sm leading-relaxed">
                        Wymiary są orientacyjne, na płasko: szerokość pod pachami i długość od ramienia. Zmierz koszulkę, którą lubisz, i porównaj.
                        {product.garment === "koszulka" && " Wymiary 3XL do 5XL podam przed drukiem."}
                    </p>
                </ShopDialog>
            )}

            <ShopDialog open={added} onClose={() => setAdded(false)} title="Dodane do koszyka">
                <p className="leading-relaxed">
                    {product.name}{total !== null && <>, <strong className="text-gold">{formatGrosze(total)}</strong></>}.
                    {needsFile && files.length === 0 && " Plik możesz dodać w koszyku albo dosłać po zamówieniu."}
                </p>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <Link href={CART_PATH} className={`${btnPrimary} flex-1`}>Przejdź do koszyka</Link>
                    <button type="button" onClick={() => setAdded(false)} className={`${btnGhost} flex-1`}>Kupuję dalej</button>
                </div>
            </ShopDialog>
        </div>
    );
}

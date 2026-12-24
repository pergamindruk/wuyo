"use client";

// "use client": napis rysuje się na canvasie przy każdej zmianie, a gotowy plik idzie do zamówienia jak wgrany wzór.

import { useEffect, useRef, useState } from "react";
import { uploadOrderFile, type UploadedFile } from "@/components/print/OrderFileUpload";
import { ColorSwatch, OptionGroup, RadioTile, TextField } from "@/components/shop/fields";
import { ShopDialog } from "@/components/shop/ShopDialog";
import { btnPrimary } from "@/components/shop/styles";
import { ACCENTS, TEXT_TEMPLATES, canvasToFile, drawDesign, inkFor } from "@/lib/shop/text-design";

interface Props {
    open: boolean;
    onClose: () => void;
    garmentHex: string;
    light: boolean;
    onReady: (file: File, uploaded: UploadedFile) => void;
}

export function TextDesigner({ open, onClose, garmentHex, light, onReady }: Props) {
    const [id, setId] = useState(TEXT_TEMPLATES[0].id);
    const [texts, setTexts] = useState<Record<string, string[]>>({});
    const [accentId, setAccentId] = useState<string>(ACCENTS[0].id);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const preview = useRef<HTMLCanvasElement>(null);

    const template = TEXT_TEMPLATES.find((t) => t.id === id) ?? TEXT_TEMPLATES[0];
    const values = texts[id] ?? template.fields.map((f) => f.value);
    const ink = inkFor(light);
    const accent = ACCENTS.find((a) => a.id === accentId)?.hex || ink;
    const key = values.join("\n");

    useEffect(() => {
        if (!open) return;
        let stale = false;
        // Krótka przerwa, żeby nie rysować pełnego pliku przy każdej literze.
        const timer = setTimeout(async () => {
            const full = await drawDesign(template, key.split("\n"), ink, accent).catch(() => null);
            const el = preview.current;
            const ctx = el?.getContext("2d");
            if (stale || !el || !ctx) return;
            ctx.clearRect(0, 0, el.width, el.height);
            if (!full) return;
            const k = Math.min((el.width * 0.86) / full.width, (el.height * 0.86) / full.height);
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(full, (el.width - full.width * k) / 2, (el.height - full.height * k) / 2, full.width * k, full.height * k);
        }, 120);
        return () => {
            stale = true;
            clearTimeout(timer);
        };
    }, [open, template, key, ink, accent]);

    async function use() {
        setBusy(true);
        setError(null);
        try {
            const canvas = await drawDesign(template, values, ink, accent);
            if (!canvas) throw new Error("Wpisz tekst.");
            const file = await canvasToFile(canvas, `napis-${template.id}.png`);
            onReady(file, await uploadOrderFile(file));
            onClose();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Nie udało się zapisać wzoru.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <ShopDialog open={open} onClose={onClose} title="Zrób napis">
            <div className="rounded-2xl border border-shop-line" style={{ backgroundColor: garmentHex }}>
                <canvas ref={preview} width={960} height={720} className="block w-full" role="img" aria-label={`Podgląd napisu: ${values.filter(Boolean).join(", ")}`} />
            </div>
            <div className="mt-5 grid gap-5">
                <OptionGroup legend="Układ">
                    <div className="flex flex-wrap gap-2">
                        {TEXT_TEMPLATES.map((t) => <RadioTile key={t.id} name="uklad" value={t.id} checked={t.id === id} onChange={setId} className="font-bold">{t.name}</RadioTile>)}
                    </div>
                </OptionGroup>
                {template.fields.map((f, i) => (
                    <TextField
                        key={`${id}-${f.label}`}
                        id={`napis-${id}-${i}`}
                        label={f.label}
                        value={values[i]}
                        maxLength={f.max}
                        autoComplete="off"
                        onValue={(v) => setTexts((all) => ({ ...all, [id]: values.map((x, n) => (n === i ? v : x)) }))}
                    />
                ))}
                <OptionGroup legend="Drugi kolor" value={ACCENTS.find((a) => a.id === accentId)?.label}>
                    <div className="flex flex-wrap gap-2">
                        {ACCENTS.map((a) => <ColorSwatch key={a.id} name="dodatek" value={a.id} label={a.label} hex={a.hex || ink} checked={a.id === accentId} onChange={setAccentId} />)}
                    </div>
                </OptionGroup>
                {error && <p role="alert" className="text-sm font-bold text-red-300">{error}</p>}
                <button type="button" onClick={use} disabled={busy} className={`${btnPrimary} w-full`}>{busy ? "Zapisuję wzór…" : "Użyj tego napisu"}</button>
                <p className="text-sm text-shop-mute">Bez dopłaty. Przed drukiem i tak dostaniesz podgląd do akceptacji.</p>
            </div>
        </ShopDialog>
    );
}

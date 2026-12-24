"use client";

// "use client": wybór pliku, pasek postępu i wysyłka prosto do prywatnego bucketu przez jednorazowy link.

import { useRef, useState } from "react";
import { FileUp, Loader2, Paperclip, RefreshCw, X } from "lucide-react";
import {
    ORDER_FILE_ACCEPT,
    ORDER_FILE_MAX_COUNT,
    formatFileSize,
    orderFileError,
} from "@/lib/print-order";

export type UploadedFile = { path: string; name: string; size: number };

type Row = {
    key: string;
    name: string;
    size: number;
    state: "up" | "ok" | "err";
    progress: number;
    path?: string;
    error?: string;
};

/** PUT na podpisany link Supabase przez XHR, bo fetch nie daje postępu wysyłki. Ten sam format co uploadToSignedUrl z SDK. */
export function putWithProgress(url: string, file: File, onProgress: (p: number) => void): Promise<void> {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", url);
        xhr.setRequestHeader("x-upsert", "false");
        xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(String(xhr.status))));
        xhr.onerror = () => reject(new Error("network"));
        const form = new FormData();
        form.append("cacheControl", "3600");
        form.append("", file);
        xhr.send(form);
    });
}

/** Wysyła jeden plik do prywatnego bucketu. Rzuca z komunikatem dla klienta. */
export async function uploadOrderFile(file: File, onProgress: (p: number) => void = () => {}): Promise<UploadedFile> {
    const problem = orderFileError(file.name, file.size, file.type);
    if (problem) throw new Error(problem);
    const lost = "Wysyłka przerwana. Sprawdź internet i spróbuj jeszcze raz.";
    const res = await fetch("/api/order/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: file.name, size: file.size, type: file.type }),
    }).catch(() => { throw new Error(lost); });
    const j = (await res.json().catch(() => ({}))) as { path?: string; signedUrl?: string; error?: string };
    if (!res.ok || !j.path || !j.signedUrl) throw new Error(j.error ?? "Nie udało się wysłać. Spróbuj jeszcze raz.");
    await putWithProgress(j.signedUrl, file, onProgress).catch(() => { throw new Error(lost); });
    return { path: j.path, name: file.name, size: file.size };
}

interface Props {
    files: UploadedFile[];
    onChange: (files: UploadedFile[]) => void;
    onBusyChange: (busy: boolean) => void;
    required: boolean;
    error?: string;
    /** Wywoływane od razu po wyborze, przed wysyłką: sklep pokazuje z tego podgląd na ubraniu. */
    onPicked?: (files: File[]) => void;
    label?: string;
    /** Dopisek przy etykiecie pliku nieobowiązkowego. */
    note?: string;
    /** Przedrostek id, gdy na stronie jest więcej niż jedno pole. */
    id?: string;
}

export function OrderFileUpload({
    files,
    onChange,
    onBusyChange,
    required,
    error,
    onPicked,
    label = "Plik z projektem",
    note = "(opcjonalnie, np. logo albo inspiracja)",
    id = "order-files",
}: Props) {
    const input = useRef<HTMLInputElement>(null);
    const [rows, setRows] = useState<Row[]>([]);
    const replaceKey = useRef<string | null>(null);
    const filesRef = useRef(files);
    filesRef.current = files;

    const patch = (key: string, p: Partial<Row>) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...p } : x)));

    async function uploadOne(file: File, key: string) {
        try {
            const sent = await uploadOrderFile(file, (p) => patch(key, { progress: p }));
            // Wysłany plik żyje już tylko w `files` (stan rodzica), więc przetrwa zamknięcie szuflady.
            setRows((r) => r.filter((x) => x.key !== key));
            const next = [...filesRef.current, sent];
            filesRef.current = next;
            onChange(next);
        } catch (e) {
            patch(key, { state: "err", error: e instanceof Error ? e.message : "Nie udało się wysłać. Spróbuj jeszcze raz." });
        }
    }

    async function pick(list: FileList | null) {
        if (!list?.length) return;
        const toReplace = replaceKey.current;
        replaceKey.current = null;
        if (toReplace) removeEntry(toReplace);
        const free = ORDER_FILE_MAX_COUNT - filesRef.current.length - rows.filter((r) => r.state === "up").length;
        const picked = Array.from(list).slice(0, Math.max(0, free));
        if (picked.length === 0) return;
        onPicked?.(picked);
        const added = picked.map((f) => ({
            key: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            name: f.name,
            size: f.size,
            state: "up" as const,
            progress: 0,
        }));
        setRows((r) => [...r, ...added]);
        onBusyChange(true);
        await Promise.all(picked.map((f, i) => uploadOne(f, added[i].key)));
        onBusyChange(false);
    }

    /** key = ścieżka wysłanego pliku albo klucz wiersza z błędem. */
    function removeEntry(key: string) {
        setRows((r) => r.filter((x) => x.key !== key));
        if (filesRef.current.some((f) => f.path === key)) {
            const next = filesRef.current.filter((f) => f.path !== key);
            filesRef.current = next;
            onChange(next);
        }
    }

    function replace(key: string) {
        replaceKey.current = key;
        input.current?.click();
    }

    const canAdd = files.length + rows.filter((r) => r.state === "up").length < ORDER_FILE_MAX_COUNT;

    return (
        <div>
            <p className="text-white/60 text-xs mb-1.5" id={`${id}-label`}>
                {label} {required ? <span className="text-[#ffeb52]">*</span> : <span className="text-white/50">{note}</span>}
            </p>
            {canAdd && (
                <button
                    type="button"
                    id={id}
                    onClick={() => input.current?.click()}
                    aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
                    aria-invalid={error ? true : undefined}
                    className={`w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-4 text-sm font-semibold text-white transition-colors ${
                        error ? "border-red-500/60" : "border-white/15 hover:border-[#ffeb52]/50"
                    }`}
                >
                    <FileUp size={18} className="text-[#ffeb52]" aria-hidden="true" />
                    {files.length ? "Dodaj kolejny plik" : "Wybierz plik"}
                </button>
            )}
            <input
                ref={input}
                type="file"
                accept={ORDER_FILE_ACCEPT}
                multiple
                className="hidden"
                aria-labelledby={`${id}-label`}
                onChange={(e) => {
                    pick(e.target.files);
                    e.target.value = "";
                }}
            />
            <p id={`${id}-hint`} className="text-white/50 text-xs mt-1.5">
                PDF, PNG, JPG albo TIFF, do 25 MB, najwyżej {ORDER_FILE_MAX_COUNT} plików. Większy plik albo kłopot z wysyłką?
                Wyślij go na <a href="mailto:kontakt@wuyo.pl" className="underline">kontakt@wuyo.pl</a> albo przez{" "}
                <a href="https://wa.me/48725182053" target="_blank" rel="noopener noreferrer" className="underline">WhatsApp</a>.
            </p>

            {(rows.length > 0 || files.length > 0) && (
                <ul className="mt-3 space-y-2" aria-live="polite">
                    {[
                        ...files.map((f): Row => ({ key: f.path, name: f.name, size: f.size, state: "ok", progress: 100, path: f.path })),
                        ...rows,
                    ].map((r) => (
                        <li key={r.key} className="bg-white/5 rounded-xl px-3 py-2">
                            <div className="flex items-center gap-2">
                                {r.state === "up" ? (
                                    <Loader2 size={16} className="animate-spin text-[#ffeb52] shrink-0" aria-hidden="true" />
                                ) : (
                                    <Paperclip size={16} className={`shrink-0 ${r.state === "err" ? "text-red-400" : "text-green-400"}`} aria-hidden="true" />
                                )}
                                <div className="flex-1 min-w-0">
                                    <p className="text-white text-sm truncate">{r.name}</p>
                                    <p className={`text-xs ${r.state === "err" ? "text-red-400" : "text-white/50"}`}>
                                        {r.state === "err" ? r.error : r.state === "up" ? `Wysyłam… ${r.progress}%` : `${formatFileSize(r.size)}, wysłany`}
                                    </p>
                                </div>
                                {r.state !== "up" && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => replace(r.key)}
                                            className="w-11 h-11 flex items-center justify-center rounded-lg text-white/60 hover:text-white hover:bg-white/5"
                                            aria-label={`Podmień plik ${r.name}`}
                                        >
                                            <RefreshCw size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => removeEntry(r.key)}
                                            className="w-11 h-11 flex items-center justify-center rounded-lg text-white/60 hover:text-white hover:bg-white/5"
                                            aria-label={`Usuń plik ${r.name}`}
                                        >
                                            <X size={16} />
                                        </button>
                                    </>
                                )}
                            </div>
                            {r.state === "up" && (
                                <div
                                    className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden"
                                    role="progressbar"
                                    aria-valuenow={r.progress}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-label={`Wysyłanie ${r.name}`}
                                >
                                    <div className="h-full bg-[#ffeb52] transition-[width]" style={{ width: `${r.progress}%` }} />
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}
            {error && (
                <p id={`${id}-error`} className="text-red-400 text-xs mt-1.5" role="alert">
                    {error}
                </p>
            )}
        </div>
    );
}

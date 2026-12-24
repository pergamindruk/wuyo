"use client";

// Przełącznik „Mam gotowy plik” / „Potrzebuję projektu” w cenniku druku.
// "use client", bo trzyma wybrany tryb; obie kolumny cen są też w HTML (dla Google i bez JS),
// przełącznik tylko wyróżnia jedną z nich.

import { useState } from "react";
import { FileCheck2, PenTool } from "lucide-react";
import { formatPln, type PrintRow } from "@/data/offer";

type Mode = "file" | "design";

export function PrintModeSwitch({ rows }: { rows: PrintRow[] }) {
    const [mode, setMode] = useState<Mode>("design");

    const options: { id: Mode; label: string; sub: string; Icon: typeof FileCheck2 }[] = [
        { id: "file", label: "Mam gotowy plik", sub: "płacisz za sam druk", Icon: FileCheck2 },
        { id: "design", label: "Potrzebuję projektu", sub: "projekt + druk, plik zostaje u Ciebie", Icon: PenTool },
    ];

    return (
        <div>
            <div role="tablist" aria-label="Rodzaj zamówienia" className="relative grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-navy-dark/80 p-1 mb-6">
                <span
                    aria-hidden
                    className="absolute top-1 bottom-1 left-1 w-[calc(50%-0.375rem)] rounded-xl bg-gold shadow-[0_0_25px_rgba(255,235,82,0.35)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none"
                    style={{ transform: mode === "design" ? "translateX(calc(100% + 0.25rem))" : "translateX(0)" }}
                />
                {options.map(({ id, label, sub, Icon }) => {
                    const active = mode === id;
                    return (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setMode(id)}
                            className={`relative z-10 flex flex-col items-center gap-0.5 rounded-xl px-3 py-3 text-center transition-colors duration-300 ${active ? "text-navy" : "text-white/70 hover:text-white"}`}
                        >
                            <span className="inline-flex items-center gap-2 font-bold text-sm md:text-base">
                                <Icon size={17} aria-hidden className={`transition-transform duration-300 ${active ? "scale-110" : ""}`} />
                                {label}
                            </span>
                            <span className={`text-[11px] md:text-xs ${active ? "text-navy/70" : "text-white/60"}`}>{sub}</span>
                        </button>
                    );
                })}
            </div>

            <div className="rounded-2xl border border-white/10 bg-navy-dark/80 overflow-hidden">
                <table className="w-full text-sm">
                    <caption className="sr-only">Ceny druku: sam druk z gotowego pliku i projekt z drukiem</caption>
                    <thead>
                        <tr className="text-left text-white/50 text-xs uppercase tracking-wider">
                            <th scope="col" className="px-4 md:px-5 py-3 font-bold">Produkt</th>
                            <th scope="col" className="px-2 py-3 font-bold">Nakład</th>
                            <th scope="col" className={`px-2 py-3 font-bold text-right transition-colors ${mode === "file" ? "text-gold" : ""}`}>Sam druk</th>
                            <th scope="col" className={`px-4 md:px-5 py-3 font-bold text-right transition-colors ${mode === "design" ? "text-gold" : ""}`}>Z projektem</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {rows.map((r) => (
                            <tr key={`${r.name}-${r.qty}`} className="hover:bg-white/5 transition-colors">
                                <td className="px-4 md:px-5 py-3 text-white/80">{r.name}</td>
                                <td className="px-2 py-3 text-white/55 whitespace-nowrap">{r.qty}</td>
                                <td className={`px-2 py-3 text-right whitespace-nowrap transition-all duration-300 ${mode === "file" ? "text-gold font-bold" : "text-white/60"}`}>{formatPln(r.fileOnly)}</td>
                                <td className={`px-4 md:px-5 py-3 text-right whitespace-nowrap transition-all duration-300 ${mode === "design" ? "text-gold font-bold" : "text-white/60"}`}>{formatPln(r.withDesign)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

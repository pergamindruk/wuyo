"use client";

// "use client": filtr działów bez przeładowania. Kafle renderuje serwer i przekazuje gotowe.

import { useState, type ReactNode } from "react";

export type FilterItem = { id: string; categories: string[]; card: ReactNode };

function countLabel(n: number): string {
    const last = n % 10;
    const teens = n % 100 >= 12 && n % 100 <= 14;
    return `${n} ${n === 1 ? "produkt" : last >= 2 && last <= 4 && !teens ? "produkty" : "produktów"}`;
}

export function ProductFilter({ items, categories, last }: { items: FilterItem[]; categories: { id: string; label: string }[]; /** Kafel na końcu pełnej listy. */ last?: ReactNode }) {
    const [active, setActive] = useState<string | null>(null);
    const visible = active ? items.filter((i) => i.categories.includes(active)) : items;
    const pills = [{ id: null, label: "Wszystkie" }, ...categories];

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div role="group" aria-label="Pokaż dział" className="flex flex-wrap gap-2">
                    {pills.map((p) => {
                        const on = p.id === active;
                        return (
                            <button
                                key={p.label}
                                type="button"
                                aria-pressed={on}
                                onClick={() => setActive(p.id)}
                                className={`min-h-[44px] rounded-full border px-5 text-[15px] font-bold transition-colors ${
                                    on ? "border-gold bg-gold text-navy-dark" : "border-shop-line bg-shop-card text-shop-text hover:border-gold/50 hover:text-white"
                                }`}
                            >
                                {p.label}
                            </button>
                        );
                    })}
                </div>
                <p className="text-sm text-shop-mute" aria-live="polite">Wyświetlono: {countLabel(visible.length)}</p>
            </div>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((i) => (
                    <li key={i.id} hidden={!visible.includes(i)}>{i.card}</li>
                ))}
                {last && <li hidden={active !== null} className="lg:col-span-2">{last}</li>}
            </ul>
        </>
    );
}

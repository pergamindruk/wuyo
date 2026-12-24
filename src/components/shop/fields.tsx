"use client";

// "use client": kontrolowane pola sklepu (wybór opcji, liczba sztuk, pola tekstowe).

import type { InputHTMLAttributes, ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { input as inputClass } from "@/components/shop/styles";

export function OptionGroup({ legend, value, aside, error, children }: { legend: string; value?: string; aside?: ReactNode; error?: string; children: ReactNode }) {
    return (
        <fieldset className="min-w-0">
            <legend className="float-left mb-3 pr-3 text-[15px] text-shop-text">
                {legend}
                {value && <>: <strong className="text-white">{value}</strong></>}
            </legend>
            {aside && <div className="float-right">{aside}</div>}
            <div className="clear-both">{children}</div>
            {error && <p role="alert" className="mt-2 text-sm font-bold text-red-300">{error}</p>}
        </fieldset>
    );
}

interface RadioProps {
    name: string;
    value: string;
    checked: boolean;
    onChange: (value: string) => void;
    children: ReactNode;
    className?: string;
}

const FOCUS = "peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold";

/** Pigułka albo kafel wyboru na prawdziwym input radio, więc działa klawiaturą i czytnikiem. */
export function RadioTile({ name, value, checked, onChange, children, className = "" }: RadioProps) {
    return (
        <label className="relative block cursor-pointer">
            <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="peer sr-only" />
            <span
                className={`flex min-h-[48px] items-center rounded-2xl border px-4 text-[15px] transition-colors ${FOCUS} ${
                    checked ? "border-gold bg-gold text-navy-dark" : "border-shop-line bg-shop-raised text-white hover:border-gold/50"
                } ${className}`}
            >
                {children}
            </span>
        </label>
    );
}

export function ColorSwatch({ name, value, checked, onChange, label, hex }: Omit<RadioProps, "children" | "className"> & { label: string; hex: string }) {
    return (
        <label className="relative block cursor-pointer" title={label}>
            <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="peer sr-only" aria-label={label} />
            <span className={`block rounded-full border-2 p-[3px] transition-colors ${FOCUS} ${checked ? "border-gold" : "border-transparent hover:border-white/40"}`}>
                <span className="block h-10 w-10 rounded-full border border-white/25" style={{ backgroundColor: hex }} />
            </span>
        </label>
    );
}

export function CheckTile({ checked, onChange, title, hint, price }: { checked: boolean; onChange: (v: boolean) => void; title: string; hint?: string; price?: string }) {
    return (
        <label className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 transition-colors ${checked ? "border-gold bg-[#29260f]" : "border-shop-line bg-shop-raised hover:border-gold/50"}`}>
            <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 shrink-0 accent-[#ffeb52]" />
            <span className="flex-1 text-[15px] leading-snug text-white">
                {title}
                {hint && <span className="block text-sm text-shop-mute">{hint}</span>}
            </span>
            {price && <span className="whitespace-nowrap text-sm font-bold text-gold">{price}</span>}
        </label>
    );
}

export function QuantityStepper({ value, onChange, min = 1, max, label, small = false }: { value: number; onChange: (n: number) => void; min?: number; max: number; label: string; small?: boolean }) {
    const set = (n: number) => onChange(Math.min(max, Math.max(min, Number.isFinite(n) ? Math.trunc(n) : min)));
    const btn = `flex shrink-0 items-center justify-center rounded-full border border-shop-line bg-shop-bg text-white transition-colors hover:border-gold hover:text-gold disabled:opacity-40 disabled:hover:border-shop-line disabled:hover:text-white ${small ? "h-10 w-10" : "h-11 w-11"}`;
    return (
        <div role="group" aria-label={label} className="inline-flex items-center gap-1.5">
            <button type="button" className={btn} onClick={() => set(value - 1)} disabled={value <= min} aria-label={`Mniej: ${label}`}><Minus size={16} /></button>
            <input
                type="text"
                inputMode="numeric"
                value={value}
                onChange={(e) => set(Number(e.target.value.replace(/\D/g, "")))}
                onFocus={(e) => e.target.select()}
                aria-label={label}
                className="h-11 w-12 rounded-xl border-0 bg-transparent text-center text-base font-bold text-white"
            />
            <button type="button" className={btn} onClick={() => set(value + 1)} disabled={value >= max} aria-label={`Więcej: ${label}`}><Plus size={16} /></button>
        </div>
    );
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "id"> & { id: string; label: string; error?: string; hint?: ReactNode; onValue: (v: string) => void };

export function TextField({ id, label, error, hint, onValue, className = "", ...rest }: FieldProps) {
    const described = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ");
    return (
        <div className={className}>
            <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-white">{label}</label>
            <input
                id={id}
                className={`${inputClass} ${error ? "border-red-400" : "border-shop-line"}`}
                aria-invalid={error ? true : undefined}
                aria-describedby={described || undefined}
                onChange={(e) => onValue(e.target.value)}
                {...rest}
            />
            {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-shop-mute">{hint}</p>}
            {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm font-bold text-red-300">{error}</p>}
        </div>
    );
}

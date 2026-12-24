import Link from "next/link";
import { Check } from "lucide-react";
import { CART_PATH, DELIVERY_PATH } from "@/lib/shop/config";

const STEPS = [
    { label: "Koszyk", href: CART_PATH },
    { label: "Dostawa", href: DELIVERY_PATH },
    { label: "Płatność", href: null },
];

/** Pasek kroków. Do zrobionych kroków można wrócić. */
export function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
    return (
        <nav aria-label="Kroki zamówienia" className="pt-7">
            <ol className="mx-auto flex max-w-lg items-start justify-between">
                {STEPS.map((s, i) => {
                    const n = i + 1;
                    const done = n < current;
                    const on = n === current;
                    const dot = (
                        <>
                            <span className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm font-bold ${on ? "border-gold bg-gold text-navy-dark" : done ? "border-gold text-gold" : "border-shop-line bg-shop-card text-shop-mute"}`}>
                                {done ? <Check size={17} aria-hidden="true" /> : n}
                            </span>
                            <span className={`mt-2 text-sm ${on ? "font-bold text-gold" : done ? "text-white" : "text-shop-mute"}`}>{s.label}</span>
                        </>
                    );
                    return (
                        <li key={s.label} aria-current={on ? "step" : undefined} className="flex w-24 flex-col items-center text-center">
                            {done && s.href ? <Link href={s.href} className="flex flex-col items-center">{dot}</Link> : dot}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

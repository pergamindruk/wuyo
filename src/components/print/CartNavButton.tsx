"use client";

// "use client": licznik czyta koszyk z localStorage; na /druk klik otwiera szufladę bez przeładowania.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { useCart, CART_OPEN_EVENT } from "@/lib/cart-store";

const CART_PAGE = "/druk";

/** Ikona koszyka w menu. Widoczna tylko, gdy w koszyku coś jest. */
export function CartNavButton() {
    const items = useCart();
    const pathname = usePathname();
    if (items.length === 0) return null;
    const n = items.length;
    const label = `Koszyk: ${n} ${n === 1 ? "pozycja" : n < 5 ? "pozycje" : "pozycji"}`;

    return (
        <Link
            href={`${CART_PAGE}#koszyk`}
            onClick={(e) => {
                if (pathname === CART_PAGE) {
                    e.preventDefault();
                    window.dispatchEvent(new Event(CART_OPEN_EVENT));
                }
            }}
            aria-label={label}
            title={label}
            className="relative inline-flex items-center justify-center w-11 h-11 rounded-full text-white hover:text-gold hover:bg-white/5 transition-colors"
        >
            <ShoppingCart size={22} aria-hidden="true" />
            <span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-[#ffeb52] text-[#1c1b17] text-[11px] font-bold leading-5 text-center">
                {n}
            </span>
        </Link>
    );
}

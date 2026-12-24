"use client";

// "use client": licznik czyta koszyk z localStorage; na /druk klik otwiera szufladę bez przeładowania.

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { useCart, CART_OPEN_EVENT } from "@/lib/cart-store";
import { importLegacyCart, useShopCart } from "@/lib/shop/cart";
import { CART_PATH, SHOP_HOME, SHOP_LAUNCHED } from "@/lib/shop/config";

const CART_PAGE = "/druk";

/** Ikona koszyka w menu. Poza sklepem widoczna tylko, gdy w koszyku coś jest. Na /sklep zawsze jego koszyk. */
export function CartNavButton() {
    const inShop = usePathname().startsWith(SHOP_HOME);
    return SHOP_LAUNCHED || inShop ? <ShopCartIcon always={inShop} /> : <PrintCartIcon />;
}

function ShopCartIcon({ always }: { always: boolean }) {
    const n = useShopCart().length;
    useEffect(() => {
        if (SHOP_LAUNCHED) importLegacyCart();
    }, []);
    return n === 0 && !always ? null : <CartIcon n={n} href={CART_PATH} />;
}

function PrintCartIcon() {
    const n = useCart().length;
    const pathname = usePathname();
    if (n === 0) return null;
    return (
        <CartIcon
            n={n}
            href={`${CART_PAGE}#koszyk`}
            onClick={(e) => {
                if (pathname === CART_PAGE) {
                    e.preventDefault();
                    window.dispatchEvent(new Event(CART_OPEN_EVENT));
                }
            }}
        />
    );
}

function CartIcon({ n, href, onClick }: { n: number; href: string; onClick?: React.MouseEventHandler<HTMLAnchorElement> }) {
    const label = n === 0 ? "Koszyk, pusty" : `Koszyk: ${n} ${n === 1 ? "pozycja" : n < 5 ? "pozycje" : "pozycji"}`;

    return (
        <Link
            href={href}
            onClick={onClick}
            aria-label={label}
            title={label}
            className="relative inline-flex items-center justify-center w-11 h-11 rounded-full text-white hover:text-gold hover:bg-white/5 transition-colors"
        >
            <ShoppingCart size={22} aria-hidden="true" />
            {n > 0 && (<span className="absolute -top-0.5 -right-0.5 min-w-[20px] h-5 px-1 rounded-full bg-[#ffeb52] text-[#1c1b17] text-[11px] font-bold leading-5 text-center">
                {n}
            </span>)}
        </Link>
    );
}

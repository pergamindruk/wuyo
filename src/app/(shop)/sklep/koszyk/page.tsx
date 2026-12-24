import type { Metadata } from "next";
import { CartView } from "@/components/shop/CartView";
import { CheckoutSteps } from "@/components/shop/CheckoutSteps";
import { wrap } from "@/components/shop/styles";
import { promoCodes } from "@/lib/shop/promo";

export const metadata: Metadata = { title: "Koszyk", robots: { index: false, follow: false } };

// Kody rabatowe czytane przy wejściu, a nie przy budowaniu strony, tak samo jak w API.
export const dynamic = "force-dynamic";

export default function CartPage() {
    return (
        <div className={wrap}>
            <CheckoutSteps current={1} />
            <CartView promoEnabled={promoCodes().size > 0} />
        </div>
    );
}

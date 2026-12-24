import type { Metadata } from "next";
import { CartView } from "@/components/shop/CartView";
import { CheckoutSteps } from "@/components/shop/CheckoutSteps";
import { wrap } from "@/components/shop/styles";

export const metadata: Metadata = { title: "Koszyk", robots: { index: false, follow: false } };

export default function CartPage() {
    return (
        <div className={wrap}>
            <CheckoutSteps current={1} />
            <CartView />
        </div>
    );
}

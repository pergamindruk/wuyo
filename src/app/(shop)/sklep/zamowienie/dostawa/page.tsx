import type { Metadata } from "next";
import { CheckoutSteps } from "@/components/shop/CheckoutSteps";
import { DeliveryForm } from "@/components/shop/DeliveryForm";
import { wrap } from "@/components/shop/styles";

export const metadata: Metadata = { title: "Dane i dostawa", robots: { index: false, follow: false } };

export default function DeliveryPage() {
    return (
        <div className={wrap}>
            <CheckoutSteps current={2} />
            <DeliveryForm />
        </div>
    );
}

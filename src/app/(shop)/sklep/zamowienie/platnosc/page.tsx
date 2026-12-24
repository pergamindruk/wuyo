import type { Metadata } from "next";
import { CheckoutSteps } from "@/components/shop/CheckoutSteps";
import { PaymentForm } from "@/components/shop/PaymentForm";
import { wrap } from "@/components/shop/styles";
import { paynowConfigured } from "@/lib/paynow";
import { shopDemo } from "@/lib/shop/config";

export const metadata: Metadata = { title: "Płatność", robots: { index: false, follow: false } };

// Klucze Paynow czytane przy wejściu, a nie przy budowaniu strony, tak samo jak w API.
export const dynamic = "force-dynamic";

export default function PaymentPage() {
    return (
        <div className={wrap}>
            <CheckoutSteps current={3} />
            {/* Bez kluczy Paynow sklep przyjmuje zamówienia, a link do płatności idzie mailem. */}
            <PaymentForm online={shopDemo() || paynowConfigured()} />
        </div>
    );
}

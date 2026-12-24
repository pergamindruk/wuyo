import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderConfirmation } from "@/components/shop/OrderConfirmation";
import { wrap } from "@/components/shop/styles";

export const metadata: Metadata = { title: "Zamówienie przyjęte", robots: { index: false, follow: false } };

export default function ConfirmationPage() {
    return (
        <div className={wrap}>
            <Suspense fallback={<p className="py-24 text-center" role="status">Wczytuję zamówienie…</p>}>
                <OrderConfirmation />
            </Suspense>
        </div>
    );
}

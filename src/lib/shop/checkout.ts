import { isValidNip, isValidPhone, validateDelivery } from "@/lib/print-order";
import type { CheckoutForm } from "@/lib/shop/cart";
import { shopDeliveryPrice } from "@/lib/shop/delivery";
import type { LineInput } from "@/lib/shop/pricing";

export type CheckoutErrors = Partial<Record<"name" | "email" | "phone" | "company" | "nip" | "fulfillment" | "paczkomat" | "street" | "postCode" | "city", string>>;

/** Te same zasady sprawdza potem serwer. Kolejność kluczy = kolejność pól, żeby fokus szedł do pierwszego błędu. */
export function checkoutErrors(f: CheckoutForm, lines: LineInput[], itemsTotal: number): CheckoutErrors {
    const e: CheckoutErrors = {};
    if (!f.name.trim()) e.name = "Podaj imię i nazwisko.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Podaj adres e-mail, na przykład anna@firma.pl.";
    if (!isValidPhone(f.phone)) e.phone = "Podaj numer telefonu, na przykład 600 100 200.";
    if (f.invoiceKind === "firma") {
        if (!f.company.trim()) e.company = "Podaj nazwę firmy.";
        if (!isValidNip(f.nip)) e.nip = "Sprawdź NIP, cyfra kontrolna się nie zgadza.";
    }
    if (shopDeliveryPrice(f.fulfillment, lines, itemsTotal) === null) e.fulfillment = "Wybierz sposób dostawy.";
    else Object.assign(e, validateDelivery(f.fulfillment, f));
    return e;
}

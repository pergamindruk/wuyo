import { getProduct } from "@/data/shop/products";
import { FREE_DELIVERY_FROM_GROSZE } from "@/lib/shop/config";
import type { LineInput } from "@/lib/shop/pricing";
import { FULFILLMENT_OPTIONS, KURIER_C_GROSZE, PACZKOMAT_B_GROSZE, type FulfillmentId } from "@/lib/print-order";

/**
 * Dostawa liczona z góry, bo klient płaci od razu i nie ma już kiedy poprawić kwoty.
 * Objętość w punktach: koszulka 1, bluza 3, druk 1. Do 6 punktów paczka mieści się w gabarycie A,
 * powyżej idzie większa, a powyżej 24 Paczkomat odpada i zostaje kurier albo odbiór.
 */
const SMALL_PARCEL_MAX = 6;
const LOCKER_MAX = 24;

export function parcelPoints(lines: LineInput[]): number {
    return lines.reduce((sum, l) => {
        const p = getProduct(l.productId);
        if (!p) return sum;
        if (p.kind === "apparel") return sum + l.quantity * (p.garment === "bluza" ? 3 : 1);
        if (p.kind === "own-garment") return sum + l.quantity * 2;
        if (p.kind === "bundle") return sum + l.quantity * (p.pieces + 1);
        return sum + 1;
    }, 0);
}

export type DeliveryOption = {
    id: FulfillmentId;
    label: string;
    hint: string;
    price: number;
    available: boolean;
};

export function deliveryOptions(lines: LineInput[], itemsTotal: number): DeliveryOption[] {
    const points = parcelPoints(lines);
    const free = FREE_DELIVERY_FROM_GROSZE !== null && itemsTotal >= FREE_DELIVERY_FROM_GROSZE;
    return FULFILLMENT_OPTIONS.map((o) => {
        const locker = o.id === "paczkomat";
        const big = locker && points > SMALL_PARCEL_MAX;
        const available = !locker || points <= LOCKER_MAX;
        return {
            id: o.id,
            label: o.label,
            hint: locker
                ? available
                    ? big
                        ? "Większa paczka, odbierasz o dowolnej porze."
                        : "Odbierasz o dowolnej porze."
                    : "Ta paczka jest za duża na Paczkomat."
                : o.id === "kurier"
                  ? "Dostawa pod wskazany adres."
                  : o.hint,
            price: free ? 0 : big ? PACZKOMAT_B_GROSZE : o.id === "kurier" && points > LOCKER_MAX ? KURIER_C_GROSZE : o.priceGrosze,
            available,
        };
    });
}

/** Koszt dostawy w groszach albo null, gdy opcji nie ma lub jest niedostępna dla tej paczki. */
export function shopDeliveryPrice(id: string, lines: LineInput[], itemsTotal: number): number | null {
    const o = deliveryOptions(lines, itemsTotal).find((x) => x.id === id);
    return o?.available ? o.price : null;
}

import 'server-only'
import type { OrderRecord } from '@/lib/shop/order-model'
import { paymentState, type PaymentState } from '@/lib/shop/orders'
import type { ShopPaymentRow } from '@/lib/shop/payment'
import { findRecords } from '@/lib/shop/record-store'

export type LabOrder = { order: OrderRecord; payment: PaymentState }

/** Ostatnie zamówienia ze stanem wpłaty. Wołać dopiero po sprawdzeniu logowania. */
export async function loadShopOrders(limit = 300): Promise<LabOrder[]> {
    const [orders, payments] = await Promise.all([
        findRecords<OrderRecord>('zamowienie', {}, limit),
        findRecords<ShopPaymentRow>('platnosc', { source: 'sklep' }, limit * 2),
    ])
    const byOrder = Map.groupBy(payments.map((p) => p.data), (p) => p.orderNo)
    return orders.map(({ data }) => ({ order: data, payment: paymentState(data, byOrder.get(data.orderNo) ?? []) }))
}

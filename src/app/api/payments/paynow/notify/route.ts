import { NextRequest, NextResponse } from "next/server";
import { verifyNotificationSignature, isPaymentId, type PaynowStatus } from "@/lib/paynow";
import { sendEmail, FROM_CLIENT, FROM_NOTIFICATION, TO_MATEUSZ } from "@/lib/email";
import { createAdminClient } from "@/lib/supabase/admin";
import { escapeHtml } from "@/lib/sanitize";
import { paidEmailHtml } from "@/lib/shop/email";

/**
 * Powiadomienia Paynow o zmianie statusu płatności.
 * Adres ustawiony w panelu Paynow: https://wuyo.pl/api/payments/paynow/notify
 * Podpis liczony z SUROWEGO ciała, więc czytamy text(), nie json().
 * Paynow oczekuje 200/202 z pustym ciałem, inaczej ponawia (do 15 razy).
 * Powiadomienia mogą się dublować i przychodzić nie po kolei: status końcowy się nie cofa, a CONFIRMED jest ostateczny.
 */
const FINAL: PaynowStatus[] = ["CONFIRMED", "REJECTED", "ERROR", "EXPIRED", "ABANDONED"];

export async function POST(req: NextRequest) {
    const raw = await req.text();
    if (!verifyNotificationSignature(raw, req.headers.get("signature"))) {
        return new NextResponse(null, { status: 400 });
    }

    let n: { paymentId?: string; externalId?: string; status?: PaynowStatus };
    try {
        n = JSON.parse(raw);
    } catch {
        return new NextResponse(null, { status: 400 });
    }
    if (!isPaymentId(n.paymentId) || !n.status) return new NextResponse(null, { status: 400 });

    const db = createAdminClient();
    const { data: row } = await db
        .from("ai_generations")
        .select("id, input_data")
        .eq("input_data->>kind", "platnosc")
        .eq("input_data->>paymentId", n.paymentId)
        .maybeSingle();

    const prev = (row?.input_data as { status?: PaynowStatus } | null)?.status;
    // Wpłata zawsze wygrywa: po ERROR albo REJECTED bank może jeszcze przysłać CONFIRMED i nie wolno go zgubić.
    const changed = prev !== n.status && prev !== "CONFIRMED" && (n.status === "CONFIRMED" || !(prev && FINAL.includes(prev)));

    if (row && changed) {
        await db
            .from("ai_generations")
            .update({ input_data: { ...(row.input_data as object), status: n.status, statusAt: new Date().toISOString() } })
            .eq("id", row.id);
    }

    if (n.status === "CONFIRMED" && changed) {
        const d = (row?.input_data ?? {}) as { amountGrosze?: number; title?: string; clientName?: string; clientEmail?: string; source?: string; orderNo?: string };
        const kwota = d.amountGrosze ? `${(d.amountGrosze / 100).toFixed(2).replace(".", ",")} zł` : "kwota w panelu Paynow";
        try {
            await sendEmail(
                {
                    from: FROM_NOTIFICATION,
                    to: TO_MATEUSZ,
                    subject: `Opłacone: ${d.title ?? n.externalId ?? n.paymentId} (${kwota})`,
                    html: `<p>Paynow potwierdził płatność.</p>
<p><strong>${escapeHtml(d.title ?? "")}</strong><br/>Klient: ${escapeHtml(d.clientName ?? "")}<br/>Kwota: ${escapeHtml(kwota)}<br/>Płatność: ${escapeHtml(n.paymentId)}<br/>Numer: ${escapeHtml(n.externalId ?? "")}</p>
<p>${d.source === "sklep" && d.orderNo ? `Zamówienie: <a href="https://wuyo.pl/lab/zamowienia/${encodeURIComponent(d.orderNo)}">otwórz w panelu</a>.` : "Możesz ruszać z realizacją. Wpłatę dopisz w /lab/lejek."}</p>`,
                },
                "platnosc-paynow",
                d.clientName
            );
        } catch {
            // Mail nie doszedł: i tak potwierdzamy Paynow odbiór, status jest zapisany w /lab/platnosci.
        }
        if (d.source === "sklep" && d.orderNo && d.clientEmail && d.amountGrosze) {
            try {
                await sendEmail(
                    {
                        from: FROM_CLIENT,
                        to: d.clientEmail,
                        subject: `Płatność za zamówienie ${d.orderNo} dotarła`,
                        html: paidEmailHtml({ name: d.clientName ?? "", orderNo: d.orderNo, amount: d.amountGrosze }),
                    },
                    "sklep-oplacone"
                );
            } catch {
                // Klient widzi status na ekranie zamówienia, a właściciel dostał swój mail.
            }
        }
    }

    return new NextResponse(null, { status: 200 });
}

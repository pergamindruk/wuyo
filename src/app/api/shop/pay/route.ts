import { NextRequest, NextResponse } from "next/server";
import { paynowConfigured } from "@/lib/paynow";
import { LIMITS, getClientIp, rateLimit } from "@/lib/rate-limit";
import { ORDER_NO_RE } from "@/lib/shop/order-model";
import { orderByToken } from "@/lib/shop/orders";
import { preferredMethod, sameToken, siteOrigin, startShopPayment, type ShopPaymentRow } from "@/lib/shop/payment";
import { createAdminClient } from "@/lib/supabase/admin";

/** Ponowna płatność za zamówienie, gdy pierwsza nie przeszła. Kwota zawsze z bazy, dostęp przez token zamówienia. */
export async function POST(req: NextRequest) {
    const body = (await req.json().catch(() => null)) as { orderNo?: unknown; token?: unknown; method?: unknown } | null;
    const orderNo = typeof body?.orderNo === "string" && ORDER_NO_RE.test(body.orderNo) ? body.orderNo : null;
    const token = typeof body?.token === "string" ? body.token : "";
    if (!orderNo || !token) return NextResponse.json({ error: "Nie znam tego zamówienia." }, { status: 400 });
    if (!paynowConfigured()) return NextResponse.json({ error: "Płatność online jest chwilowo wyłączona. Napisz, wyślę link." }, { status: 503 });

    const supabase = createAdminClient();
    if (!(await rateLimit(supabase, `shop-pay:${getClientIp(req)}`, LIMITS.brief.limit, LIMITS.brief.windowMs))) {
        return NextResponse.json({ error: "Za dużo prób. Odczekaj minutę." }, { status: 429, headers: { "Retry-After": "60" } });
    }

    const { data } = await supabase
        .from("ai_generations")
        .select("input_data")
        .eq("input_data->>kind", "platnosc")
        .eq("input_data->>orderNo", orderNo)
        .order("created_at", { ascending: false })
        .limit(10);
    const rows = (data ?? []).map((r) => r.input_data as ShopPaymentRow);
    // Zamówienie bez wcześniejszej próby płatności (np. złożone, gdy bramka nie działała) bierzemy z jego wpisu.
    const order = (await orderByToken(token).catch(() => null))?.data;
    const own = order?.orderNo === orderNo ? { clientName: order.name, clientEmail: order.email, amountGrosze: order.total } : null;
    const mine = own ?? rows.find((r) => typeof r.token === "string" && sameToken(r.token, token));
    if (!mine) return NextResponse.json({ error: "Nie znam tego zamówienia." }, { status: 404 });
    if (own && order?.stage === "anulowane") return NextResponse.json({ error: "To zamówienie jest anulowane. Napisz, jeśli chcesz do niego wrócić." }, { status: 409 });
    if ((own && order?.paidAt) || rows.some((r) => r.status === "CONFIRMED")) return NextResponse.json({ error: "To zamówienie jest już opłacone." }, { status: 409 });

    try {
        const redirectUrl = await startShopPayment(supabase, {
            orderNo,
            token,
            name: mine.clientName,
            email: mine.clientEmail,
            amountGrosze: mine.amountGrosze,
            method: preferredMethod(body?.method),
            origin: siteOrigin(req),
        });
        return NextResponse.json({ redirectUrl });
    } catch (error) {
        console.error("Sklep: ponowna płatność nie powstała:", orderNo, error);
        return NextResponse.json({ error: "Bramka nie odpowiada. Spróbuj za chwilę albo napisz, wyślę link." }, { status: 502 });
    }
}

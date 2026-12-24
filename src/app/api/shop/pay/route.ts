import { NextRequest, NextResponse } from "next/server";
import { paynowConfigured } from "@/lib/paynow";
import { LIMITS, getClientIp, rateLimit } from "@/lib/rate-limit";
import { preferredMethod, sameToken, siteOrigin, startShopPayment, type ShopPaymentRow } from "@/lib/shop/payment";
import { createAdminClient } from "@/lib/supabase/admin";

const ORDER_NO_RE = /^SK-\d{4}-[A-Z2-9]{4}$/;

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
    const mine = rows.find((r) => typeof r.token === "string" && sameToken(r.token, token));
    if (!mine) return NextResponse.json({ error: "Nie znam tego zamówienia." }, { status: 404 });
    if (rows.some((r) => r.status === "CONFIRMED")) return NextResponse.json({ error: "To zamówienie jest już opłacone." }, { status: 409 });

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

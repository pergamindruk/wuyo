import { NextRequest, NextResponse } from "next/server";
import { getPaymentStatus, isPaymentId, paynowConfigured } from "@/lib/paynow";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";

/** Status płatności na ekran potwierdzenia. Zwraca sam status, bez kwoty i danych klienta. */
export async function GET(req: NextRequest) {
    const id = req.nextUrl.searchParams.get("paymentId");
    if (!isPaymentId(id) || !paynowConfigured()) return NextResponse.json({ status: null }, { status: 400 });
    if (!(await rateLimit(createAdminClient(), `shop-status:${getClientIp(req)}`, 30, 60_000))) {
        return NextResponse.json({ status: null }, { status: 429 });
    }
    try {
        return NextResponse.json({ status: await getPaymentStatus(id) }, { headers: { "Cache-Control": "no-store" } });
    } catch {
        return NextResponse.json({ status: null }, { status: 502 });
    }
}

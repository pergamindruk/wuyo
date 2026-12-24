import { NextRequest, NextResponse } from "next/server";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { shopDemo } from "@/lib/shop/config";
import { promoPercent } from "@/lib/shop/promo";
import { createAdminClient } from "@/lib/supabase/admin";

/** Sprawdza kod rabatowy. Limit prób, żeby nikt nie zgadywał kodów po kolei. */
export async function POST(req: NextRequest) {
    if (!shopDemo() && !(await rateLimit(createAdminClient(), `shop-promo:${getClientIp(req)}`, 10, 60_000))) {
        return NextResponse.json({ error: "Za dużo prób. Odczekaj minutę." }, { status: 429 });
    }
    const body = (await req.json().catch(() => null)) as { code?: unknown } | null;
    const promo = promoPercent(body?.code);
    if (!promo) return NextResponse.json({ error: "Nie znam takiego kodu." }, { status: 404 });
    return NextResponse.json(promo);
}

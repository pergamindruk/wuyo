import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { shopDemo } from "@/lib/shop/config";
import { createAdminClient } from "@/lib/supabase/admin";

export const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Wspólny początek tras sklepu: limit prób i treść żądania. */
export async function readBody(req: NextRequest, bucket: string, limit: number): Promise<Record<string, unknown> | NextResponse> {
    if (!shopDemo() && !(await rateLimit(createAdminClient(), `${bucket}:${getClientIp(req)}`, limit, 60_000))) {
        return NextResponse.json({ error: "Za dużo prób. Odczekaj minutę." }, { status: 429, headers: { "Retry-After": "60" } });
    }
    const body = (await req.json().catch(() => null)) as unknown;
    return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : bad("Nie udało się odczytać danych. Odśwież stronę.");
}

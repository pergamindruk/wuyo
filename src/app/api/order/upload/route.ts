import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { shopDemo } from "@/lib/shop/config";
import { rateLimit, getClientIp } from "@/lib/rate-limit";
import {
    ORDER_FILE_BUCKET,
    ORDER_FILE_PREFIX,
    fileExtension,
    orderFileError,
} from "@/lib/print-order";

/**
 * Plik do zamówienia druku z /druk.
 * Zwraca jednorazowy podpisany link do wysyłki do PRYWATNEGO bucketu.
 * Nazwa na serwerze jest losowa (UUID), z nazwy klienta zostaje tylko rozszerzenie,
 * więc nie da się podrzucić ścieżki ani nadpisać cudzego pliku.
 * Właściciel dostaje link do pobrania ważny 7 dni w mailu z zamówienia (/api/order).
 */
/** Tryb podglądu: plik trafia tutaj zamiast do bucketu i jest od razu zapominany. */
export async function PUT() {
    return new NextResponse(null, { status: shopDemo() ? 200 : 405 });
}

export async function POST(req: NextRequest) {
    if (shopDemo()) {
        const demo = (await req.json().catch(() => null)) as { fileName?: string; size?: number; type?: string } | null;
        const problem = orderFileError(demo?.fileName ?? "", Number(demo?.size ?? 0), demo?.type ?? "");
        if (problem) return NextResponse.json({ error: problem }, { status: 400 });
        const path = `${ORDER_FILE_PREFIX}/${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${fileExtension(demo?.fileName ?? "")}`;
        return NextResponse.json({ path, signedUrl: "/api/order/upload" });
    }
    let supabase: ReturnType<typeof createAdminClient>;
    try {
        supabase = createAdminClient();
    } catch {
        return NextResponse.json(
            { error: "Wysyłka plików chwilowo nie działa. Wyślij plik mailem na kontakt@wuyo.pl." },
            { status: 503 }
        );
    }

    if (!(await rateLimit(supabase, `order-upload:${getClientIp(req)}`, 10, 60_000))) {
        return NextResponse.json(
            { error: "Za dużo plików naraz. Odczekaj minutę." },
            { status: 429, headers: { "Retry-After": "60" } }
        );
    }

    const body = (await req.json().catch(() => null)) as { fileName?: unknown; size?: unknown; type?: unknown } | null;
    const fileName = typeof body?.fileName === "string" ? body.fileName.slice(0, 200) : "";
    const size = Number(body?.size ?? 0);
    const mime = typeof body?.type === "string" ? body.type.slice(0, 100) : "";
    if (!fileName) return NextResponse.json({ error: "Brak pliku." }, { status: 400 });

    const problem = orderFileError(fileName, size, mime);
    if (problem) return NextResponse.json({ error: problem }, { status: size > 0 && problem.includes("25 MB") ? 413 : 400 });

    const month = new Date().toISOString().slice(0, 7);
    const path = `${ORDER_FILE_PREFIX}/${month}/${randomUUID()}.${fileExtension(fileName)}`;
    const { data, error } = await supabase.storage.from(ORDER_FILE_BUCKET).createSignedUploadUrl(path);
    if (error || !data) {
        console.error("Zamówienie: nie udało się przygotować wysyłki pliku:", error);
        return NextResponse.json({ error: "Nie udało się przygotować wysyłki. Spróbuj jeszcze raz." }, { status: 500 });
    }
    return NextResponse.json({ path, signedUrl: data.signedUrl });
}

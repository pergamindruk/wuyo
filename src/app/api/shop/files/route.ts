import { NextRequest, NextResponse } from "next/server";
import { FROM_NOTIFICATION, TO_MATEUSZ, sendEmail } from "@/lib/email";
import { resolveFiles } from "@/lib/order-server";
import { bad, readBody } from "@/lib/shop/api";
import { shopDemo } from "@/lib/shop/config";
import { filesOwnerHtml } from "@/lib/shop/email";
import { LATE_FILES_MAX } from "@/lib/shop/order-model";
import { orderByToken, updateOrder } from "@/lib/shop/orders";
import { isOrderFilePath } from "@/lib/print-order";
import { createAdminClient } from "@/lib/supabase/admin";

/** Pliki dosłane ze strony zamówienia. Same pliki poszły wcześniej do prywatnego bucketu przez /api/order/upload. */
export async function POST(req: NextRequest) {
    const body = await readBody(req, "shop-files", 10);
    if (body instanceof NextResponse) return body;
    const row = await orderByToken(body.token);
    if (!row) return bad("Nie znam tego zamówienia.", 404);
    if (row.data.stage === "zakonczone" || row.data.stage === "anulowane") return bad("To zamówienie jest już zamknięte. Napisz do mnie.", 409);

    const sent = Array.isArray(body.files) ? (body.files as { path?: unknown; name?: unknown; size?: unknown }[]) : [];
    const resolved = shopDemo()
        ? { files: sent.flatMap((f) => (isOrderFilePath(f?.path) ? [{ path: f.path, name: String(f.name), size: Number(f.size) }] : [])) }
        : await resolveFiles(createAdminClient(), sent);
    if ("error" in resolved) return bad(resolved.error);
    const known = new Set(row.data.lateFiles.map((f) => f.path));
    const fresh = resolved.files.filter((f) => !known.has(f.path)).map(({ path, name, size }) => ({ path, name, size }));
    if (fresh.length === 0) return bad("Najpierw dodaj plik.");
    const lateFiles = [...row.data.lateFiles, ...fresh];
    if (lateFiles.length > LATE_FILES_MAX) return bad("Za dużo plików. Resztę wyślij mailem.");

    const next = { ...row.data, lateFiles };
    if (!(await updateOrder(row, next))) return bad("Zamówienie właśnie się zmieniło. Odśwież stronę i wyślij jeszcze raz.", 409);
    if (!shopDemo()) {
        try {
            await sendEmail(
                { from: FROM_NOTIFICATION, to: TO_MATEUSZ, replyTo: next.email, subject: `📎 Pliki do zamówienia ${next.orderNo}`, html: filesOwnerHtml(next, fresh.map((f) => f.name)) },
                "sklep-pliki",
                next.name
            );
        } catch (error) {
            console.error("Sklep: mail o dosłanych plikach nie wyszedł:", next.orderNo, error);
        }
    }
    return NextResponse.json({ success: true });
}

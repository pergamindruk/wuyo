import { NextRequest, NextResponse } from "next/server";
import { FROM_CLIENT, FROM_NOTIFICATION, TO_MATEUSZ, sendEmail } from "@/lib/email";
import { bad, readBody } from "@/lib/shop/api";
import { shopDemo } from "@/lib/shop/config";
import { approvedClientHtml, decisionOwnerHtml } from "@/lib/shop/email";
import { openProof, withStage } from "@/lib/shop/order-model";
import { orderByToken, updateOrder } from "@/lib/shop/orders";

/** Klient akceptuje podgląd albo prosi o poprawki. Zapisujemy, którego podglądu dotyczy decyzja i kiedy zapadła. */
export async function POST(req: NextRequest) {
    const body = await readBody(req, "shop-decision", 10);
    if (body instanceof NextResponse) return body;
    const decision = body.decision === "akceptacja" || body.decision === "poprawki" ? body.decision : null;
    const note = typeof body.note === "string" ? body.note.trim().slice(0, 2000) : "";
    if (!decision) return bad("Wybierz, czy akceptujesz podgląd.");
    if (decision === "poprawki" && note.length < 3) return bad("Napisz, co poprawić.");

    const row = await orderByToken(body.token);
    if (!row) return bad("Nie znam tego zamówienia.", 404);
    const proof = openProof(row.data);
    // Nowsza wersja mogła przyjść, gdy klient miał otwartą starą stronę: nie wolno zaakceptować nie tego pliku.
    if (!proof || proof.id !== body.proof) return bad("Ten podgląd jest już nieaktualny. Odśwież stronę.", 409);

    const at = new Date().toISOString();
    const next = withStage(
        { ...row.data, proofs: row.data.proofs.map((p) => (p.id === proof.id ? { ...p, decision, decidedAt: at, note } : p)) },
        decision,
        at
    );
    if (!(await updateOrder(row, next))) return bad("Zamówienie właśnie się zmieniło. Odśwież stronę.", 409);

    if (!shopDemo()) {
        const approved = decision === "akceptacja";
        const when = new Date(at).toLocaleString("pl-PL", { timeZone: "Europe/Warsaw", dateStyle: "long", timeStyle: "short" });
        const results = await Promise.allSettled([
            sendEmail(
                { from: FROM_NOTIFICATION, to: TO_MATEUSZ, replyTo: next.email, subject: `${approved ? "✅ Akceptacja" : "✏️ Poprawki"}: ${next.orderNo}, ${next.name}`, html: decisionOwnerHtml(next, approved, note) },
                approved ? "sklep-akceptacja" : "sklep-poprawki",
                next.name
            ),
            ...(approved ? [sendEmail({ from: FROM_CLIENT, to: next.email, subject: `Podgląd do zamówienia ${next.orderNo} zaakceptowany`, html: approvedClientHtml(next, when) }, "sklep-akceptacja-klient")] : []),
        ]);
        // Decyzja jest już zapisana i widać ją w panelu, więc brak maila nie jest błędem dla klienta.
        for (const r of results) if (r.status === "rejected") console.error("Sklep: mail o decyzji nie wyszedł:", next.orderNo, r.reason);
    }
    return NextResponse.json({ success: true });
}

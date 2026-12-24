import { NextRequest, NextResponse } from "next/server";
import { FROM_CLIENT, FROM_NOTIFICATION, TO_MATEUSZ, sendEmail } from "@/lib/email";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { isHoneypotTripped, isValidEmail, normalizeEmail } from "@/lib/sanitize";
import { shopDemo } from "@/lib/shop/config";
import { withdrawalClientHtml, withdrawalOwnerHtml, type Withdrawal } from "@/lib/shop/email";
import { createAdminClient } from "@/lib/supabase/admin";

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/**
 * Oświadczenie o odstąpieniu od umowy. Potwierdzenie z datą i godziną idzie od razu mailem
 * (art. 30 ust. 4 ustawy o prawach konsumenta). Czy zwrot się należy, ocenia człowiek,
 * więc numeru zamówienia nie sprawdzamy w bazie i nie odrzucamy zgłoszenia z literówką.
 */
export async function POST(req: NextRequest) {
    const demo = shopDemo();
    if (!demo) {
        let supabase: ReturnType<typeof createAdminClient> | null = null;
        try {
            supabase = createAdminClient();
        } catch (error) {
            console.error("Odstąpienie: brak połączenia z bazą, limit prób działa tylko w pamięci:", error);
        }
        if (!(await rateLimit(supabase, `shop-withdraw:${getClientIp(req)}`, 5, 10 * 60_000))) return bad("Za dużo prób. Odczekaj kilka minut albo napisz maila.", 429);
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return bad("Nie udało się odczytać formularza. Odśwież stronę i spróbuj jeszcze raz.");
    const receivedAt = new Date().toLocaleString("pl-PL", { timeZone: "Europe/Warsaw", dateStyle: "long", timeStyle: "medium" });
    if (isHoneypotTripped(body.hp)) return NextResponse.json({ success: true, receivedAt });

    const name = text(body.name, 200);
    const orderNo = text(body.orderNo, 40);
    if (!name) return bad("Podaj imię i nazwisko.");
    if (!isValidEmail(body.email)) return bad("Sprawdź adres e-mail, coś się w nim nie zgadza.");
    if (!orderNo) return bad("Podaj numer zamówienia.");
    const w: Withdrawal = { name, orderNo, email: normalizeEmail(body.email), scope: text(body.scope, 300), receivedAt };
    if (demo) return NextResponse.json({ success: true, receivedAt });

    try {
        await sendEmail({ from: FROM_NOTIFICATION, to: TO_MATEUSZ, replyTo: w.email, subject: `Rezygnacja z zamówienia ${orderNo}, ${name}`, html: withdrawalOwnerHtml(w) }, "sklep-rezygnacja", name);
        await sendEmail({ from: FROM_CLIENT, to: w.email, subject: "Potwierdzenie otrzymania oświadczenia o odstąpieniu", html: withdrawalClientHtml(w) }, "sklep-rezygnacja-potwierdzenie");
    } catch (error) {
        console.error("Odstąpienie: mail nie wyszedł:", error);
        return bad("Nie udało się wysłać potwierdzenia. Spróbuj jeszcze raz albo napisz maila na kontakt@wuyo.pl.", 500);
    }
    return NextResponse.json({ success: true, receivedAt });
}

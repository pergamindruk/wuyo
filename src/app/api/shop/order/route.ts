import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { FROM_CLIENT, FROM_NOTIFICATION, TO_MATEUSZ, sendEmail } from "@/lib/email";
import { newOrderNo, resolveFiles, validateContact, type OrderFile } from "@/lib/order-server";
import { formatGrosze, isOrderFilePath } from "@/lib/print-order";
import { paynowConfigured } from "@/lib/paynow";
import { LIMITS, getClientIp, rateLimit } from "@/lib/rate-limit";
import { isHoneypotTripped, isValidEmail, normalizeEmail } from "@/lib/sanitize";
import { isServiceStart } from "@/data/shop/legal-lines";
import { shopDemo } from "@/lib/shop/config";
import { shopDeliveryPrice } from "@/lib/shop/delivery";
import { clientEmailHtml, orderDetailsText, ownerEmailHtml, termsAttachmentHtml, type ShopOrder } from "@/lib/shop/email";
import { orderPath, withStage } from "@/lib/shop/order-model";
import { orderByNo, recordFrom, saveOrder } from "@/lib/shop/orders";
import { preferredMethod, siteOrigin, startShopPayment } from "@/lib/shop/payment";
import { MAX_LINES, parseLine, priceCart, type LineInput } from "@/lib/shop/pricing";
import { promoPercent } from "@/lib/shop/promo";
import { createAdminClient } from "@/lib/supabase/admin";
import { sourceForVisitor, visitorId } from "@/lib/visitor";

const LEAD_TYPE = "Zamówienie ze sklepu";
const NAME_MAX = 200;
const NOTE_MAX = 2000;
const DETAILS_MAX = 8000;
const DUPLICATE_WINDOW_MS = 10 * 60_000;
const ORDER_NO_PREFIX = "Nr zamówienia: ";

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/**
 * Zamówienie ze sklepu. Przeglądarka przysyła tylko produkty, opcje i liczbę sztuk:
 * wszystkie kwoty liczy serwer. Gdy Paynow ma klucze, odpowiedź zawiera adres płatności,
 * a bez kluczy zamówienie jest przyjęte i link idzie mailem po sprawdzeniu pliku.
 */
export async function POST(req: NextRequest) {
    const demo = shopDemo();
    let supabase: ReturnType<typeof createAdminClient> | null = null;
    if (!demo) {
        try {
            supabase = createAdminClient();
        } catch (error) {
            console.error("Sklep: brak połączenia z bazą, zamówienie pójdzie tylko mailem:", error);
        }
        if (!(await rateLimit(supabase, `shop-order:${getClientIp(req)}`, LIMITS.brief.limit, LIMITS.brief.windowMs))) {
            return NextResponse.json({ error: "Za dużo prób. Odczekaj minutę." }, { status: 429, headers: { "Retry-After": "60" } });
        }
    }

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body) return bad("Nie udało się odczytać zamówienia. Odśwież stronę i spróbuj jeszcze raz.");
    if (isHoneypotTripped(body.hp)) return NextResponse.json({ success: true });

    const name = typeof body.name === "string" ? body.name.trim().slice(0, NAME_MAX) : "";
    if (!name) return bad("Podaj imię i nazwisko.");
    if (!isValidEmail(body.email)) return bad("Sprawdź adres e-mail, coś się w nim nie zgadza.");
    if (body.terms !== true) return bad("Zaznacz, że znasz regulamin sklepu.");

    if (!Array.isArray(body.lines) || body.lines.length === 0) return bad("Koszyk jest pusty.");
    if (body.lines.length > MAX_LINES) return bad("Za dużo pozycji w koszyku. Napisz do mnie, policzę to osobno.");
    const rawLines = body.lines as unknown[];
    const inputs = rawLines.map(parseLine);
    if (inputs.some((l) => l === null)) return bad("Któraś pozycja w koszyku jest nieaktualna. Usuń ją i dodaj jeszcze raz.");

    const ownGarment = rawLines.some((l) => (l as { productId?: unknown } | null)?.productId === "wlasna-odziez");
    if (ownGarment && body.ownGarment !== true) return bad("Zaznacz, że znasz zasady nadruku na własnej odzieży.");

    const contact = validateContact(body);
    if ("error" in contact) return bad(contact.error);

    const promo = body.promo ? promoPercent(body.promo) : null;
    if (body.promo && !promo) return bad("Ten kod rabatowy już nie działa. Usuń go w koszyku.");

    const lines = inputs as LineInput[];
    const cart = priceCart(lines, promo?.percent ?? 0);
    // Projekt i nadruk na ubraniach klienta to usługi: bez wyraźnego wyboru nie wiemy, czy wolno zacząć przed upływem 14 dni.
    const hasService = cart.lines.some((l) => l.service);
    if (hasService && !isServiceStart(body.serviceStart)) return bad("Wybierz, kiedy mam zacząć pracę nad usługą.");
    const serviceStart = hasService && isServiceStart(body.serviceStart) ? body.serviceStart : null;
    const deliveryGrosze = shopDeliveryPrice(contact.fulfillment, lines, cart.total);
    if (deliveryGrosze === null) return bad("Ta paczka jest za duża na Paczkomat. Wybierz kuriera albo odbiór w Rzeszowie.");
    const total = cart.total + deliveryGrosze;

    // Klient widział inną kwotę (np. zmiana ceny przy otwartej karcie): nie przyjmujemy po cichu.
    if (body.expectedTotal !== total) {
        return bad(`Cena w koszyku się zmieniła. Aktualna kwota to ${formatGrosze(total)}. Odśwież stronę i sprawdź zamówienie.`, 409);
    }

    const files: OrderFile[][] = [];
    for (const raw of rawLines) {
        const sent = (raw as { files?: unknown }).files;
        if (demo) {
            files.push(Array.isArray(sent) ? sent.filter((f) => isOrderFilePath(f?.path)).map((f) => ({ path: f.path, name: String(f.name), size: Number(f.size), url: "" })) : []);
            continue;
        }
        const resolved = await resolveFiles(supabase, sent);
        if ("error" in resolved) return bad(resolved.error);
        files.push(resolved.files);
    }

    const payment = paynowConfigured() ? "online" : "link";
    const base: Omit<ShopOrder, "orderNo" | "link"> = {
        cart,
        files,
        name,
        email: normalizeEmail(body.email),
        phone: contact.phone,
        fulfillment: contact.fulfillment,
        delivery: contact.delivery,
        deliveryGrosze,
        total,
        invoice: contact.invoice,
        promo: promo?.code ?? null,
        note: [ownGarment ? "Klient potwierdził zasady nadruku na własnej odzieży." : "", typeof body.note === "string" ? body.note.trim().slice(0, NOTE_MAX) : ""].filter(Boolean).join(" "),
        serviceStart,
        payment,
    };
    const details = orderDetailsText(base).slice(0, DETAILS_MAX);
    const order: ShopOrder = { ...base, orderNo: newOrderNo("SK"), link: null };
    let token: string = randomUUID();

    if (demo) {
        // Podgląd na komputerze: zamówienie żyje tylko w pamięci serwera, bez bazy, maili i bramki.
        // Od razu z przykładowym podglądem, żeby dało się przejść akceptację bez logowania do panelu.
        const at = new Date().toISOString();
        const proof = { id: randomUUID(), path: "podglady/przyklad.png", name: "przyklad.png", message: "Przykładowy podgląd. Tak zobaczy go klient.", sentAt: at, decision: null, decidedAt: null, note: "" };
        await saveOrder(withStage({ ...recordFrom(order, token), proofs: [proof], paidAt: at }, "podglad", at));
        return NextResponse.json({ success: true, demo: true, orderNo: order.orderNo, token, total, payment: "online" });
    }

    let duplicate = false;

    if (supabase) {
        try {
            // Ten sam koszyk od tej samej osoby w ciągu 10 minut to ponowne kliknięcie albo powrót z bramki.
            const since = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
            const { data: earlier } = await supabase
                .from("leads")
                .select("id, details")
                .eq("email", order.email)
                .eq("type", LEAD_TYPE)
                .gte("created_at", since)
                .limit(10);
            const dup = ((earlier ?? []) as { details?: unknown }[]).find((e) => typeof e.details === "string" && e.details.endsWith(details));
            if (dup) {
                duplicate = true;
                order.orderNo = (dup.details as string).slice(ORDER_NO_PREFIX.length).split(" ")[0];
            } else {
                const visitor = visitorId(req);
                const { error } = await supabase.from("leads").insert([{
                    name: order.name,
                    email: order.email,
                    type: LEAD_TYPE,
                    details: `${ORDER_NO_PREFIX}${order.orderNo} | ${details}`,
                    visitor,
                    source: await sourceForVisitor(supabase, visitor),
                }]);
                if (error) console.error("Sklep: zamówienie nie zapisało się w bazie:", error);
            }
        } catch (error) {
            console.error("Sklep: zamówienie nie zapisało się w bazie:", error);
        }
    }

    if (supabase) {
        try {
            // Strona zamówienia dla klienta. Bez niej zamówienie i tak jest ważne, tylko mail nie ma linku.
            const saved = duplicate ? await orderByNo(order.orderNo) : null;
            if (saved) token = saved.data.token;
            else await saveOrder(recordFrom(order, token));
            order.link = `${siteOrigin(req)}${orderPath(token)}`;
        } catch (error) {
            console.error("Sklep: strona zamówienia nie powstała:", order.orderNo, error);
        }
    }

    if (!duplicate) {
        try {
            await sendEmail({
                from: FROM_NOTIFICATION,
                to: TO_MATEUSZ,
                replyTo: order.email,
                subject: `🛒 ${order.orderNo}: ${formatGrosze(order.total)}, ${order.name}`,
                html: ownerEmailHtml(order),
            }, "sklep-powiadomienie", order.name);
        } catch (error) {
            // Bez powiadomienia nikt by o zamówieniu nie wiedział, więc nie udajemy, że je przyjęliśmy.
            console.error("Sklep: powiadomienie nie wyszło:", error);
            return bad("Nie udało się wysłać zamówienia. Spróbuj jeszcze raz albo napisz na WhatsApp.", 500);
        }
        try {
            await sendEmail({
                from: FROM_CLIENT,
                to: order.email,
                subject: `Zamówienie ${order.orderNo} przyjęte`,
                html: clientEmailHtml(order),
                attachments: [{ filename: "regulamin-sklepu-wuyo.html", content: Buffer.from(termsAttachmentHtml(), "utf8") }],
            }, "sklep-potwierdzenie");
        } catch (error) {
            console.error("Sklep: potwierdzenie do klienta nie wyszło, powiadomienie doszło:", error);
        }
    }

    if (payment === "online") {
        try {
            const redirectUrl = await startShopPayment(supabase, {
                orderNo: order.orderNo,
                token,
                name: order.name,
                email: order.email,
                amountGrosze: total,
                method: preferredMethod(body.method),
                origin: siteOrigin(req),
            });
            return NextResponse.json({ success: true, orderNo: order.orderNo, token, total, payment: "online", redirectUrl });
        } catch (error) {
            // Zamówienie już jest, więc nie zwracamy błędu: link do płatności pójdzie mailem.
            console.error("Sklep: bramka nie założyła płatności:", order.orderNo, error);
        }
    }
    return NextResponse.json({ success: true, orderNo: order.orderNo, token: order.link ? token : null, total, payment: "link" });
}

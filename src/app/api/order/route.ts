import { NextRequest, NextResponse } from "next/server";
import { sendEmail, FROM_NOTIFICATION, FROM_CLIENT, TO_MATEUSZ } from "@/lib/email";
import { rateLimit, getClientIp, LIMITS } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { escapeHtml, isValidEmail, isHoneypotTripped, normalizeEmail } from "@/lib/sanitize";
import { sourceForVisitor, visitorId } from "@/lib/visitor";
import { pricedLine, type PricedLine } from "@/data/print-products";
import { randomBytes } from "crypto";
import {
    ORDER_FILE_BUCKET,
    PACZKOMAT_B_GROSZE,
    deliveryPriceGrosze,
    formatGrosze,
    normalizePaczkomat,
    validateDelivery,
    type ShippingAddress,
    ORDER_FILE_MAX_COUNT,
    ORDER_FILE_PREFIX,
    ORDER_STEPS,
    formatFileSize,
    fulfillmentLabel,
    isOrderFilePath,
    isValidNip,
    isValidPhone,
    normalizeNip,
    normalizePhone,
    type FulfillmentId,
} from "@/lib/print-order";

// Pozycje mają ceny policzone na serwerze z @/data/print-products.
// Cena z przeglądarki jest tylko podglądem i tutaj w ogóle nie wchodzi.
type DeliveryData = { paczkomat: string } | ShippingAddress | null;

type InvoiceData = { kind: "osoba" } | { kind: "firma"; company: string; nip: string };

interface OrderFile {
    path: string;
    name: string;
    size: number;
    /** Link do pobrania dla właściciela, ważny FILE_LINK_TTL_S. */
    url: string;
}

interface OrderData {
    orderNo: string;
    items: PricedLine[];
    name: string;
    email: string;
    phone: string;
    fulfillment: string;
    /** Kod paczkomatu albo adres dla kuriera, sprawdzone na serwerze. */
    delivery: DeliveryData;
    /** Koszt dostawy w groszach, policzony z opcji na serwerze. */
    deliveryGrosze: number;
    invoice: InvoiceData;
    files: OrderFile[];
    note: string;
}

const LEAD_TYPE = "Zamówienie druku";
const MAX_ITEMS = 20;
const NAME_MAX = 200;
const NOTE_MAX = 2000;
const DETAILS_MAX = 2000;
const COMPANY_MAX = 200;
const FILE_LINK_TTL_S = 7 * 24 * 60 * 60;
// Ten sam koszyk od tej samej osoby w tym oknie to ponowne kliknięcie albo
// ponowienie po błędzie sieci, nie nowe zamówienie.
const DUPLICATE_WINDOW_MS = 10 * 60_000;
const ORDER_NO_PREFIX = "Nr zamówienia: ";

function priceLabel(item: PricedLine): string {
    if (item.priceNum === 0) return "wycena indywidualna";
    return `${item.priceNum} zł`;
}

function variantLabel(item: PricedLine): string {
    const finish = item.finish ? `, laminat ${item.finish}` : "";
    return `${item.qty}${finish}, ${item.withDesign ? "z projektem" : "bez projektu"}`;
}

/** Krótki numer do rozmowy z klientem, np. WD-1220-K7QF. Bez O/0/I/1, żeby nie mylić przez telefon. */
function newOrderNo(): string {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = randomBytes(4);
    const code = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
    const d = new Date();
    const mmdd = `${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    return `WD-${mmdd}-${code}`;
}

/** Kwoty w groszach: druk i projekt są w pełnych złotych, dostawa z groszami. */
type Totals = { products: number; design: number; delivery: number; total: number; hasCustom: boolean };

function totalsOf(items: PricedLine[], deliveryGrosze: number): Totals {
    const items100 = items.reduce((s, i) => s + i.priceNum, 0) * 100;
    const design = items.reduce((s, i) => s + i.designNum, 0) * 100;
    return {
        products: items100 - design,
        design,
        delivery: deliveryGrosze,
        total: items100 + deliveryGrosze,
        hasCustom: items.some((i) => i.priceNum === 0),
    };
}

function deliveryLabel(fulfillment: string, delivery: DeliveryData, deliveryGrosze: number): string {
    const base = `${fulfillmentLabel(fulfillment) ?? fulfillment} (${formatGrosze(deliveryGrosze)})`;
    if (!delivery) return base;
    if ("paczkomat" in delivery) return `${base}, paczkomat ${delivery.paczkomat}`;
    return `${base}, ${delivery.street}, ${delivery.postCode} ${delivery.city}`;
}

function invoiceLabel(inv: InvoiceData): string {
    return inv.kind === "firma" ? `firma: ${inv.company}, NIP ${inv.nip}` : "osoba prywatna";
}

// Treść zamówienia do kolumny `details` bez numeru: po niej poznajemy duplikat.
// Wpis w CRM ma wystarczyć bez maila.
function buildDetailsBase(d: Omit<OrderData, "orderNo">): string {
    const lines = d.items.map((i) => `${i.productName} (${variantLabel(i)}): ${priceLabel(i)}`).join("; ");
    const t = totalsOf(d.items, d.deliveryGrosze);
    const sum = t.total > 0 ? `${formatGrosze(t.total)}${t.hasCustom ? " + pozycje z wyceną indywidualną" : ""}` : "do wyceny";
    const rabat = d.items.length >= 2 ? " | Rabat -15% na każdy kolejny produkt do ustalenia" : "";
    const pliki = d.files.length ? d.files.map((f) => f.path).join(", ") : "brak";
    return (
        `Pozycje: ${lines} | Suma orientacyjna: ${sum}${rabat} | Telefon: ${d.phone} | ` +
        `Realizacja: ${deliveryLabel(d.fulfillment, d.delivery, d.deliveryGrosze)} | Faktura: ${invoiceLabel(d.invoice)} | ` +
        `Pliki: ${pliki} | Notatka: ${d.note || "Brak"}`
    ).slice(0, DETAILS_MAX - 40);
}

function withOrderNo(orderNo: string, base: string): string {
    return `${ORDER_NO_PREFIX}${orderNo} | ${base}`;
}

function sumRowsHtml(t: Totals, color: string, muted: string): string {
    const row = (label: string, value: string, strong = false) =>
        `<tr><td style="padding:4px 0; color:${strong ? color : muted}; font-size:14px;${strong ? " font-weight:700;" : ""}">${label}</td>` +
        `<td style="padding:4px 0; color:${strong ? color : muted}; font-size:14px; text-align:right;${strong ? " font-weight:700;" : ""}">${value}</td></tr>`;
    return `<table style="width:100%; border-collapse:collapse; margin: 0 0 8px 0;">
        ${row("Druk", t.products > 0 ? formatGrosze(t.products) : "do wyceny")}
        ${row("Projekt", formatGrosze(t.design))}
        ${row("Dostawa", formatGrosze(t.delivery))}
        ${row("Razem", t.total > 0 ? `${formatGrosze(t.total)}${t.hasCustom ? " + wycena" : ""}` : "do wyceny", true)}
    </table>`;
}

function buildOrderHtml(d: OrderData): string {
    const hasMultiple = d.items.length >= 2;
    const t = totalsOf(d.items, d.deliveryGrosze);

    const itemRows = d.items
        .map(
            (item) => `
            <tr>
                <td style="padding: 10px 14px; color: #eee; font-size: 14px; border-bottom: 1px solid #2a2a3e;">${escapeHtml(item.productName)}</td>
                <td style="padding: 10px 14px; color: #aaa; font-size: 14px; border-bottom: 1px solid #2a2a3e;">${escapeHtml(variantLabel(item))}</td>
                <td style="padding: 10px 14px; color: ${item.priceNum === 0 ? "#888" : "#FFD700"}; font-size: 14px; font-weight: 700; border-bottom: 1px solid #2a2a3e; text-align: right; white-space: nowrap;">${
                    escapeHtml(priceLabel(item))
                }</td>
            </tr>`
        )
        .join("");

    const discountRow = hasMultiple
        ? `<tr>
                <td colspan="2" style="padding: 10px 14px; color: #FFD700; font-size: 13px; font-style: italic; border-bottom: 1px solid #2a2a3e;">Rabat -15% na każdy kolejny produkt</td>
                <td style="padding: 10px 14px; color: #FFD700; font-size: 13px; text-align: right; border-bottom: 1px solid #2a2a3e;">do ustalenia</td>
            </tr>`
        : "";

    const info = (label: string, value: string) =>
        `<p style="color:#aaa; font-size:13px; margin:0 0 6px 0;">${label}: <strong style="color:#eee;">${value}</strong></p>`;

    const filesSection = d.files.length
        ? `<div style="margin-top: 20px; background: #1a1a2e; border-radius: 8px; padding: 14px 18px;">
                <p style="color: #aaa; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 6px 0;">Pliki klienta (linki ważne 7 dni)</p>
                <ul style="margin:0; padding-left:18px;">${d.files
                    .map((f) => `<li style="color:#eee; font-size:14px; margin:4px 0;"><a href="${escapeHtml(f.url)}" style="color:#FFD700;">${escapeHtml(f.name)}</a> <span style="color:#888;">(${escapeHtml(formatFileSize(f.size))})</span></li>`)
                    .join("")}</ul>
                <p style="color:#666; font-size:12px; margin:8px 0 0 0;">Na stałe w Supabase Storage: bucket ${escapeHtml(ORDER_FILE_BUCKET)}, katalog ${escapeHtml(ORDER_FILE_PREFIX)}.</p>
           </div>`
        : `<p style="color:#888; font-size:13px; margin-top:16px;">Bez pliku od klienta (projekt WUYO).</p>`;

    const noteSection = d.note
        ? `<div style="margin-top: 24px; background: #1a1a2e; border-radius: 8px; padding: 14px 18px;">
                <p style="color: #aaa; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 6px 0;">Notatka klienta</p>
                <p style="color: #eee; font-size: 14px; margin: 0; white-space: pre-wrap;">${escapeHtml(d.note)}</p>
           </div>`
        : "";

    return `
    <!DOCTYPE html>
    <html>
    <body style="margin:0; padding:0; background:#0a0a0a; font-family: 'Segoe UI', Arial, sans-serif;">
        <div style="max-width:600px; margin:30px auto; background:#111; border-radius:16px; overflow:hidden; border:1px solid #2a2a2a;">
            <div style="background: linear-gradient(135deg, #1a1a1a 0%, #2a2a0a 100%); padding: 32px 40px;">
                <p style="color: #FFD700; text-transform: uppercase; letter-spacing: 2px; font-size: 11px; margin: 0 0 8px 0;">Nowe zamówienie ze strony</p>
                <h1 style="color: #ffffff; margin: 0; font-size: 24px;">${escapeHtml(d.orderNo)}</h1>
            </div>
            <div style="padding: 32px 40px;">
                <div style="background: #FFD700; display: inline-block; padding: 6px 16px; border-radius: 999px; font-size: 13px; font-weight: 700; color: #000; margin-bottom: 24px;">
                    🛒 Zamówienie druku do weryfikacji
                </div>

                <h2 style="color: #fff; font-size: 18px; margin: 0 0 4px 0;">${escapeHtml(d.name)}</h2>
                <p style="color: #FFD700; margin: 0 0 16px 0; font-size: 14px;">
                    <a href="mailto:${encodeURIComponent(d.email)}" style="color: #FFD700;">${escapeHtml(d.email)}</a>
                    &nbsp;·&nbsp; <a href="tel:${escapeHtml(d.phone)}" style="color: #FFD700;">${escapeHtml(d.phone)}</a>
                </p>
                ${info("Realizacja", escapeHtml(deliveryLabel(d.fulfillment, d.delivery, d.deliveryGrosze)))}
                ${info("Faktura", escapeHtml(invoiceLabel(d.invoice)))}
                <div style="height:16px;"></div>

                <table style="width:100%; border-collapse:collapse; border-radius:8px; overflow:hidden; margin-bottom: 20px;">
                    <thead>
                        <tr>
                            <th style="padding: 10px 14px; background: #1a1a2e; color: #aaa; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; text-align: left; border-bottom: 1px solid #2a2a3e;">Produkt</th>
                            <th style="padding: 10px 14px; background: #1a1a2e; color: #aaa; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; text-align: left; border-bottom: 1px solid #2a2a3e;">Wariant</th>
                            <th style="padding: 10px 14px; background: #1a1a2e; color: #aaa; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; text-align: right; border-bottom: 1px solid #2a2a3e;">Cena</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${itemRows}
                        ${discountRow}
                    </tbody>
                </table>

                ${sumRowsHtml(t, "#FFD700", "#aaa")}
                ${filesSection}
                ${noteSection}
            </div>
            <div style="padding: 20px 40px; border-top: 1px solid #2a2a2a; text-align: center;">
                <p style="color:#444; font-size:11px; margin:0;">Zamówienie wysłane przez konfigurator na wuyo.pl &nbsp;·&nbsp; ${new Date().toLocaleString("pl-PL")}</p>
            </div>
        </div>
    </body>
    </html>`;
}

function buildAutoReplyHtml(d: OrderData): string {
    const firstName = escapeHtml(d.name.split(" ")[0] ?? "Hej");
    const hasMultiple = d.items.length >= 2;
    const t = totalsOf(d.items, d.deliveryGrosze);

    const itemList = d.items
        .map(
            (item) =>
                `<li style="padding: 8px 0; border-bottom: 1px solid #1e293b; color: #e2e8f0; font-size: 14px;">
                    <strong style="color:#d99e28;">${escapeHtml(item.productName)}</strong>
                    <span style="color:#94a3b8;">, ${escapeHtml(variantLabel(item))} &nbsp; </span>
                    <span style="color:${item.priceNum === 0 ? "#64748b" : "#d99e28"}; font-weight: 700;">${
                        escapeHtml(priceLabel(item))
                    }</span>
                </li>`
        )
        .join("");

    const steps = ORDER_STEPS.map((s, i) => `<li style="color:#e2e8f0; font-size:14px; margin:4px 0;">${i + 1}. ${escapeHtml(s)}</li>`).join("");
    const filesLine = d.files.length
        ? `<p style="color:#94a3b8; font-size:14px; margin:0 0 20px 0;">Pliki: ${d.files.map((f) => escapeHtml(f.name)).join(", ")}</p>`
        : "";

    return `
    <!DOCTYPE html>
    <html>
    <body style="margin:0; padding:0; background:#f4f4f4; font-family: 'Segoe UI', Arial, sans-serif;">
        <div style="max-width:560px; margin:30px auto; background:#111827; border-radius:16px; overflow:hidden; border:1px solid #1f2937;">

            <!-- Header -->
            <div style="background: linear-gradient(135deg, #1a1a2e 0%, #0f172a 100%); padding: 36px 40px; text-align:center;">
                <p style="color: #d99e28; text-transform: uppercase; letter-spacing: 3px; font-size: 11px; margin: 0 0 10px 0; font-weight:700;">WUYO Dobra Grafa</p>
                <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight:800; line-height:1.3;">Zamówienie przyjęte</h1>
                <p style="color:#d99e28; font-size:15px; margin:10px 0 0 0; font-weight:700;">${escapeHtml(d.orderNo)}</p>
            </div>

            <!-- Body -->
            <div style="padding: 36px 40px;">
                <p style="color: #e2e8f0; font-size: 16px; line-height: 1.7; margin: 0 0 16px 0;">
                    Hej <strong style="color:#d99e28;">${firstName}</strong>!
                </p>
                <p style="color: #94a3b8; font-size: 15px; line-height: 1.8; margin: 0 0 20px 0;">
                    Dostałem Twoje zamówienie druku. Nic jeszcze nie płacisz. Najpierw sprawdzę plik i zamówienie, potem odezwę się w ciągu <strong style="color:#d99e28;">24 godzin</strong> z ceną i terminem.
                </p>

                <!-- Items -->
                <p style="color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; margin: 0 0 8px 0;">Zamówione produkty:</p>
                <ul style="list-style: none; margin: 0 0 20px 0; padding: 0; background: #1e293b; border-radius: 10px; overflow: hidden; padding: 0 16px;">
                    ${itemList}
                </ul>
                ${sumRowsHtml(t, "#d99e28", "#94a3b8")}
                <p style="color:#94a3b8; font-size:14px; margin:0 0 12px 0;">Dostawa: ${escapeHtml(deliveryLabel(d.fulfillment, d.delivery, d.deliveryGrosze))}${
                    d.fulfillment === "paczkomat" ? `<br/><span style="font-size:12px; color:#64748b;">${escapeHtml(formatGrosze(PACZKOMAT_B_GROSZE))}, gdy paczka nie zmieści się w gabaryt A. Potwierdzę przed wysyłką.</span>` : ""
                }</p>
                ${filesLine}

                ${
                    hasMultiple
                        ? `<div style="background: #1e293b; border: 1px solid #d99e28; border-radius: 10px; padding: 12px 16px; margin-bottom: 20px;">
                            <p style="color: #d99e28; font-size: 13px; font-weight: 700; margin: 0;">
                                Rabat -15% na każdy kolejny produkt zostanie uwzględniony w wycenie finalnej.
                            </p>
                           </div>`
                        : ""
                }

                <p style="color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; margin: 0 0 8px 0;">Co dalej:</p>
                <ol style="list-style:none; margin:0 0 24px 0; padding:0;">${steps}</ol>

                <!-- CTA box -->
                <div style="background:#1e293b; border:1px solid #d99e28; border-radius:12px; padding:20px 24px; margin-bottom:28px;">
                    <p style="color:#d99e28; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1px; margin:0 0 6px 0;">Masz pytanie na już?</p>
                    <p style="color:#e2e8f0; font-size:14px; margin:0 0 12px 0;">Napisz na WhatsApp i podaj numer zamówienia. Tam odpisuję najszybciej.</p>
                    <a href="https://wa.me/48725182053" style="display:inline-block; background:#d99e28; color:#000; padding:10px 24px; border-radius:999px; text-decoration:none; font-weight:700; font-size:14px;">
                        📱 WhatsApp: 725 182 053
                    </a>
                </div>

                <p style="color:#475569; font-size:13px; line-height:1.7; margin:0;">
                    Do zobaczenia wkrótce!<br/>
                    <strong style="color:#94a3b8;">Mateusz</strong> z WUYO
                </p>
            </div>

            <!-- Bottom bar -->
            <div style="padding:16px 40px; border-top:1px solid #1e293b; text-align:center;">
                <p style="color:#374151; font-size:11px; margin:0;">
                    <a href="https://wuyo.pl" style="color:#d99e28; text-decoration:none;">wuyo.pl</a>
                    &nbsp;·&nbsp; Rzeszów i cała Polska
                </p>
            </div>
        </div>
    </body>
    </html>`;
}

/** Walidacja pól kontaktu, realizacji i faktury. null = w porządku. */
function validateContact(body: Record<string, unknown>):
    | { error: string }
    | { phone: string; fulfillment: FulfillmentId; delivery: DeliveryData; deliveryGrosze: number; invoice: InvoiceData } {
    if (!isValidPhone(body.phone)) {
        return { error: "Podaj numer telefonu, np. 600 100 200. Zadzwonię, jeśli w pliku coś będzie nie tak." };
    }
    const fulfillment = typeof body.fulfillment === "string" ? body.fulfillment : "";
    const deliveryGrosze = deliveryPriceGrosze(fulfillment);
    if (deliveryGrosze === null) {
        return { error: "Wybierz, jak chcesz odebrać zamówienie." };
    }
    const raw = (body.delivery && typeof body.delivery === "object" ? body.delivery : {}) as Record<string, unknown>;
    const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
    const input = { paczkomat: str(raw.paczkomat, 20), street: str(raw.street, 120), postCode: str(raw.postCode, 6), city: str(raw.city, 80) };
    const deliveryErrors = validateDelivery(fulfillment, input);
    const firstDeliveryError = Object.values(deliveryErrors)[0];
    if (firstDeliveryError) return { error: firstDeliveryError };
    const delivery: DeliveryData =
        fulfillment === "paczkomat"
            ? { paczkomat: normalizePaczkomat(input.paczkomat) }
            : fulfillment === "kurier"
              ? { street: input.street, postCode: input.postCode, city: input.city }
              : null;
    const inv = (body.invoice && typeof body.invoice === "object" ? body.invoice : {}) as Record<string, unknown>;
    let invoice: InvoiceData = { kind: "osoba" };
    if (inv.kind === "firma") {
        const company = typeof inv.company === "string" ? inv.company.trim().slice(0, COMPANY_MAX) : "";
        if (!company) return { error: "Podaj nazwę firmy do faktury." };
        if (!isValidNip(inv.nip)) return { error: "Sprawdź NIP. Powinien mieć 10 cyfr, a ten się nie zgadza." };
        invoice = { kind: "firma", company, nip: normalizeNip(inv.nip as string) };
    }
    return {
        phone: normalizePhone(body.phone as string),
        fulfillment: fulfillment as FulfillmentId,
        delivery,
        deliveryGrosze,
        invoice,
    };
}

type SupabaseAdmin = ReturnType<typeof createAdminClient>;

/** Sprawdza, że każdy plik leży w naszym katalogu i naprawdę dotarł (podpisany link powstaje tylko dla istniejącego obiektu). */
async function resolveFiles(
    supabase: SupabaseAdmin | null,
    raw: unknown
): Promise<{ error: string } | { files: OrderFile[] }> {
    if (raw === undefined || raw === null) return { files: [] };
    if (!Array.isArray(raw) || raw.length > ORDER_FILE_MAX_COUNT) {
        return { error: `Możesz dołączyć najwyżej ${ORDER_FILE_MAX_COUNT} plików.` };
    }
    const files: OrderFile[] = [];
    for (const f of raw) {
        const r = (f && typeof f === "object" ? f : {}) as Record<string, unknown>;
        if (!isOrderFilePath(r.path)) return { error: "Któryś plik się nie wgrał. Usuń go i dodaj jeszcze raz." };
        const name = typeof r.name === "string" && r.name.trim() ? r.name.trim().slice(0, 150) : r.path.split("/").pop()!;
        const size = Number(r.size) > 0 ? Number(r.size) : 0;
        if (!supabase) return { error: "Wysyłka plików chwilowo nie działa. Wyślij plik mailem na kontakt@wuyo.pl." };
        const { data, error } = await supabase.storage.from(ORDER_FILE_BUCKET).createSignedUrl(r.path, FILE_LINK_TTL_S);
        if (error || !data?.signedUrl) {
            return { error: `Plik „${name}” nie dotarł. Usuń go i wgraj jeszcze raz.` };
        }
        files.push({ path: r.path, name, size, url: data.signedUrl });
    }
    return { files };
}

export async function POST(req: NextRequest) {
    const ip = getClientIp(req);

    // Klucz serwisowy: tabela `leads` ma RLS, anon nie ma do niej dostępu.
    // Baza jest dodatkiem do maila, nie warunkiem: bez niej zamówienie i tak dochodzi pocztą.
    let supabase: ReturnType<typeof createAdminClient> | null = null;
    try {
        supabase = createAdminClient();
    } catch (error) {
        console.error("Zamówienie: brak połączenia z bazą, pójdzie tylko mailem:", error);
    }

    if (!(await rateLimit(supabase, `order:${ip}`, LIMITS.brief.limit, LIMITS.brief.windowMs))) {
        return NextResponse.json(
            { error: "Za dużo zapytań. Spróbuj za chwilę." },
            { status: 429, headers: { "Retry-After": "60" } }
        );
    }

    try {
        const body = await req.json();

        if (isHoneypotTripped(body?.hp)) {
            return NextResponse.json({ success: true }); // cicho odrzucamy bota
        }
        const name = typeof body?.name === "string" ? body.name.trim().slice(0, NAME_MAX) : "";
        if (!name) {
            return NextResponse.json({ error: "Podaj imię, żebym wiedział jak się do Ciebie zwracać." }, { status: 400 });
        }
        if (!isValidEmail(body?.email)) {
            return NextResponse.json({ error: "Sprawdź adres e-mail — coś się w nim nie zgadza." }, { status: 400 });
        }
        if (!Array.isArray(body.items) || body.items.length === 0) {
            return NextResponse.json({ error: "Koszyk jest pusty" }, { status: 400 });
        }
        if (body.items.length > MAX_ITEMS) {
            return NextResponse.json({ error: "Za dużo pozycji w koszyku. Napisz do mnie, wycenię to osobno." }, { status: 400 });
        }
        const items = (body.items as unknown[]).map(pricedLine);
        if (items.some((i) => i === null)) {
            return NextResponse.json(
                { error: "Któraś pozycja w koszyku jest nieaktualna. Odśwież stronę i dodaj ją jeszcze raz." },
                { status: 400 }
            );
        }

        const contact = validateContact(body as Record<string, unknown>);
        if ("error" in contact) {
            return NextResponse.json({ error: contact.error }, { status: 400 });
        }

        const priced = items as PricedLine[];
        const resolved = await resolveFiles(supabase, body.files);
        if ("error" in resolved) {
            return NextResponse.json({ error: resolved.error }, { status: 400 });
        }
        // Własny projekt klienta bez pliku = nie ma czego drukować. Blokujemy jasno, zanim cokolwiek zapiszemy.
        if (priced.some((i) => !i.withDesign) && resolved.files.length === 0) {
            return NextResponse.json(
                { error: "Dodaj plik z projektem. Bez niego nie sprawdzę, czy nadaje się do druku." },
                { status: 400 }
            );
        }

        const base = {
            items: priced,
            name,
            email: normalizeEmail(body.email),
            phone: contact.phone,
            fulfillment: contact.fulfillment,
            delivery: contact.delivery,
            deliveryGrosze: contact.deliveryGrosze,
            invoice: contact.invoice,
            files: resolved.files,
            note: typeof body.note === "string" ? body.note.trim().slice(0, NOTE_MAX) : "",
        };
        const detailsBase = buildDetailsBase(base);
        const data: OrderData = { ...base, orderNo: newOrderNo() };
        const details = withOrderNo(data.orderNo, detailsBase);

        if (supabase) {
            try {
                const since = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
                const { data: earlier, error: dupError } = await supabase
                    .from("leads")
                    .select("id, details")
                    .eq("email", data.email)
                    .eq("type", LEAD_TYPE)
                    .gte("created_at", since)
                    .limit(10);
                if (dupError) {
                    console.error("Zamówienie: nie udało się sprawdzić duplikatu:", dupError);
                } else {
                    // Numer zamówienia jest losowy, więc porównujemy treść bez niego.
                    const dup = ((earlier ?? []) as { details?: unknown }[]).find(
                        (e) => typeof e.details === "string" && e.details.endsWith(detailsBase)
                    );
                    if (dup && typeof dup.details === "string") {
                        // To zamówienie już jest w CRM. Drugi wpis i drugi komplet maili nic nie dadzą.
                        const orderNo = dup.details.startsWith(ORDER_NO_PREFIX)
                            ? dup.details.slice(ORDER_NO_PREFIX.length).split(" ")[0]
                            : null;
                        return NextResponse.json({ success: true, orderNo });
                    }
                }

                const visitor = visitorId(req);
                const { error: dbError } = await supabase.from("leads").insert([{
                    name: data.name,
                    email: data.email,
                    type: LEAD_TYPE,
                    details,
                    visitor,
                    source: await sourceForVisitor(supabase, visitor),
                }]);
                if (dbError) console.error("Database save error (order):", dbError);
            } catch (dbError) {
                console.error("Database save error (order):", dbError);
            }
        }

        const firstName = data.name.split(" ")[0] || data.name;

        await sendEmail({
            from: FROM_NOTIFICATION,
            to: TO_MATEUSZ,
            replyTo: data.email,
            subject: `🛒 ${data.orderNo}: zamówienie druku, ${data.name}`,
            html: buildOrderHtml(data),
        }, "zamowienie-powiadomienie", data.name);

        // Powiadomienie doszło, więc zamówienie jest przyjęte. Błąd potwierdzenia
        // dla klienta nie może zwrócić 500, bo klient wysłałby koszyk drugi raz.
        try {
            await sendEmail({
                from: FROM_CLIENT,
                to: data.email,
                subject: `${firstName}, dostałem Twoje zamówienie ${data.orderNo}`,
                html: buildAutoReplyHtml(data),
            }, "zamowienie-autoodpowiedz");
        } catch (error) {
            console.error("Zamówienie: autoodpowiedź nie wyszła, powiadomienie doszło:", error);
        }

        return NextResponse.json({ success: true, orderNo: data.orderNo });
    } catch (error) {
        console.error("Order API error:", error);
        return NextResponse.json({ error: "Błąd wysyłki" }, { status: 500 });
    }
}

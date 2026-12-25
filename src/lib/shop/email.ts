import { escapeHtml } from "@/lib/sanitize";
import { COMPANY } from "@/lib/company";
import { deliveryLabel, invoiceLabel, type DeliveryData, type InvoiceData, type OrderFile } from "@/lib/order-server";
import { formatFileSize, formatGrosze } from "@/lib/print-order";
import type { PricedCart, PricedLine } from "@/lib/shop/pricing";
import { orderPath, trackingUrl, type OrderRecord, type Stage } from "@/lib/shop/order-model";
import { NO_RETURN_LINE, SERVICE_LINE, SERVICE_START, VAT_LINE, type ServiceStart } from "@/data/shop/legal-lines";
import { SELLER_LINE, TERMS, TERMS_UPDATED, WITHDRAWAL_FORM, WITHDRAWAL_FORM_NOTE, type TermsSection } from "@/data/shop/terms";
import { SALES_TERMS, SALES_TERMS_UPDATED } from "@/data/sales-terms";

export type ShopOrder = {
    orderNo: string;
    cart: PricedCart;
    /** Pliki przypisane do pozycji, w tej samej kolejności co cart.lines. */
    files: OrderFile[][];
    name: string;
    email: string;
    phone: string;
    fulfillment: string;
    delivery: DeliveryData;
    deliveryGrosze: number;
    total: number;
    invoice: InvoiceData;
    promo: string | null;
    note: string;
    /** null = w koszyku nie ma usługi. */
    serviceStart: ServiceStart | null;
    payment: "online" | "link";
    /** Prywatny link do strony zamówienia. null, gdy zapis w bazie się nie udał. */
    link: string | null;
};

const GOLD = "#ffeb52";
const MUTED = "#b9b7ad";

function qtyLabel(l: PricedLine): string {
    return l.unit === null ? "" : ` × ${l.input.quantity}`;
}

/** Treść do CRM (leads.details). Ma wystarczyć, gdyby mail nie doszedł. */
export function orderDetailsText(o: Omit<ShopOrder, "orderNo" | "link">): string {
    const lines = o.cart.lines
        .map((l, i) => {
            const files = o.files[i].length ? `pliki: ${o.files[i].map((f) => f.path).join(", ")}` : l.needsFile ? "plik doślę później" : "bez pliku (projekt WUYO)";
            return `${l.name}${qtyLabel(l)} (${l.details.join(", ")}; ${files}): ${formatGrosze(l.total)}`;
        })
        .join("; ");
    return (
        `Pozycje: ${lines} | Rabat na druk: ${formatGrosze(o.cart.multiDiscount)} | Kod: ${o.promo ? `${o.promo} (-${formatGrosze(o.cart.promoDiscount)})` : "brak"} | ` +
        `Do zapłaty: ${formatGrosze(o.total)} (${o.payment === "online" ? "płatność online" : "link po sprawdzeniu pliku"}) | Telefon: ${o.phone} | ` +
        `Dostawa: ${deliveryLabel(o.fulfillment, o.delivery, o.deliveryGrosze)} | Faktura: ${invoiceLabel(o.invoice)} ${o.serviceStart ? `| Usługa: ${SERVICE_START[o.serviceStart].label.toLowerCase()} ` : ""}| Notatka: ${o.note || "Brak"}`
    );
}

function shell(title: string, kicker: string, body: string): string {
    return `<!DOCTYPE html><html lang="pl"><body style="margin:0;padding:0;background:#f1f0ea;font-family:'Segoe UI',Arial,sans-serif;">
<div style="max-width:600px;margin:24px auto;background:#141310;border-radius:18px;overflow:hidden;">
<div style="padding:28px 32px;border-bottom:3px solid ${GOLD};">
<p style="margin:0 0 6px;color:${GOLD};font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">${escapeHtml(kicker)}</p>
<h1 style="margin:0;color:#fff;font-size:24px;line-height:1.3;">${escapeHtml(title)}</h1></div>
<div style="padding:28px 32px;color:#eceae2;font-size:15px;line-height:1.65;">${body}</div>
<div style="padding:18px 32px;border-top:1px solid #2d2b24;color:#8d8b80;font-size:12px;line-height:1.6;">${escapeHtml(SELLER_LINE)}<br/>
<a href="mailto:${COMPANY.email}" style="color:${GOLD};">${COMPANY.email}</a>, ${COMPANY.phone}</div></div></body></html>`;
}

function button(href: string, label: string): string {
    return `<p style="margin:18px 0 12px;"><a href="${escapeHtml(href)}" style="display:inline-block;background:${GOLD};color:#1c1b17;padding:11px 24px;border-radius:999px;text-decoration:none;font-weight:700;">${escapeHtml(label)}</a></p>`;
}

function linesTable(o: ShopOrder, withFiles: boolean): string {
    const rows = o.cart.lines
        .map((l, i) => {
            const files = o.files[i];
            const fileHtml = files.length
                ? files
                      .map((f) => (withFiles ? `<a href="${escapeHtml(f.url)}" style="color:${GOLD};">${escapeHtml(f.name)}</a> (${formatFileSize(f.size)})` : escapeHtml(f.name)))
                      .join(", ")
                : l.needsFile
                  ? "Plik: czekam na niego w odpowiedzi na ten mail"
                  : "Projekt: przygotuję od zera";
            const discount = l.discount ? `<br/><span style="color:${MUTED};font-size:12px;">w tym rabat -${formatGrosze(l.discount)}</span>` : "";
            return `<tr><td style="padding:12px 0;border-bottom:1px solid #2d2b24;vertical-align:top;">
<strong style="color:#fff;">${escapeHtml(l.name)}${qtyLabel(l)}</strong><br/>
<span style="color:${MUTED};font-size:13px;">${escapeHtml(l.details.join(", "))}</span><br/>
<span style="color:${MUTED};font-size:13px;">${files.length ? "Plik: " : ""}${fileHtml}</span></td>
<td style="padding:12px 0 12px 16px;border-bottom:1px solid #2d2b24;vertical-align:top;text-align:right;white-space:nowrap;color:${GOLD};font-weight:700;">${formatGrosze(l.total)}${discount}</td></tr>`;
        })
        .join("");
    const sum = (label: string, value: string, strong = false) =>
        `<tr><td style="padding:5px 0;color:${strong ? "#fff" : MUTED};${strong ? "font-weight:700;font-size:17px;" : ""}">${escapeHtml(label)}</td>
<td style="padding:5px 0;text-align:right;white-space:nowrap;color:${strong ? GOLD : MUTED};${strong ? "font-weight:700;font-size:17px;" : ""}">${escapeHtml(value)}</td></tr>`;
    return `<table style="width:100%;border-collapse:collapse;margin:0 0 20px;">${rows}</table>
<table style="width:100%;border-collapse:collapse;margin:0 0 24px;">
${o.promo ? sum(`Kod ${o.promo}`, `-${formatGrosze(o.cart.promoDiscount)}`) : ""}
${sum(deliveryLabel(o.fulfillment, o.delivery, o.deliveryGrosze), formatGrosze(o.deliveryGrosze))}
${sum("Razem", formatGrosze(o.total), true)}</table>`;
}

export function ownerEmailHtml(o: ShopOrder): string {
    const p = (label: string, value: string) => `<p style="margin:0 0 6px;"><span style="color:${MUTED};">${label}:</span> ${value}</p>`;
    return shell(
        `Zamówienie ${o.orderNo}`,
        "Sklep WUYO",
        `<p style="margin:0 0 16px;font-size:18px;"><strong>${escapeHtml(o.name)}</strong></p>
${p("E-mail", `<a href="mailto:${encodeURIComponent(o.email)}" style="color:${GOLD};">${escapeHtml(o.email)}</a>`)}
${p("Telefon", `<a href="tel:${escapeHtml(o.phone)}" style="color:${GOLD};">${escapeHtml(o.phone)}</a>`)}
${p("Faktura", escapeHtml(invoiceLabel(o.invoice)))}
${p("Płatność", o.payment === "online" ? "online przez Paynow, osobny mail przyjdzie po wpłacie" : "<strong>wyślij link</strong> z /lab/platnosci po sprawdzeniu pliku")}
${o.serviceStart ? p("Start usługi", `<strong>${escapeHtml(SERVICE_START[o.serviceStart].label)}</strong>${o.serviceStart === "later" ? ", klient nie zgodził się na wcześniejszy start" : ", klient zażądał startu przed upływem 14 dni"}`) : ""}
<div style="height:14px;"></div>${linesTable(o, true)}
${o.note ? `<p style="margin:0 0 6px;color:${MUTED};">Notatka klienta:</p><p style="margin:0;white-space:pre-wrap;">${escapeHtml(o.note)}</p>` : ""}
${o.link ? button(`https://wuyo.pl/lab/zamowienia/${o.orderNo}`, "Otwórz w panelu") : ""}
<p style="margin:18px 0 0;color:${MUTED};font-size:12px;">Linki do plików działają 7 dni. Na stałe pliki są w prywatnym katalogu zamówień.</p>`
    );
}

export function clientEmailHtml(o: ShopOrder): string {
    const firstName = escapeHtml(o.name.split(" ")[0] || o.name);
    const needsFile = o.cart.lines.some((l, i) => l.needsFile && o.files[i].length === 0);
    const steps = [
        ...(needsFile ? [o.link ? "Dodaj plik albo zdjęcie na stronie zamówienia albo w odpowiedzi na ten mail." : "Wyślij plik albo zdjęcie w odpowiedzi na ten mail."] : []),
        ...(o.payment === "online"
            ? ["Potwierdzenie wpłaty przyjdzie osobnym mailem. Jeśli płatność nie przeszła, wróć do niej z ekranu zamówienia albo napisz, wyślę link."]
            : ["Nic jeszcze nie płacisz. Link do płatności wyślę po sprawdzeniu pliku."]),
        `Sprawdzam plik i wysyłam podgląd oraz termin.${o.link ? " Podgląd zaakceptujesz jednym kliknięciem na stronie zamówienia." : ""}`,
        "Po Twojej akceptacji drukuję i przekazuję paczkę do dostawy.",
    ];
    return shell(
        `Mam Twoje zamówienie ${o.orderNo}`,
        "Potwierdzenie zamówienia",
        `<p style="margin:0 0 16px;">Cześć ${firstName}, dziękuję za zamówienie. Poniżej jest jego podsumowanie.</p>
${linesTable(o, false)}
<p style="margin:0 0 8px;"><strong>Co dalej</strong></p>
<ol style="margin:0 0 22px;padding-left:20px;">${steps.map((s) => `<li style="margin:4px 0;">${escapeHtml(s)}</li>`).join("")}</ol>
${o.link ? `${button(o.link, "Zobacz zamówienie")}<p style="margin:0 0 22px;color:${MUTED};font-size:13px;">Ten link jest tylko dla Ciebie: pokazuje etap, podgląd i pozwala zamówić to samo ponownie.</p>` : button("https://wa.me/48725182053", "Napisz na WhatsApp")}
<p style="margin:0 0 10px;color:${MUTED};font-size:13px;">${escapeHtml(NO_RETURN_LINE)}</p>
${o.serviceStart ? `<p style="margin:0 0 10px;color:${MUTED};font-size:13px;">${escapeHtml(SERVICE_LINE)} Twój wybór przy zamówieniu: „${escapeHtml(SERVICE_START[o.serviceStart].label)}”. ${escapeHtml(SERVICE_START[o.serviceStart].text)}</p>` : ""}
<p style="margin:0;color:${MUTED};font-size:13px;">${escapeHtml(VAT_LINE)} Regulamin jest w załączniku i na wuyo.pl/sklep/regulamin.</p>
<p style="margin:22px 0 0;">Mateusz, WUYO</p>`
    );
}

export function paidEmailHtml(p: { name: string; orderNo: string; amount: number }): string {
    return shell(
        "Płatność dotarła",
        `Zamówienie ${p.orderNo}`,
        `<p style="margin:0 0 14px;">Cześć ${escapeHtml(p.name.split(" ")[0] || p.name)}, wpłata ${formatGrosze(p.amount)} jest zaksięgowana. Dziękuję.</p>
<p style="margin:0 0 14px;">Teraz sprawdzam plik i wysyłam podgląd razem z terminem. Drukuję dopiero po Twojej akceptacji.</p>
<p style="margin:0;">Mateusz, WUYO</p>`
    );
}

const SITE = "https://wuyo.pl";
const hello = (o: OrderRecord) => `<p style="margin:0 0 14px;">Cześć ${escapeHtml(o.name.split(" ")[0] || o.name)},</p>`;
const bye = `<p style="margin:18px 0 0;">Mateusz, WUYO</p>`;
const para = (text: string) => `<p style="margin:0 0 14px;white-space:pre-wrap;">${escapeHtml(text)}</p>`;

export function proofEmail(o: OrderRecord, message: string): { subject: string; html: string } {
    return {
        subject: `Podgląd do zamówienia ${o.orderNo} czeka na Twoją akceptację`,
        html: shell("Podgląd jest gotowy", `Zamówienie ${o.orderNo}`, `${hello(o)}${para("Sprawdź napisy, kolory i położenie. Na stronie zamówienia klikniesz „Akceptuję” albo napiszesz, co poprawić. Drukuję dopiero po akceptacji.")}
${message ? para(message) : ""}${o.term ? para(`Termin: ${o.term}`) : ""}${button(`${SITE}${orderPath(o.token)}`, "Zobacz podgląd")}${bye}`),
    };
}

/** Maile przy zmianie etapu. Pozostałe etapy klient widzi na stronie zamówienia. */
export function stageEmail(o: OrderRecord, stage: Stage): { subject: string; html: string } | null {
    const link = `${SITE}${orderPath(o.token)}`;
    if (stage === "wyslane") {
        const url = trackingUrl(o);
        return {
            subject: `Zamówienie ${o.orderNo} wysłane`,
            html: shell("Paczka w drodze", `Zamówienie ${o.orderNo}`, `${hello(o)}${para(`Zamówienie jest wysłane. ${o.deliveryText}.`)}${o.tracking ? para(`Numer przesyłki: ${o.tracking}`) : ""}${url ? button(url, "Śledź paczkę") : button(link, "Zobacz zamówienie")}${bye}`),
        };
    }
    if (stage === "odbior") {
        return {
            subject: `Zamówienie ${o.orderNo} gotowe do odbioru`,
            html: shell("Gotowe do odbioru", `Zamówienie ${o.orderNo}`, `${hello(o)}${para(`Zamówienie czeka. Napisz albo zadzwoń (${COMPANY.phone}), umówimy się na odbiór w Rzeszowie.`)}${button(link, "Zobacz zamówienie")}${bye}`),
        };
    }
    if (stage === "anulowane") {
        return {
            subject: `Zamówienie ${o.orderNo} anulowane`,
            html: shell("Zamówienie anulowane", `Zamówienie ${o.orderNo}`, `${hello(o)}${para("Zamówienie jest anulowane. Należny zwrot robię najpóźniej w ciągu 14 dni, tą samą metodą, którą była wpłata. Jeśli to pomyłka, odpisz na ten mail.")}${bye}`),
        };
    }
    return null;
}

export function paymentReminderEmail(o: OrderRecord): { subject: string; html: string } {
    return {
        subject: `Zamówienie ${o.orderNo} czeka na płatność`,
        html: shell("Zamówienie czeka na płatność", `Zamówienie ${o.orderNo}`, `${hello(o)}${para(`Do zapłaty jest ${formatGrosze(o.total)}. Zapłacisz na stronie zamówienia: BLIK, szybki przelew albo karta. Drukuję po wpłacie i akceptacji podglądu.`)}${button(`${SITE}${orderPath(o.token)}`, "Przejdź do płatności")}${para("Jeśli wpłata już poszła, zignoruj tę wiadomość.")}${bye}`),
    };
}

export function decisionOwnerHtml(o: OrderRecord, approved: boolean, note: string): string {
    return shell(approved ? "Podgląd zaakceptowany" : "Klient prosi o poprawki", `Zamówienie ${o.orderNo}`, `${para(o.name)}${note ? para(`Uwagi: ${note}`) : ""}${button(`${SITE}/lab/zamowienia/${o.orderNo}`, "Otwórz w panelu")}`);
}

/** Dla klienta: dowód, co i kiedy zaakceptował. */
export function approvedClientHtml(o: OrderRecord, when: string): string {
    return shell("Mam Twoją akceptację", `Zamówienie ${o.orderNo}`, `${hello(o)}${para(`Podgląd zaakceptowany: ${when}. Zamówienie idzie do druku zgodnie z tym podglądem.`)}${button(`${SITE}${orderPath(o.token)}`, "Zobacz zamówienie")}${para("Widzisz błąd? Napisz od razu, zanim zacznę drukować.")}${bye}`);
}

export function filesOwnerHtml(o: OrderRecord, names: string[]): string {
    return shell("Klient dosłał pliki", `Zamówienie ${o.orderNo}`, `${para(`${o.name}: ${names.join(", ")}`)}${button(`${SITE}/lab/zamowienia/${o.orderNo}`, "Otwórz w panelu")}`);
}

export type Withdrawal = { name: string; email: string; orderNo: string; scope: string; receivedAt: string };

function withdrawalRows(w: Withdrawal): string {
    return [["Imię i nazwisko", w.name], ["E-mail", w.email], ["Numer zamówienia", w.orderNo], ["Czego dotyczy", w.scope || "całego zamówienia"], ["Data i godzina otrzymania", w.receivedAt]]
        .map(([k, v]) => `<p style="margin:0 0 6px;"><span style="color:${MUTED};">${k}:</span> ${escapeHtml(v)}</p>`)
        .join("");
}

export function withdrawalOwnerHtml(w: Withdrawal): string {
    return shell(`Rezygnacja: ${w.orderNo}`, "Sklep WUYO", `${withdrawalRows(w)}
<p style="margin:16px 0 0;">Wstrzymaj pracę nad tym zamówieniem i odpisz klientowi. Jeśli zwrot się należy, masz na niego 14 dni od daty powyżej.</p>`);
}

/** Potwierdzenie na trwałym nośniku (art. 30 ust. 4 ustawy o prawach konsumenta). Bez treści wpisanej przez nadawcę poza danymi. */
export function withdrawalClientHtml(w: Withdrawal): string {
    return shell("Mam Twoje oświadczenie", "Rezygnacja z zamówienia", `<p style="margin:0 0 14px;">Potwierdzam otrzymanie oświadczenia o odstąpieniu od umowy albo rezygnacji z zamówienia:</p>${withdrawalRows(w)}
<p style="margin:16px 0 0;">Sprawdzę, na jakim etapie jest zamówienie, i odpiszę. Należny zwrot zrobię najpóźniej w ciągu 14 dni od otrzymania oświadczenia, tą samą metodą, którą była wpłata.</p>
<p style="margin:14px 0 0;">Jeśli to nie Twoje zgłoszenie, odpisz na ten mail.</p>
<p style="margin:22px 0 0;">Mateusz, WUYO</p>`);
}

/** Regulamin jako plik HTML do załącznika (trwały nośnik, art. 21 ustawy o prawach konsumenta). */
function termsHtml(title: string, updated: string, terms: TermsSection[], formNote?: string): string {
    const sections = terms.map((s) => `<h2>${escapeHtml(s.title)}</h2>${s.items.map((i) => `<p>${escapeHtml(i)}</p>`).join("")}`).join("");
    return `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><title>${title}</title>
<style>body{font-family:Arial,sans-serif;max-width:760px;margin:32px auto;padding:0 20px;line-height:1.6;color:#1c1b17}h2{margin-top:28px;font-size:18px}</style></head>
<body><h1>${title}</h1><p>Obowiązuje od: ${updated}</p>${sections}
<h2>Wzór odstąpienia od umowy</h2>${formNote ? `<p>${escapeHtml(formNote)}</p>` : ""}${WITHDRAWAL_FORM.map((l) => `<p>${escapeHtml(l)}</p>`).join("")}</body></html>`;
}

export function termsAttachmentHtml(): string {
    return termsHtml("Regulamin sklepu WUYO", TERMS_UPDATED, TERMS, WITHDRAWAL_FORM_NOTE);
}

/** Regulamin zamówień z koszyka na /druk, do maila z /api/order. */
export function salesTermsAttachmentHtml(): string {
    return termsHtml("Regulamin sprzedaży i reklamacji WUYO", SALES_TERMS_UPDATED, SALES_TERMS);
}

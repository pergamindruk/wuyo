import { NextRequest, NextResponse } from "next/server";
import { sendEmail, FROM_NOTIFICATION, FROM_CLIENT, TO_MATEUSZ } from "@/lib/email";
import { createAdminClient } from "@/lib/supabase/admin";
import { shopDemo } from "@/lib/shop/config";
import { rateLimit, getClientIp, LIMITS } from "@/lib/rate-limit";
import { escapeHtml, isValidEmail, isHoneypotTripped, normalizeEmail } from "@/lib/sanitize";
import { sourceForVisitor, visitorId } from "@/lib/visitor";
import { BRIEF_SERVICES, isBriefService } from "@/data/brief-services";
import { isValidPhone, normalizePhone } from "@/lib/print-order";
import { resolveFiles, type OrderFile } from "@/lib/order-server";
import { BRIEF_MARKETING_CONSENT, type ConsentLocale } from "@/data/marketing-consent";

// Technical update to trigger Vercel redeploy with new Env Vars

interface BriefData {
    path: "branding" | "web" | "quick";
    companyName?: string;
    industry?: string;
    audience?: string[];
    inspiration?: string;
    siteType?: string;
    hasBranding?: string;
    webInspiration?: string;
    quickMessage?: string;
    name?: string;
    email?: string;
    note?: string;
    /** Pola z formularza na /kontakt. Przychodzą z sieci, więc sprawdza je readOrder. */
    service?: unknown;
    quantity?: unknown;
    deadline?: unknown;
    phone?: unknown;
    files?: unknown;
    budget?: string;
    hp?: string; // honeypot — puste pole niewidoczne dla ludzi
    /** Osobne, nieobowiązkowe pole wyboru. Tylko dosłowne true oznacza zgodę. */
    marketingConsent?: unknown;
    lang?: unknown;
}

// Zgoda na maile z poradami i ofertami. Brief i odpowiedź na niego jej nie
// wymagają (art. 6 ust. 1 lit. b RODO), więc bez niej nikogo nie zapisujemy do MailerLite.
type MarketingConsent = { given: false } | { given: true; text: string; at: string };

function readConsent(d: BriefData): MarketingConsent {
    if (d.marketingConsent !== true) return { given: false };
    const locale: ConsentLocale = d.lang === "en" ? "en" : "pl";
    return { given: true, text: BRIEF_MARKETING_CONSENT[locale], at: new Date().toISOString() };
}

function consentLine(c: MarketingConsent): string {
    return c.given ? ` | Zgoda na maile z poradami i ofertami: TAK (${c.at}): „${c.text}”` : "";
}

const shortText = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 100) : "");

/** Usługa, nakład, termin i telefon jako wiersze do maila i bazy. Puste pola odpadają. */
function orderRows(d: BriefData): [string, string][] {
    const rows: [string, string][] = [
        ["Usługa", isBriefService(d.service) ? BRIEF_SERVICES[d.service] : ""],
        ["Nakład albo zakres", shortText(d.quantity)],
        ["Na kiedy", shortText(d.deadline)],
        ["Telefon", isValidPhone(d.phone) ? normalizePhone(d.phone as string) : ""],
    ];
    return rows.filter(([, v]) => v);
}

const siteTypeLabel: Record<string, string> = {
    wizytowka: "Wizytówka / One-pager",
    landing: "Landing Page",
    wielostronicowa: "Strona wielostronicowa",
    sklep: "Sklep internetowy",
};

const brandingLabel: Record<string, string> = {
    tak_pelny: "Tak, mam gotowy branding (logo, kolory, fonty)",
    tak_czesc: "Mam tylko logo, reszta do ustalenia",
    nie: "Nie, budujemy od zera",
};

const pathLabel: Record<string, string> = {
    branding: "🎨 Logo / Identyfikacja wizualna",
    web: "🌐 Strona WWW",
    quick: "💬 Szybkie zapytanie",
};

// Pola zależne od ścieżki formularza — wspólne dla maila i zapisu w bazie.
function pathRows(d: BriefData): [string, string][] {
    if (d.path === "branding") {
        return [
            ["Nazwa firmy/marki", d.companyName ?? "—"],
            ["Branża / co robi", d.industry ?? "—"],
            ["Grupa docelowa", (Array.isArray(d.audience) ? d.audience.join(", ") : "") || "—"],
            ["Inspiracje / podobające się marki", d.inspiration ?? "—"],
        ];
    }
    if (d.path === "web") {
        return [
            ["Typ strony", siteTypeLabel[d.siteType ?? ""] ?? d.siteType ?? "—"],
            ["Posiadany branding", brandingLabel[d.hasBranding ?? ""] ?? d.hasBranding ?? "—"],
            ["Inspiracje stron WWW", d.webInspiration ?? "—"],
        ];
    }
    if (d.path === "quick") {
        return [["Wiadomość", d.quickMessage ?? "—"], ...orderRows(d)];
    }
    return [];
}

// Treść briefu do kolumny `details`. Mail może nie dojść — wtedy lead w bazie
// jest jedyną kopią, więc musi zawierać to, co klient faktycznie napisał.
const DETAILS_MAX = 2000;

function buildDetails(d: BriefData, consent: MarketingConsent, files: OrderFile[]): string {
    // String(): dane przychodzą z sieci, typ z interfejsu nie jest gwarancją.
    const extra = pathRows(d)
        .map(([k, v]): [string, string] => [k, String(v ?? "").trim()])
        .filter(([, v]) => v && v !== "—")
        .map(([k, v]) => ` | ${k}: ${v}`)
        .join("") + (files.length ? ` | Pliki: ${files.map((f) => `${f.name} (${f.path})`).join(", ")}` : "");
    // Dowód zgody na końcu i nigdy nie ucinany: przycinamy treść, nie zgodę.
    const zgoda = consentLine(consent);
    return `Budżet: ${d.budget || 'Brak'}. Notatka: ${d.note || 'Brak'}${extra}`.slice(0, DETAILS_MAX - zgoda.length) + zgoda;
}

function buildHtml(d: BriefData, consent: MarketingConsent, files: OrderFile[]): string {
    const rows = pathRows(d);

    rows.push(["Budżet orientacyjny", d.budget ?? "Nie podano"]);
    if (d.note) rows.push(["Dodatkowe uwagi", d.note]);
    rows.push(["Zgoda na maile z poradami i ofertami", consent.given ? "TAK (dopisany do MailerLite)" : "nie"]);

    const tableRows = rows
        .map(([k, v]) => `
            <tr>
                <td style="padding: 10px 14px; background: #1a1a2e; color: #aaa; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; width: 35%; border-bottom: 1px solid #2a2a3e;">${escapeHtml(k)}</td>
                <td style="padding: 10px 14px; color: #eee; font-size: 14px; border-bottom: 1px solid #2a2a3e; white-space: pre-wrap;">${escapeHtml(v)}</td>
            </tr>`)
        .join("");

    return `
    <!DOCTYPE html>
    <html>
    <body style="margin:0; padding:0; background:#0a0a0a; font-family: 'Segoe UI', Arial, sans-serif;">
        <div style="max-width:600px; margin:30px auto; background:#111; border-radius:16px; overflow:hidden; border:1px solid #2a2a2a;">
            <div style="background: linear-gradient(135deg, #1a1a1a 0%, #2a2a0a 100%); padding: 32px 40px;">
                <p style="color: #FFD700; text-transform: uppercase; letter-spacing: 2px; font-size: 11px; margin: 0 0 8px 0;">Nowy Brief ze strony</p>
                <h1 style="color: #ffffff; margin: 0; font-size: 24px;">Wuyo – Dobra Grafa</h1>
            </div>
            <div style="padding: 32px 40px;">
                <div style="background: #FFD700; display: inline-block; padding: 6px 16px; border-radius: 999px; font-size: 13px; font-weight: 700; color: #000; margin-bottom: 24px;">
                    ${pathLabel[d.path]}
                </div>
                <h2 style="color: #fff; font-size: 18px; margin: 0 0 4px 0;">${escapeHtml(d.name ?? "Nieznany")}</h2>
                <p style="color: #FFD700; margin: 0 0 24px 0; font-size: 14px;">
                    <a href="mailto:${encodeURIComponent(d.email ?? "")}" style="color: #FFD700;">${escapeHtml(d.email ?? "—")}</a>
                </p>
                <table style="width:100%; border-collapse:collapse; border-radius:8px; overflow:hidden;">
                    ${tableRows}
                </table>
                ${files.length ? `<p style="color:#aaa; font-size:14px;">Pliki (linki ważne 7 dni):<br/>${files.map((f) => `<a href="${escapeHtml(f.url)}" style="color:#FFD700;">${escapeHtml(f.name)}</a>`).join("<br/>")}</p>` : ""}
            </div>
            <div style="padding: 20px 40px; border-top: 1px solid #2a2a2a; text-align: center;">
                <p style="color:#444; font-size:11px; margin:0;">Brief wysłany przez formularz na wuyo.pl &nbsp;·&nbsp; ${new Date().toLocaleString("pl-PL")}</p>
            </div>
        </div>
    </body>
    </html>`;
}

function buildAutoReply(d: BriefData): string {
    const firstName = escapeHtml(d.name?.split(" ")[0] ?? "Hej");
    const serviceMap: Record<string, string> = {
        branding: "logo i identyfikację wizualną",
        web: "stronę internetową",
        quick: "projekt",
    };
    const service = serviceMap[d.path] ?? "projekt";

    return `
    <!DOCTYPE html>
    <html>
    <body style="margin:0; padding:0; background:#f4f4f4; font-family: 'Segoe UI', Arial, sans-serif;">
        <div style="max-width:560px; margin:30px auto; background:#111827; border-radius:16px; overflow:hidden; border:1px solid #1f2937;">

            <!-- Header -->
            <div style="background: linear-gradient(135deg, #1a1a2e 0%, #0f172a 100%); padding: 36px 40px; text-align:center;">
                <p style="color: #d99e28; text-transform: uppercase; letter-spacing: 3px; font-size: 11px; margin: 0 0 10px 0; font-weight:700;">WUYO – Dobra Grafa</p>
                <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight:800; line-height:1.3;">Brief dotarł! 🎉</h1>
            </div>

            <!-- Body -->
            <div style="padding: 36px 40px;">
                <p style="color: #e2e8f0; font-size: 16px; line-height: 1.7; margin: 0 0 16px 0;">
                    Hej <strong style="color:#d99e28;">${firstName}</strong>!
                </p>
                <p style="color: #94a3b8; font-size: 15px; line-height: 1.8; margin: 0 0 16px 0;">
                    Dostałem Twoje zapytanie o <strong style="color:#e2e8f0;">${service}</strong>. Przejrzę je dzisiaj i odezwę się z wyceną oraz propozycją kolejnych kroków.
                </p>
                <p style="color: #94a3b8; font-size: 15px; line-height: 1.8; margin: 0 0 28px 0;">
                    Zazwyczaj odpowiadam w ciągu <strong style="color:#d99e28;">kilku godzin</strong>, najpóźniej do następnego ranka.
                </p>

                <!-- CTA box -->
                <div style="background:#1e293b; border:1px solid #d99e28; border-radius:12px; padding:20px 24px; margin-bottom:28px;">
                    <p style="color:#d99e28; font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1px; margin:0 0 6px 0;">Masz pytanie na już?</p>
                    <p style="color:#e2e8f0; font-size:14px; margin:0 0 12px 0;">Napisz na WhatsApp — odpisuję szybciej niż na maila.</p>
                    <a href="https://wa.me/48725182053" style="display:inline-block; background:#d99e28; color:#000; padding:10px 24px; border-radius:999px; text-decoration:none; font-weight:700; font-size:14px;">
                        📱 WhatsApp: 725 182 053
                    </a>
                </div>

                <!-- Footer note -->
                <p style="color:#475569; font-size:13px; line-height:1.7; margin:0;">
                    Do zobaczenia wkrótce!<br/>
                    <strong style="color:#94a3b8;">Mateusz</strong> z WUYO
                </p>
            </div>

            <!-- Bottom bar -->
            <div style="padding:16px 40px; border-top:1px solid #1e293b; text-align:center;">
                <p style="color:#374151; font-size:11px; margin:0;">
                    <a href="https://wuyo.pl" style="color:#d99e28; text-decoration:none;">wuyo.pl</a>
                    &nbsp;·&nbsp; Rzeszów & cała Polska
                </p>
            </div>
        </div>
    </body>
    </html>`;
}

async function addToMailerLite(email: string, name: string, consent: Extract<MarketingConsent, { given: true }>) {
    const apiKey = process.env.MAILERLITE_API_KEY;
    const groupId = process.env.MAILERLITE_GROUP_ID;
    if (!apiKey || !groupId) {
        console.error("Mailerlite: brak MAILERLITE_API_KEY albo MAILERLITE_GROUP_ID, pomijam zapis");
        return;
    }
    try {
        const mlRes = await fetch('https://connect.mailerlite.com/api/subscribers', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                email,
                fields: { name },
                groups: [groupId],
                // Kiedy padła zgoda. Format wymagany przez MailerLite: Y-m-d H:i:s (UTC).
                opted_in_at: consent.at.slice(0, 19).replace("T", " "),
            }),
            signal: AbortSignal.timeout(10_000),
        });
        if (!mlRes.ok) {
            const mlErr = await mlRes.text();
            console.error('Mailerlite error:', mlRes.status, mlErr.slice(0, 500));
        }
    } catch (mlErr) {
        console.error('Mailerlite fetch error:', mlErr);
    }
}

export async function POST(req: NextRequest) {
    if (shopDemo()) return NextResponse.json({ success: true, demo: true }); // podgląd na komputerze: nic nie wychodzi na zewnątrz
    const ip = getClientIp(req)

    // Baza jest dodatkiem do maila, nie warunkiem. Gdy nie da się z nią połączyć,
    // zgłoszenie i tak ma dojść pocztą.
    let supabase: ReturnType<typeof createAdminClient> | null = null;
    try {
        supabase = createAdminClient();
    } catch (error) {
        console.error("Brief: brak połączenia z bazą, lead pójdzie tylko mailem:", error);
    }

    if (!(await rateLimit(supabase, `brief:${ip}`, LIMITS.brief.limit, LIMITS.brief.windowMs))) {
        return NextResponse.json({ error: "Za dużo zapytań. Spróbuj za chwilę." }, { status: 429, headers: { 'Retry-After': '60' } })
    }

    try {
        const data: BriefData = await req.json();

        if (isHoneypotTripped(data.hp)) {
            return NextResponse.json({ success: true }); // cicho odrzucamy bota
        }
        if (!data.name) {
            return NextResponse.json({ error: "Podaj imię, żebym wiedział jak się do Ciebie zwracać." }, { status: 400 });
        }
        if (!isValidEmail(data.email)) {
            return NextResponse.json({ error: "Sprawdź adres e-mail — coś się w nim nie zgadza." }, { status: 400 });
        }
        // Klienci wklejają adresy ze spacją na końcu albo wielkimi literami.
        data.email = normalizeEmail(data.email);
        if (shortText(data.phone) && !isValidPhone(data.phone)) {
            return NextResponse.json({ error: "Sprawdź numer telefonu, np. 600 100 200." }, { status: 400 });
        }
        const resolved = await resolveFiles(supabase, data.files);
        if ("error" in resolved) return NextResponse.json({ error: resolved.error }, { status: 400 });
        const { files } = resolved;
        const consent = readConsent(data);

        const typeLabel: Record<string, string> = {
            branding: 'Branding',
            web: 'Strona WWW',
            quick: 'Szybki Kontakt'
        };

        if (supabase) {
            try {
                const visitor = visitorId(req);
                const { error: dbError } = await supabase
                    .from('leads')
                    .insert([{
                        name: data.name,
                        email: data.email,
                        type: typeLabel[data.path] || data.path,
                        details: buildDetails(data, consent, files),
                        visitor,
                        source: await sourceForVisitor(supabase, visitor),
                    }]);

                if (dbError) console.error("Database save error (brief):", dbError);
            } catch (dbError) {
                console.error("Database save error (brief):", dbError);
            }
        }

        const pathNames: Record<string, string> = {
            branding: "Logo/Identyfikacja",
            web: "Strona WWW",
            quick: "Szybkie zapytanie",
        };

        await sendEmail({
            from: FROM_NOTIFICATION,
            to: TO_MATEUSZ,
            replyTo: data.email,
            subject: `📋 Nowy Brief: ${pathNames[data.path] ?? data.path} — ${data.name}`,
            html: buildHtml(data, consent, files),
        }, "brief-powiadomienie", data.name);

        // Powiadomienie już doszło, więc zgłoszenie jest przyjęte. Błąd potwierdzenia
        // dla klienta nie może zwrócić 500 — klient wysłałby brief drugi raz.
        try {
            await sendEmail({
                from: FROM_CLIENT,
                to: data.email!,
                subject: `Cześć ${data.name?.split(" ")[0] ?? ""}! Dostałem Twój brief 👋`,
                html: buildAutoReply(data),
            }, "brief-autoodpowiedz");
        } catch (error) {
            console.error("Brief: autoodpowiedź nie wyszła, powiadomienie doszło:", error);
        }

        // Do MailerLite tylko po wyraźnej zgodzie zaznaczonej w osobnym polu.
        if (consent.given) await addToMailerLite(data.email, data.name, consent);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Brief API error:", error);
        return NextResponse.json({ error: "Błąd wysyłki" }, { status: 500 });
    }
}

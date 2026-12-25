import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHmac } from "node:crypto";
import { NextRequest } from "next/server";

const mockSendMail = vi.fn().mockResolvedValue({ data: { id: "mock-id" }, error: null });
vi.mock("resend", () => ({ Resend: class { emails = { send: mockSendMail }; } }));

const mockLimit = vi.fn();
const mockMaybe = vi.fn();
const query: Record<string, unknown> = {};
for (const k of ["select", "eq", "gte", "order", "update"]) query[k] = vi.fn(() => query);
query.limit = mockLimit;
query.maybeSingle = mockMaybe;
query.single = mockMaybe;
/** Insert bez select() zwraca obietnicę, z select().single() oddaje id nowego wiersza. */
const inserted = () => Object.assign(Promise.resolve({ data: null, error: null }), { select: () => ({ single: async () => ({ data: { id: "1" }, error: null }) }) });
const mockInsert = vi.fn((_row: any) => inserted()); // eslint-disable-line @typescript-eslint/no-explicit-any
const mockFrom = vi.fn((_table: string) => ({ ...query, insert: mockInsert }));
const mockSignedUrl = vi.fn().mockResolvedValue({ data: { signedUrl: "https://sb.test/podpisany" }, error: null });
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn(() => ({ from: mockFrom, storage: { from: () => ({ createSignedUrl: mockSignedUrl }) } })) }));
vi.mock("@/lib/visitor", () => ({ visitorId: vi.fn().mockReturnValue("v1"), sourceForVisitor: vi.fn().mockResolvedValue("google") }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: vi.fn().mockResolvedValue(true), getClientIp: vi.fn().mockReturnValue("127.0.0.1"), LIMITS: { brief: { limit: 5, windowMs: 60_000 } } }));

const mockFetch = vi.fn();
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const req = (path: string, body: unknown) => new NextRequest(`http://localhost${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

const shirt = { productId: "koszulka", quantity: 5, options: { color: "czarny", size: "L", placement: "przod" }, price: 1 };
const ok = {
    lines: [shirt],
    name: "Jan <b>Kowalski</b>",
    email: " Jan@Test.PL ",
    phone: "600 100 200",
    fulfillment: "paczkomat",
    delivery: { paczkomat: "rze01m" },
    invoice: { kind: "osoba" },
    terms: true,
    method: "blik",
    expectedTotal: 5 * 8000 + 1699,
};
const METHODS = [
    { type: "BLIK", paymentMethods: [{ id: 2007, status: "ENABLED", authorizationType: "REDIRECT" }] },
    { type: "CARD", paymentMethods: [{ id: 2002, status: "DISABLED", authorizationType: "REDIRECT" }] },
];
const paymentsBody = () => JSON.parse(mockFetch.mock.calls.find((c) => String(c[0]).endsWith("/v3/payments"))![1].body as string);

beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", mockFetch);
    vi.stubEnv("PAYNOW_API_KEY", "");
    vi.stubEnv("PAYNOW_SIGNATURE_KEY", "");
    vi.stubEnv("SHOP_DEMO", "");
    vi.stubEnv("SHOP_PROMO_CODES", "");
    mockLimit.mockResolvedValue({ data: [], error: null });
    mockInsert.mockImplementation(() => inserted());
    mockSendMail.mockResolvedValue({ data: { id: "mock-id" }, error: null });
});
afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetModules();
});

const order = async (body: unknown) => (await import("@/app/api/shop/order/route")).POST(req("/api/shop/order", body));
const withKeys = () => {
    vi.stubEnv("PAYNOW_API_KEY", "klucz");
    vi.stubEnv("PAYNOW_SIGNATURE_KEY", "podpis");
};

describe("/api/shop/order bez bramki", () => {
    it("przyjmuje zamówienie, liczy cenę sam, zapisuje lead i wysyła dwa maile z regulaminem", async () => {
        const res = await order(ok);
        const j = await res.json();
        expect(res.status).toBe(200);
        expect(j).toMatchObject({ success: true, payment: "link", total: 41699 });
        const record = mockInsert.mock.calls.map((c) => c[0]).find((r) => r.input_data?.kind === "zamowienie");
        expect(record).toMatchObject({ type: "quote", input_data: { orderNo: j.orderNo, token: j.token, stage: "nowe", total: 41699, rev: 0 } });
        expect(j.orderNo).toMatch(/^SK-\d{4}-[A-Z2-9]{4}$/);
        const lead = mockInsert.mock.calls[0][0][0];
        expect(lead).toMatchObject({ type: "Zamówienie ze sklepu", email: "jan@test.pl", source: "google" });
        expect(lead.details).toContain("Do zapłaty: 416,99 zł");
        expect(lead.details).toContain("paczkomat RZE01M");
        expect(mockSendMail).toHaveBeenCalledTimes(2);
        const [owner, client] = mockSendMail.mock.calls.map((c) => c[0]);
        expect(owner.html).toContain("Jan &lt;b&gt;Kowalski");
        expect(owner.html).not.toContain("<b>Kowalski");
        expect(client.to).toBe("jan@test.pl");
        expect(client.attachments[0].filename).toBe("regulamin-sklepu-wuyo.html");
        expect(String(client.attachments[0].content)).toContain("art. 38 ust. 1 pkt 3");
    });

    it.each([
        ["bez zgody na regulamin", { terms: false }],
        ["pusty koszyk", { lines: [] }],
        ["zły e-mail", { email: "jan" }],
        ["zły telefon", { phone: "1" }],
        ["zły Paczkomat", { delivery: { paczkomat: "?" } }],
        ["nieznany produkt", { lines: [{ ...shirt, productId: "auto" }] }],
        ["kod, którego nie ma", { promo: "NIC" }],
        ["własna odzież bez zgody", { lines: [{ productId: "wlasna-odziez", quantity: 1, options: { area: "a5" } }], serviceStart: "now", expectedTotal: 5900 + 1699 }],
        ["usługa bez wyboru, kiedy zacząć", { lines: [{ productId: "wlasna-odziez", quantity: 1, options: { area: "a5" } }], ownGarment: true, expectedTotal: 5900 + 1699 }],
    ])("odrzuca: %s", async (_, change) => {
        const res = await order({ ...ok, ...change });
        expect(res.status).toBe(400);
        expect(mockInsert).not.toHaveBeenCalled();
        expect(mockSendMail).not.toHaveBeenCalled();
    });

    it("wybór startu usługi trafia do leada i do maila klienta", async () => {
        const service = { lines: [{ productId: "wlasna-odziez", quantity: 1, options: { area: "a5" } }], ownGarment: true, serviceStart: "now", expectedTotal: 5900 + 1699 };
        expect((await order({ ...ok, ...service })).status).toBe(200);
        expect(mockInsert.mock.calls[0][0][0].details).toContain("Usługa: zacznij od razu");
        expect(mockSendMail.mock.calls[1][0].html).toContain("Żądam rozpoczęcia usługi przed upływem 14 dni");
    });

    it("nie przyjmuje po cichu innej kwoty niż ta na ekranie", async () => {
        const res = await order({ ...ok, expectedTotal: 100 });
        expect(res.status).toBe(409);
        expect((await res.json()).error).toContain("416,99 zł");
        expect(mockSendMail).not.toHaveBeenCalled();
    });

    it("ponowne kliknięcie zwraca ten sam numer i nie wysyła maili drugi raz", async () => {
        await order(ok);
        const saved = mockInsert.mock.calls[0][0][0].details as string;
        mockLimit.mockResolvedValue({ data: [{ id: 1, details: saved }], error: null });
        mockSendMail.mockClear();
        mockInsert.mockClear();
        const j = await (await order(ok)).json();
        expect(saved).toContain(j.orderNo);
        expect(mockSendMail).not.toHaveBeenCalled();
        expect(mockInsert).not.toHaveBeenCalled();
    });

    it("gdy powiadomienie nie wyjdzie, klient dostaje błąd zamiast fałszywego potwierdzenia", async () => {
        mockSendMail.mockResolvedValue({ data: null, error: { message: "padło", name: "x" } });
        expect((await order(ok)).status).toBe(500);
    });

    it("robot z wypełnioną pułapką nic nie zapisuje", async () => {
        expect((await order({ ...ok, hp: "spam" })).status).toBe(200);
        expect(mockInsert).not.toHaveBeenCalled();
    });

    it("tryb podglądu nie dotyka bazy, poczty ani bramki, a na Vercelu się nie włącza", async () => {
        vi.stubEnv("SHOP_DEMO", "1");
        withKeys();
        const j = await (await order(ok)).json();
        expect(j).toMatchObject({ demo: true, total: 41699 });
        expect(mockFrom).not.toHaveBeenCalled();
        expect(mockSendMail).not.toHaveBeenCalled();
        expect(mockFetch).not.toHaveBeenCalled();
        vi.stubEnv("VERCEL", "1");
        const { shopDemo } = await import("@/lib/shop/config");
        expect(shopDemo()).toBe(false);
    });
});

describe("płatność Paynow", () => {
    it("zakłada płatność na kwotę z serwera, z BLIKIEM i powrotem do zamówienia, a wpis trafia do bazy jako quote", async () => {
        withKeys();
        mockFetch.mockImplementation(async (url: string) =>
            url.endsWith("/paymentmethods") ? json(METHODS) : json({ paymentId: "NOLV-8F9-08K-WGD", status: "NEW", redirectUrl: "https://paynow.test/x" }, 201));
        const j = await (await order(ok)).json();
        expect(j).toMatchObject({ payment: "online", redirectUrl: "https://paynow.test/x" });
        const sent = paymentsBody();
        expect(sent).toMatchObject({ amount: 41699, paymentMethodId: 2007 });
        expect(sent.continueUrl).toBe(`http://localhost/sklep/zamowienie/potwierdzenie?nr=${j.orderNo}`);
        const row = mockInsert.mock.calls.map((c) => c[0]).find((r) => r.input_data?.kind === "platnosc");
        expect(row.type).toBe("quote"); // baza przyjmuje tylko content i quote
        expect(row.input_data).toMatchObject({ kind: "platnosc", source: "sklep", orderNo: j.orderNo, amountGrosze: 41699, token: j.token });
    });

    it("wyłączona metoda nie jest narzucana, klient wybiera u Paynow", async () => {
        withKeys();
        mockFetch.mockImplementation(async (url: string) =>
            url.endsWith("/paymentmethods") ? json(METHODS) : json({ paymentId: "NOLV-8F9-08K-WGD", status: "NEW", redirectUrl: "https://paynow.test/x" }, 201));
        await order({ ...ok, method: "karta" });
        expect(paymentsBody()).not.toHaveProperty("paymentMethodId");
    });

    it("awaria bramki nie kasuje zamówienia: idzie link", async () => {
        withKeys();
        mockFetch.mockResolvedValue(json({ errors: [] }, 500));
        const res = await order(ok);
        expect(res.status).toBe(200);
        expect(await res.json()).toMatchObject({ success: true, payment: "link" });
        expect(mockSendMail).toHaveBeenCalledTimes(2);
    });

    const row = { kind: "platnosc", source: "sklep", orderNo: "SK-1224-ABCD", token: "sekret-1", clientName: "Jan", clientEmail: "jan@test.pl", amountGrosze: 40000, status: "REJECTED" };
    const pay = async (body: unknown) => (await import("@/app/api/shop/pay/route")).POST(req("/api/shop/pay", body));

    it("ponowna płatność: tylko z właściwym tokenem i nie dla opłaconego zamówienia", async () => {
        withKeys();
        mockFetch.mockImplementation(async (url: string) => (url.endsWith("/paymentmethods") ? json([]) : json({ paymentId: "NOLV-8F9-08K-WGD", status: "NEW", redirectUrl: "https://paynow.test/y" }, 201)));
        mockLimit.mockResolvedValue({ data: [{ input_data: row }], error: null });
        expect((await pay({ orderNo: row.orderNo, token: "zgaduje" })).status).toBe(404);
        expect((await pay({ orderNo: "'; drop", token: "x" })).status).toBe(400);
        const good = await pay({ orderNo: row.orderNo, token: row.token });
        expect((await good.json()).redirectUrl).toBe("https://paynow.test/y");
        expect(paymentsBody().amount).toBe(40000);
        mockLimit.mockResolvedValue({ data: [{ input_data: { ...row, status: "CONFIRMED" } }], error: null });
        expect((await pay({ orderNo: row.orderNo, token: row.token })).status).toBe(409);
    });
});

describe("odstąpienie od umowy", () => {
    const withdraw = async (body: unknown) => (await import("@/app/api/shop/withdraw/route")).POST(req("/api/shop/withdraw", body));
    const w = { name: "Jan <b>Kowalski", email: "jan@test.pl", orderNo: "SK-1224-ABCD" };
    it("wysyła zgłoszenie do mnie i od razu potwierdzenie z datą do klienta", async () => {
        const res = await withdraw(w);
        const { receivedAt } = await res.json();
        expect(res.status).toBe(200);
        const [owner, client] = mockSendMail.mock.calls.map((c) => c[0]);
        expect(client.to).toBe("jan@test.pl");
        expect(client.html).toContain(receivedAt);
        expect(owner.html).toContain("Jan &lt;b&gt;Kowalski");
        expect(mockInsert).not.toHaveBeenCalled();
    });
    it("odrzuca braki, robota ignoruje, a awarię poczty zgłasza", async () => {
        expect((await withdraw({ ...w, orderNo: "" })).status).toBe(400);
        expect((await withdraw({ ...w, email: "jan" })).status).toBe(400);
        expect((await withdraw({ ...w, hp: "x" })).status).toBe(200);
        expect(mockSendMail).not.toHaveBeenCalled();
        mockSendMail.mockResolvedValue({ data: null, error: { message: "padło", name: "x" } });
        expect((await withdraw(w)).status).toBe(500);
    });
});

describe("kody rabatowe", () => {
    const promo = async (code: unknown) => (await import("@/app/api/shop/promo/route")).POST(req("/api/shop/promo", { code }));
    it("zna tylko kody ze zmiennej, a rabat liczy serwer", async () => {
        expect((await promo("ZIMA")).status).toBe(404);
        vi.stubEnv("SHOP_PROMO_CODES", "ZIMA:10");
        expect(await (await promo(" zima ")).json()).toEqual({ code: "ZIMA", percent: 10 });
        const res = await order({ ...ok, promo: "zima", expectedTotal: 36000 + 1699 });
        expect((await res.json()).total).toBe(36000 + 1699);
    });
});

describe("powiadomienie z Paynow", () => {
    it("opłacone zamówienie ze sklepu: mail do właściciela i do klienta", async () => {
        withKeys();
        const body = JSON.stringify({ paymentId: "NOLV-8F9-08K-WGD", externalId: "SK-1224-ABCD-1", status: "CONFIRMED", modifiedAt: "2026-12-24T10:00:00" });
        const saved = { id: "1", input_data: { kind: "platnosc", source: "sklep", orderNo: "SK-1224-ABCD", clientName: "Jan Kowalski", clientEmail: "jan@test.pl", amountGrosze: 40000, status: "NEW", title: "Zamówienie SK-1224-ABCD" } };
        mockMaybe.mockResolvedValue({ data: saved, error: null });
        mockLimit.mockResolvedValue({ data: [saved], error: null });
        const { POST } = await import("@/app/api/payments/paynow/notify/route");
        const send = (sig: string) => POST(new NextRequest("http://localhost/api/payments/paynow/notify", { method: "POST", headers: { Signature: sig }, body }));
        expect((await send("zly")).status).toBeGreaterThanOrEqual(400);
        expect(mockSendMail).not.toHaveBeenCalled();
        const res = await send(createHmac("sha256", "podpis").update(body).digest("base64"));
        expect(res.status).toBeLessThan(300);
        expect(mockSendMail.mock.calls.map((c) => c[0].to)).toContain("jan@test.pl");
    });

    it.each([["ERROR", 2], ["REJECTED", 2], ["CONFIRMED", 0]])("CONFIRMED po statusie %s wysyła %i maile", async (prev, mails) => {
        withKeys();
        const body = JSON.stringify({ paymentId: "NOLV-8F9-08K-WGD", externalId: "SK-1", status: "CONFIRMED" });
        mockMaybe.mockResolvedValue({ data: { id: "1", input_data: { source: "sklep", orderNo: "SK-1224-ABCD", clientName: "Jan", clientEmail: "jan@test.pl", amountGrosze: 100, status: prev } }, error: null });
        const { POST } = await import("@/app/api/payments/paynow/notify/route");
        await POST(new NextRequest("http://localhost/x", { method: "POST", headers: { Signature: createHmac("sha256", "podpis").update(body).digest("base64") }, body }));
        expect(mockSendMail).toHaveBeenCalledTimes(mails);
    });
});

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";

const mockSendMail = vi.fn().mockResolvedValue({ data: { id: "mock-id" }, error: null });
vi.mock("resend", () => ({
    Resend: class {
        emails = { send: mockSendMail };
    },
}));

// Łańcuch zapytania o duplikat: from().select().eq().eq().eq().gte().limit()
const mockLimit = vi.fn().mockResolvedValue({ data: [], error: null });
const query = {
    select: vi.fn(() => query),
    eq: vi.fn(() => query),
    gte: vi.fn(() => query),
    limit: mockLimit,
};
const mockInsert = vi.fn().mockResolvedValue({ data: null, error: null });
const mockFrom = vi.fn(() => ({ ...query, insert: mockInsert }));
const mockSignedUrl = vi.fn().mockResolvedValue({ data: { signedUrl: "https://sb.test/podpisany" }, error: null });
const mockStorageFrom = vi.fn(() => ({ createSignedUrl: mockSignedUrl }));

vi.mock("@/lib/supabase/admin", () => ({
    createAdminClient: vi.fn(() => ({ from: mockFrom, storage: { from: mockStorageFrom } })),
}));
vi.mock("@/lib/visitor", () => ({
    visitorId: vi.fn().mockReturnValue("v1"),
    sourceForVisitor: vi.fn().mockResolvedValue("google"),
}));
vi.mock("@/lib/rate-limit", () => ({
    rateLimit: vi.fn().mockResolvedValue(true),
    getClientIp: vi.fn().mockReturnValue("127.0.0.1"),
    LIMITS: { brief: { limit: 5, windowMs: 60_000 } },
}));

function makeReq(body: unknown): NextRequest {
    return new NextRequest("http://localhost/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
}

const FILE_PATH = "zamowienia-druk/2026-12/0b5f8a2e-1c3d-4e5f-8a9b-0c1d2e3f4a5b.pdf";

const ok = {
    name: "Jan Kowalski",
    email: " Jan@Test.PL ",
    phone: "600 100 200",
    fulfillment: "odbior",
    invoice: { kind: "osoba" },
    note: "Na piątek",
    items: [
        { productId: "wizytowki", productName: "Wizytówki", qty: "100 szt.", price: "1 zł", priceNum: 1, withDesign: true },
    ],
};

describe("/api/order", () => {
    let POST: (req: NextRequest) => Promise<Response>;

    beforeEach(async () => {
        vi.clearAllMocks();
        mockLimit.mockResolvedValue({ data: [], error: null });
        mockInsert.mockResolvedValue({ data: null, error: null });
        mockSignedUrl.mockResolvedValue({ data: { signedUrl: "https://sb.test/podpisany" }, error: null });
        POST = (await import("@/app/api/order/route")).POST;
    });

    afterEach(() => {
        vi.resetModules();
    });

    it("TC-1 zapisuje zamówienie w leads z ceną z serwera, nie z przeglądarki", async () => {
        const res = await POST(makeReq(ok));
        expect(res.status).toBe(200);
        expect((await res.json()).orderNo).toMatch(/^WD-\d{4}-[A-Z2-9]{4}$/);
        expect(mockFrom).toHaveBeenCalledWith("leads");
        expect(mockInsert).toHaveBeenCalledTimes(1);
        const lead = mockInsert.mock.calls[0][0][0];
        expect(lead).toEqual(expect.objectContaining({
            name: "Jan Kowalski",
            email: "jan@test.pl",
            type: "Zamówienie druku",
            visitor: "v1",
            source: "google",
        }));
        // 139 zł druk + 160 zł projekt (designFee wariantu), a nie 1 zł z żądania
        expect(lead.details).toContain("Wizytówki (100 szt., laminat błysk, z projektem): 299 zł");
        expect(lead.details).toContain("Suma orientacyjna: 299 zł");
        expect(lead.details).toContain("Notatka: Na piątek");
        expect(lead.details).toMatch(/^Nr zamówienia: WD-/);
        expect(lead.details).toContain("Telefon: +48600100200");
        expect(lead.details).toContain("Realizacja: Odbiór w Rzeszowie po umówieniu (0 zł)");
        expect(mockSendMail).toHaveBeenCalledTimes(2);
        expect(mockSendMail.mock.calls[0][0].html).toContain("299 zł");
        expect(mockSendMail.mock.calls[0][0].html).not.toContain(">1 zł<");
    });

    it("TC-1b zapisuje wybrany laminat, a nieznany zamienia na domyślny", async () => {
        for (const [finish, zapis, kwota] of [["soft-touch", "soft-touch", 378], ["złocenie", "błysk", 299]]) {
            vi.clearAllMocks();
            mockLimit.mockResolvedValue({ data: [], error: null });
            await POST(makeReq({ ...ok, items: [{ productId: "wizytowki", qty: "100 szt.", withDesign: true, finish }] }));
            expect(mockInsert.mock.calls[0][0][0].details).toContain(`laminat ${zapis}, z projektem): ${kwota}`);
        }
    });

    it("TC-1c rabat 15% na kolejny druk jest policzony w sumie", async () => {
        const items = [{ productId: "wizytowki", qty: "200 szt.", withDesign: true }, { productId: "vouchery", qty: "100 szt.", withDesign: true }];
        await POST(makeReq({ ...ok, items }));
        // 388 + 449 - 15% ze 189 zł druku
        expect(mockInsert.mock.calls[0][0][0].details).toContain("Suma orientacyjna: 808,65 zł");
        expect(mockSendMail.mock.calls[1][0].html).toContain("-28,35 zł");
    });

    it("TC-1d pakiet 100 wizytówek z projektem nie łączy się z rabatem", async () => {
        const items = [{ productId: "wizytowki", qty: "100 szt.", withDesign: true }, { productId: "vouchery", qty: "100 szt.", withDesign: true }];
        await POST(makeReq({ ...ok, items }));
        expect(mockInsert.mock.calls[0][0][0].details).toContain("Suma orientacyjna: 748 zł");
        expect(mockInsert.mock.calls[0][0][0].details).not.toContain("Rabat");
    });

    it("TC-2 odrzuca pozycję spoza oferty i niczego nie zapisuje", async () => {
        const res = await POST(makeReq({ ...ok, items: [{ productId: "wizytowki", qty: "1 szt.", priceNum: 1 }] }));
        expect(res.status).toBe(400);
        expect((await res.json()).error).toMatch(/nieaktualna/);
        expect(mockInsert).not.toHaveBeenCalled();
        expect(mockSendMail).not.toHaveBeenCalled();
    });

    it("TC-3 ten sam koszyk w krótkim czasie nie dubluje wpisu ani maili", async () => {
        // Pierwsze zamówienie: zapamiętujemy treść, potem ten sam koszyk drugi raz.
        await POST(makeReq(ok));
        const firstDetails = mockInsert.mock.calls[0][0][0].details as string;
        vi.clearAllMocks();
        mockLimit.mockResolvedValueOnce({ data: [{ id: "l1", details: firstDetails }], error: null });
        const res = await POST(makeReq(ok));
        expect(res.status).toBe(200);
        expect((await res.json()).orderNo).toBe(firstDetails.slice("Nr zamówienia: ".length).split(" ")[0]);
        expect(mockInsert).not.toHaveBeenCalled();
        expect(mockSendMail).not.toHaveBeenCalled();
    });

    it("TC-4 błąd bazy nie blokuje maili", async () => {
        mockInsert.mockResolvedValueOnce({ data: null, error: { message: "DB down" } });
        const res = await POST(makeReq(ok));
        expect(res.status).toBe(200);
        expect(mockSendMail).toHaveBeenCalledTimes(2);
    });

    it("TC-5 błąd potwierdzenia dla klienta nie zwraca 500", async () => {
        mockSendMail
            .mockResolvedValueOnce({ data: { id: "a" }, error: null })
            .mockRejectedValueOnce(new Error("SMTP"));
        const res = await POST(makeReq(ok));
        expect(res.status).toBe(200);
    });

    it("TC-6 honeypot: cicho odrzuca bota", async () => {
        const res = await POST(makeReq({ ...ok, hp: "spam" }));
        expect(res.status).toBe(200);
        expect(mockInsert).not.toHaveBeenCalled();
        expect(mockSendMail).not.toHaveBeenCalled();
    });

    it("TC-7 pusty koszyk i zły e-mail dają 400", async () => {
        expect((await POST(makeReq({ ...ok, items: [] }))).status).toBe(400);
        expect((await POST(makeReq({ ...ok, email: "zly@" }))).status).toBe(400);
        expect(mockInsert).not.toHaveBeenCalled();
    });

    it("TC-8 escapuje HTML od klienta", async () => {
        await POST(makeReq({ ...ok, name: "<script>x</script>", note: "<b>pilne</b>" }));
        const html = mockSendMail.mock.calls[0][0].html as string;
        expect(html).not.toContain("<script>");
        expect(html).toContain("&lt;b&gt;pilne&lt;/b&gt;");
    });

    it("TC-9 brak lub zły telefon, brak sposobu odbioru: 400", async () => {
        expect((await POST(makeReq({ ...ok, phone: "" }))).status).toBe(400);
        expect((await POST(makeReq({ ...ok, phone: "12345" }))).status).toBe(400);
        expect((await POST(makeReq({ ...ok, fulfillment: "dron" }))).status).toBe(400);
        expect(mockInsert).not.toHaveBeenCalled();
    });

    it("TC-10 faktura na firmę: NIP z sumą kontrolną", async () => {
        const bad = await POST(makeReq({ ...ok, invoice: { kind: "firma", company: "ABC", nip: "1234567890" } }));
        expect(bad.status).toBe(400);
        expect((await bad.json()).error).toMatch(/NIP/);
        const good = await POST(makeReq({ ...ok, invoice: { kind: "firma", company: "ABC", nip: "526-000-12-46" } }));
        expect(good.status).toBe(200);
        expect(mockInsert.mock.calls[0][0][0].details).toContain("Faktura: firma: ABC, NIP 5260001246");
    });

    it("TC-11 własny projekt bez pliku blokuje wysyłkę", async () => {
        const items = [{ productId: "wizytowki", qty: "100 szt.", withDesign: false }];
        const res = await POST(makeReq({ ...ok, items }));
        expect(res.status).toBe(400);
        expect((await res.json()).error).toMatch(/plik/i);
        expect(mockInsert).not.toHaveBeenCalled();
        expect(mockSendMail).not.toHaveBeenCalled();
    });

    it("TC-12 plik z naszego katalogu: link 7 dni w mailu do właściciela", async () => {
        const items = [{ productId: "wizytowki", qty: "100 szt.", withDesign: false }];
        const res = await POST(makeReq({ ...ok, items, files: [{ path: FILE_PATH, name: "wizytowka.pdf", size: 2048 }] }));
        expect(res.status).toBe(200);
        expect(mockStorageFrom).toHaveBeenCalledWith("pliki-klientow");
        expect(mockSignedUrl).toHaveBeenCalledWith(FILE_PATH, 7 * 24 * 60 * 60);
        expect(mockSendMail.mock.calls[0][0].html).toContain("https://sb.test/podpisany");
        expect(mockSendMail.mock.calls[1][0].html).not.toContain("https://sb.test/podpisany");
    });

    it("TC-13 obca ścieżka albo plik, który nie dotarł: 400", async () => {
        const items = [{ productId: "wizytowki", qty: "100 szt.", withDesign: false }];
        const obca = await POST(makeReq({ ...ok, items, files: [{ path: "../sekrety.pdf", name: "x.pdf" }] }));
        expect(obca.status).toBe(400);
        mockSignedUrl.mockResolvedValueOnce({ data: null, error: { message: "Object not found" } });
        const brak = await POST(makeReq({ ...ok, items, files: [{ path: FILE_PATH, name: "x.pdf" }] }));
        expect(brak.status).toBe(400);
        expect((await brak.json()).error).toMatch(/nie dotarł/);
        expect(mockInsert).not.toHaveBeenCalled();
    });

    it("TC-14 paczkomat: wymagany kod, 13,99 zł liczone na serwerze", async () => {
        expect((await POST(makeReq({ ...ok, fulfillment: "paczkomat" }))).status).toBe(400);
        expect((await POST(makeReq({ ...ok, fulfillment: "paczkomat", delivery: { paczkomat: "12" } }))).status).toBe(400);
        const res = await POST(makeReq({ ...ok, fulfillment: "paczkomat", delivery: { paczkomat: " rze01m " }, deliveryPrice: 0 }));
        expect(res.status).toBe(200);
        const details = mockInsert.mock.calls[0][0][0].details as string;
        expect(details).toContain("Paczkomat InPost (13,99 zł), paczkomat RZE01M");
        // 139 + 160 + 13,99
        expect(details).toContain("Suma orientacyjna: 312,99 zł");
        expect(mockSendMail.mock.calls[1][0].html).toContain("14,99 zł");
    });

    it("TC-15 kurier: wymagany adres z kodem NN-NNN, 17,99 zł", async () => {
        const bad = await POST(makeReq({ ...ok, fulfillment: "kurier", delivery: { street: "Długa 1", postCode: "35001", city: "Rzeszów" } }));
        expect(bad.status).toBe(400);
        expect((await bad.json()).error).toMatch(/Kod pocztowy/);
        const good = await POST(makeReq({ ...ok, fulfillment: "kurier", delivery: { street: "Długa 1", postCode: "35-001", city: "Rzeszów" } }));
        expect(good.status).toBe(200);
        const details = mockInsert.mock.calls[0][0][0].details as string;
        expect(details).toContain("Kurier (17,99 zł), Długa 1, 35-001 Rzeszów");
        expect(details).toContain("Suma orientacyjna: 316,99 zł");
    });
});

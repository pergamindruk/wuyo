import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import type { Crew } from "@/lib/shop/crew";
import { crewExpired, crewLines, parseCrew, parseEntry } from "@/lib/shop/crew";
import { cleanTracking, filesDue, garmentNeeds, openProof, repeatLines, trackingUrl, waitsFor, withStage, type OrderRecord } from "@/lib/shop/order-model";
import { isPrivatePath } from "@/lib/private-path";

vi.mock("@/lib/rate-limit", () => ({ rateLimit: vi.fn().mockResolvedValue(true), getClientIp: vi.fn().mockReturnValue("127.0.0.1"), LIMITS: { brief: { limit: 5, windowMs: 60_000 } } }));
const noDb = vi.fn(() => { throw new Error("podgląd nie może dotknąć bazy"); });
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: noDb }));
vi.mock("@/lib/email", async (orig) => ({ ...(await orig<typeof import("@/lib/email")>()), sendEmail: vi.fn(() => { throw new Error("podgląd nie może wysłać maila"); }) }));
const assertLabUser = vi.fn();
vi.mock("@/lib/lab/require-user", () => ({ assertLabUser: () => assertLabUser() }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const TOKEN = "11111111-1111-4111-8111-111111111111";
const order = (change: Partial<OrderRecord> = {}): OrderRecord => ({
    kind: "zamowienie", source: "sklep", rev: 0, orderNo: "SK-1224-ABCD", token: TOKEN, createdAt: "2026-12-24T10:00:00Z",
    name: "Jan Kowalski", email: "jan@test.pl", phone: "600100200",
    lines: [{ input: { productId: "koszulka", quantity: 2, options: { color: "czarny", size: "L", placement: "przod" } }, name: "Koszulka", details: [], quantity: 2, total: 19800, needsFile: true, service: false, files: [] }],
    fulfillment: "paczkomat", deliveryText: "", invoiceText: "", note: "", serviceStart: null, total: 21199, stage: "podglad", history: [{ at: "2026-12-24T10:00:00Z", stage: "nowe" }],
    lateFiles: [], proofs: [{ id: "p1", path: "podglady/x.png", name: "x.png", message: "", sentAt: "2026-12-24T11:00:00Z", decision: null, decidedAt: null, note: "" }],
    term: "", tracking: "", paidAt: null, ownerNote: "", filesDeletedAt: null, ...change,
});
const post = (path: string, body: unknown, method = "POST") => new NextRequest(`http://localhost${path}`, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

beforeEach(() => { vi.stubEnv("SHOP_DEMO", "1"); vi.stubEnv("VERCEL", ""); assertLabUser.mockResolvedValue({ id: "u" }); });
afterEach(() => { vi.unstubAllEnvs(); vi.clearAllMocks(); });

describe("model zamówienia", () => {
    it("lista do hurtowni sumuje tylko zaakceptowane", () => {
        const a = order({ stage: "akceptacja" });
        const needs = garmentNeeds([a, { ...a, orderNo: "SK-1224-EFGH" }, order({ stage: "druk" }), order()]);
        expect(needs).toHaveLength(1);
        expect(needs[0]).toMatchObject({ size: "L", pieces: 4, orders: ["SK-1224-ABCD", "SK-1224-EFGH"] });
    });
    it("ponowne zamówienie nie liczy drugi raz projektu i nie używa skasowanych plików", () => {
        const o = order();
        o.lines[0].input.options.design = true;
        o.lines[0].files = [{ path: "a", name: "a.png", size: 1 }];
        expect(repeatLines(o)[0]).toMatchObject({ input: { options: { design: false } }, files: [{ path: "a" }] });
        expect(repeatLines({ ...o, filesDeletedAt: "x" })[0].files).toEqual([]);
    });
    it("numer paczki, śledzenie i kto ma ruch", () => {
        expect(cleanTracking("1234 5678-90")).toBe("1234567890");
        expect(cleanTracking("<script>")).toBeNull();
        expect(trackingUrl({ tracking: "12345678", fulfillment: "paczkomat" })).toContain("inpost.pl");
        expect(trackingUrl({ tracking: "12345678", fulfillment: "kurier" })).toBeNull();
        expect([waitsFor("nowe"), waitsFor("podglad"), waitsFor("wyslane")]).toEqual(["ja", "klient", "nikt"]);
    });
    it("pliki do skasowania dopiero po 2 latach od zamknięcia", () => {
        const o = withStage(order(), "zakonczone", "2027-01-10T10:00:00Z");
        expect(filesDue(o, new Date("2028-12-31"))).toBe(false);
        expect(filesDue(o, new Date("2029-01-11"))).toBe(true);
        expect(filesDue({ ...o, filesDeletedAt: "x" }, new Date("2030-01-11"))).toBe(false);
    });
    it("prywatne strony nie trafiają do statystyk", () => {
        expect(isPrivatePath(`/sklep/moje/zamowienie/${TOKEN}`)).toBe(true);
        expect(isPrivatePath("/sklep/koszyk")).toBe(false);
    });
});

describe("lista ekipy", () => {
    const crew = { kind: "ekipa", rev: 0, adminToken: "a", joinToken: "b", closed: false, createdAt: "2026-12-24T10:00:00Z", ...parseCrew({ title: "Ekipa", productId: "koszulka", color: "czarny", placement: "plecy", withNames: true }) } as Crew;
    it("odrzuca zły produkt, kolor i rozmiar", () => {
        expect(parseCrew({ title: "x", productId: "wizytowki" })).toHaveProperty("error");
        expect(parseCrew({ title: "x", productId: "koszulka", color: "tęczowy" })).toHaveProperty("error");
        expect(parseEntry(crew, { person: "Ala", size: "XXXXL" })).toHaveProperty("error");
    });
    it("dzieli na rozmiary oraz sztuki z napisem i bez, nikogo nie gubi", () => {
        const entries = [...Array.from({ length: 30 }, (_, i) => ({ size: "L", print: `N${i}` })), { size: "L", print: "" }, { size: "M", print: "" }];
        const lines = crewLines(crew, entries);
        expect(lines.reduce((s, l) => s + l.quantity, 0)).toBe(32);
        expect(lines.filter((l) => l.options.names).flatMap((l) => l.options.names!.split(", "))).toHaveLength(30);
    });
    it("wygasa po 60 dniach", () => {
        expect(crewExpired(crew, new Date("2027-02-20"))).toBe(false);
        expect(crewExpired(crew, new Date("2027-02-23"))).toBe(true);
    });
    it("link ekipy pozwala się dopisać, ale nie zarządzać", async () => {
        const { POST, PUT, PATCH } = await import("@/app/api/shop/crew/route");
        const { crewByToken, crewEntries } = await import("@/lib/shop/crew-store");
        const { adminToken } = await (await POST(post("/x", { title: "Ekipa", productId: "koszulka", color: "czarny", placement: "przod" }))).json();
        const { row } = (await crewByToken(adminToken))!;
        const join = row.data.joinToken;
        expect((await PUT(post("/x", { token: join, person: "Ala", size: "M", print: "ALA" }, "PUT"))).status).toBe(200);
        const [entry] = await crewEntries(row.data);
        expect(entry).toMatchObject({ person: "Ala", size: "M", print: "" });
        expect((await PATCH(post("/x", { token: join, action: "delete" }, "PATCH"))).status).toBe(404);
        expect((await PATCH(post("/x", { token: adminToken, action: "close" }, "PATCH"))).status).toBe(200);
        expect((await PUT(post("/x", { token: join, person: "Ola", size: "M" }, "PUT"))).status).toBe(409);
        expect((await PATCH(post("/x", { token: adminToken, action: "remove", entryId: entry.entryId }, "PATCH"))).status).toBe(200);
        expect(await crewEntries(row.data)).toHaveLength(0);
        await PATCH(post("/x", { token: adminToken, action: "delete" }, "PATCH"));
        expect(await crewByToken(join)).toBeNull();
    });
});

describe("akceptacja podglądu i panel", () => {
    const seed = async (o: OrderRecord) => (await import("@/lib/shop/orders")).saveOrder(o);
    const read = async (no: string) => (await (await import("@/lib/shop/orders")).orderByNo(no))!.data;
    const decide = async (body: unknown) => (await import("@/app/api/shop/decision/route")).POST(post("/x", body));

    it("zapisuje decyzję z datą, a drugiej i cudzej nie przyjmuje", async () => {
        await seed(order());
        expect((await decide({ token: TOKEN.replace("1", "2"), proof: "p1", decision: "akceptacja" })).status).toBe(404);
        expect((await decide({ token: TOKEN, proof: "stary", decision: "akceptacja" })).status).toBe(409);
        expect((await decide({ token: TOKEN, proof: "p1", decision: "poprawki", note: "" })).status).toBe(400);
        expect((await decide({ token: TOKEN, proof: "p1", decision: "akceptacja" })).status).toBe(200);
        const o = await read("SK-1224-ABCD");
        expect(o).toMatchObject({ stage: "akceptacja", rev: 1 });
        expect(o.proofs[0].decidedAt).toBeTruthy();
        expect(openProof(o)).toBeNull();
        expect((await decide({ token: TOKEN, proof: "p1", decision: "poprawki", note: "jednak nie" })).status).toBe(409);
    });

    it("panel: podgląd, etap, wpłata, pliki; w trybie podglądu bez bazy i maili", async () => {
        const a = await import("@/app/lab/zamowienia/actions");
        await seed(order({ orderNo: "SK-1224-PANE", token: "22222222-2222-4222-8222-222222222222", stage: "nowe", proofs: [] }));
        const no = "SK-1224-PANE";
        expect(await a.prepareProof(no, { name: "x.exe", size: 10, type: "" })).toHaveProperty("error");
        const slot = await a.prepareProof(no, { name: "x.png", size: 10, type: "image/png" });
        if ("error" in slot) throw new Error(slot.error);
        expect((await a.sendProof(no, { path: "podglady/SK-1224-ABCD/" + slot.path.split("/")[2], name: "x.png" }, "", "")).ok).toBe(false);
        expect((await a.sendProof(no, { path: slot.path, name: "x.png" }, "Hej", "do piątku")).ok).toBe(true);
        expect(await read(no)).toMatchObject({ stage: "podglad", term: "do piątku", proofs: [{ message: "Hej" }] });
        expect((await a.setStage(no, "podglad", true)).ok).toBe(false);
        expect((await a.saveDetails(no, { term: "", tracking: "!!", ownerNote: "" })).ok).toBe(false);
        expect((await a.deleteOrderFiles(no)).ok).toBe(false);
        expect((await a.setPaid(no, true)).ok).toBe(true);
        expect((await a.remindPayment(no)).ok).toBe(false);
        expect((await a.setStage(no, "zakonczone", true)).ok).toBe(true);
        expect((await a.deleteOrderFiles(no)).ok).toBe(true);
        expect((await read(no)).filesDeletedAt).toBeTruthy();
        expect(noDb).not.toHaveBeenCalled();
    });

    it("każda akcja panelu wymaga logowania", async () => {
        const a = await import("@/app/lab/zamowienia/actions");
        assertLabUser.mockRejectedValue(new Error("brak logowania"));
        const no = "SK-1224-ABCD";
        const f = { path: "podglady/x", name: "x" };
        for (const call of [() => a.prepareProof(no, { name: "x.png", size: 1, type: "" }), () => a.sendProof(no, f, "", ""), () => a.setStage(no, "druk", true), () => a.saveDetails(no, { term: "", tracking: "", ownerNote: "" }), () => a.setPaid(no, true), () => a.remindPayment(no), () => a.deleteOrderFiles(no)]) {
            await expect(call()).rejects.toThrow("brak logowania");
        }
    });
});

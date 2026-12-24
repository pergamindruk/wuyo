import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { OrderRecord } from "@/lib/shop/order-model";

let user: { id: string } | null = { id: "u" };
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { getUser: async () => ({ data: { user } }) } }) }));
vi.mock("@/app/lab/zamowienia/actions", () => ({}));
vi.mock("next/navigation", () => ({ redirect: (to: string) => { throw new Error(`redirect ${to}`); }, notFound: () => { throw new Error("404"); }, usePathname: () => "/lab" }));

const file = { path: "zamowienia/2026-12/a.png", name: "logo.png", size: 2048 };
const base: OrderRecord = {
    kind: "zamowienie", source: "sklep", rev: 0, orderNo: "SK-1224-LABA", token: "33333333-3333-4333-8333-333333333333", createdAt: "2026-12-24T10:00:00Z",
    name: "Jan Kowalski", email: "jan@test.pl", phone: "600100200",
    lines: [{ input: { productId: "koszulka", quantity: 3, options: { color: "czarny", size: "XL", placement: "przod" } }, name: "Koszulka", details: ["kolor: czarny"], quantity: 3, total: 29700, needsFile: true, service: false, files: [file] }],
    fulfillment: "paczkomat", deliveryText: "Paczkomat RZE01M", invoiceText: "bez NIP", note: "Pilne", serviceStart: "now", total: 29700, stage: "akceptacja", history: [{ at: "2026-12-24T10:00:00Z", stage: "nowe" }],
    lateFiles: [], proofs: [{ id: "p", path: "podglady/x.png", name: "x.png", message: "", sentAt: "2026-12-24T11:00:00Z", decision: "akceptacja", decidedAt: "2026-12-24T12:00:00Z", note: "" }],
    term: "do piątku", tracking: "", paidAt: null, ownerNote: "", filesDeletedAt: null,
};

beforeEach(() => { vi.stubEnv("SHOP_DEMO", "1"); vi.stubEnv("VERCEL", ""); user = { id: "u" }; });
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

describe("/lab/zamowienia", () => {
    it("lista: zamówienie, stan wpłaty i ubrania do hurtowni", async () => {
        await (await import("@/lib/shop/orders")).saveOrder(base);
        const Page = (await import("@/app/lab/zamowienia/page")).default;
        render(await Page({ searchParams: Promise.resolve({}) }));
        expect(screen.getByText("Jan Kowalski")).toBeInTheDocument();
        expect(screen.getByText("nieopłacone")).toBeInTheDocument();
        expect(screen.getByRole("row", { name: /czarny XL 3 SK-1224-LABA/i })).toBeInTheDocument();
    });

    it("karta: pliki, dane, decyzja z datą i ostrzeżenie o braku wpłaty", async () => {
        const Page = (await import("@/app/lab/zamowienia/[orderNo]/page")).default;
        render(await Page({ params: Promise.resolve({ orderNo: base.orderNo }) }));
        expect(screen.getByRole("link", { name: /logo.png/ })).toBeInTheDocument();
        expect(screen.getByText(/Zaakceptowana/)).toBeInTheDocument();
        expect(screen.getByText(/nie jest jeszcze opłacone/)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Przestaw na: W druku" })).toBeInTheDocument();
        await expect(Page({ params: Promise.resolve({ orderNo: "SK-1224-BRAK" }) })).rejects.toThrow("404");
    });

    it("bez logowania odsyła do logowania", async () => {
        user = null;
        const List = (await import("@/app/lab/zamowienia/page")).default;
        const One = (await import("@/app/lab/zamowienia/[orderNo]/page")).default;
        await expect(List({ searchParams: Promise.resolve({}) })).rejects.toThrow("redirect /lab/login");
        await expect(One({ params: Promise.resolve({ orderNo: base.orderNo }) })).rejects.toThrow("redirect /lab/login");
    });
});

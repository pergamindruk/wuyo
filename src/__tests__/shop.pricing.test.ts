import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { SHOP_PRODUCTS, getProduct } from "@/data/shop/products";
import { buildLines, initialConfig } from "@/lib/shop/configurator";
import { checkoutErrors } from "@/lib/shop/checkout";
import { EMPTY_CHECKOUT, legacyToLine } from "@/lib/shop/cart";
import { deliveryOptions, shopDeliveryPrice } from "@/lib/shop/delivery";
import { garmentImage, sampleImage } from "@/lib/shop/preview";
import { parseLine, percentUp, priceCart, type LineInput, type LineOptions } from "@/lib/shop/pricing";
import { promoCodes } from "@/lib/shop/promo";

function line(productId: string, quantity: number, options: LineOptions): LineInput {
    const l = parseLine({ productId, quantity, options });
    if (!l) throw new Error(`Niepoprawna pozycja w teście: ${productId}`);
    return l;
}
const tee = (n: number, size = "L", extra: LineOptions = {}) => line("koszulka", n, { color: "czarny", size, placement: "przod", ...extra });
const hoodie = (n: number) => line("bluza", n, { color: "czarny", size: "L", placement: "przod" });
const print = (id: string, variant: string, o: LineOptions = {}) => line(id, 1, { variant, ...o });

describe("ceny w sklepie", () => {
    it.each([[1, 9900], [4, 9900], [5, 8000], [19, 8000], [20, 6000]])("koszulka: %i szt. po %i gr", (n, unit) => {
        expect(priceCart([tee(n)]).total).toBe(n * unit);
    });
    it.each([[1, 24900], [5, 21000], [20, 17000]])("bluza: %i szt. po %i gr", (n, unit) => {
        expect(priceCart([hoodie(n)]).total).toBe(n * unit);
    });
    it("próg liczy razem rozmiary i kolory tego samego produktu, ale nie różne produkty", () => {
        const c = priceCart([tee(3, "M"), tee(2, "XL"), hoodie(1)]);
        expect(c.lines.map((l) => l.unit)).toEqual([8000, 8000, 24900]);
    });
    it("imię albo numer to 19 zł za każdą sztukę", () => {
        expect(priceCart([tee(2, "L", { names: "Kasia, Tomek" })]).total).toBe(2 * (9900 + 1900));
    });
    it("drugi nadruk to 25 zł za sztukę i idzie w inne miejsce niż pierwszy", () => {
        const c = priceCart([tee(3, "L", { second: true })]);
        expect(c.total).toBe(3 * (9900 + 2500));
        expect(c.lines[0].details).toContain("drugi nadruk: plecy");
        expect(priceCart([line("bluza", 1, { color: "czarny", size: "L", placement: "plecy", second: true })]).lines[0].details).toContain("drugi nadruk: lewa pierś");
    });
    it("usługą jest projekt, zestaw z projektem i nadruk na ubraniach klienta", () => {
        const service = (l: LineInput) => priceCart([l]).lines[0].service;
        expect([tee(1), print("wizytowki", "50 szt.")].map(service)).toEqual([false, false]);
        expect([print("wizytowki", "50 szt.", { design: true }), line("wlasna-odziez", 1, { area: "a5" }), line("zestaw-ekipa", 1, { color: "czarny", sizesNote: "5 × L" })].map(service)).toEqual([true, true, true]);
    });
    it("dopłaty do naklejek liczą się osobno, w górę do pełnej złotówki", () => {
        expect(percentUp(11900, 25)).toBe(3000); // 29,75 zł
        expect(percentUp(11900, 20)).toBe(2400); // 23,80 zł
        expect(priceCart([print("naklejki", "50 szt.", { extras: ["wodoodporna", "laminat"] })]).total).toBe(11900 + 3000 + 2400);
    });
    it("najdroższy druk w pełnej cenie, każdy kolejny 15% taniej, projekt nigdy", () => {
        const c = priceCart([print("naklejki", "50 szt."), print("wizytowki", "200 szt.", { design: true })]);
        const [stickers, cards] = c.lines;
        expect(cards.discount).toBe(0);
        expect(stickers.discount).toBe(Math.round(11900 * 0.15));
        expect(c.total).toBe(18900 + cards.design + 11900 - 1785);
        expect(cards.design).toBeGreaterThan(0);
    });
    it("rabat od 199 zł zamówienia i nie z pakietem", () => {
        expect(priceCart([print("wizytowki", "50 szt."), print("koperty", "25 szt.")]).multiDiscount).toBe(0); // 188 zł
        expect(priceCart([print("wizytowki", "50 szt."), print("naklejki", "50 szt.")]).multiDiscount).toBe(1485); // 218 zł
        expect(priceCart([print("wizytowki", "100 szt.", { design: true }), print("naklejki", "50 szt.")]).multiDiscount).toBe(0);
    });
    it("odzież i zestaw nie dostają rabatu na druk i go nie uruchamiają", () => {
        const bundle = line("zestaw-ekipa", 1, { color: "czarny", sizesNote: "5 × L" });
        expect(priceCart([bundle, tee(1), print("wizytowki", "50 szt.")]).multiDiscount).toBe(0);
    });
    it("kod rabatowy nie obejmuje projektu", () => {
        const c = priceCart([print("wizytowki", "100 szt.", { design: true })], 10);
        expect(c.promoDiscount).toBe(1390);
    });
    it("wszystkie kwoty są całkowite", () => {
        const c = priceCart([print("naklejki", "50 szt.", { extras: ["laminat"] }), print("koperty", "25 szt."), print("magnesy", "50 szt.")], 7);
        for (const n of [c.total, c.multiDiscount, c.promoDiscount, ...c.lines.map((l) => l.total)]) expect(Number.isInteger(n)).toBe(true);
    });
});

describe("sprawdzanie pozycji", () => {
    it.each([
        ["nieznany produkt", { productId: "auto", quantity: 1, options: {} }],
        ["produkt na wycenę", { productId: "polo-haft", quantity: 5, options: {} }],
        ["brak rozmiaru", { productId: "koszulka", quantity: 1, options: { color: "czarny", placement: "przod" } }],
        ["kolor spoza oferty", { productId: "bluza", quantity: 1, options: { color: "bialy", size: "L", placement: "przod" } }],
        ["ułamek sztuki", { productId: "koszulka", quantity: 1.5, options: { color: "czarny", size: "L", placement: "przod" } }],
        ["ujemna liczba", { productId: "koszulka", quantity: -1, options: { color: "czarny", size: "L", placement: "przod" } }],
        ["nakład spoza cennika", { productId: "wizytowki", quantity: 1, options: { variant: "7 szt." } }],
        ["śmieci", "x"],
        ["nic", null],
    ])("odrzuca: %s", (_, raw) => expect(parseLine(raw)).toBeNull());

    it("wyrzuca nieznane pola i cenę z przeglądarki", () => {
        const l = parseLine({ productId: "koszulka", quantity: 1, price: 1, options: { color: "czarny", size: "L", placement: "przod", price: 1 } });
        expect(JSON.stringify(l)).not.toContain("price");
    });
});

describe("konfigurator", () => {
    const shirt = getProduct("koszulka")!;
    const crew = getProduct("zestaw-ekipa")!;
    it("bez rozmiaru mówi, czego brakuje", () => {
        expect(buildLines(shirt, initialConfig(shirt))).toEqual({ error: { field: "size", message: "Wybierz rozmiar." } });
    });
    it("kilka rozmiarów to kilka pozycji, a lista imion nie zlewa się w jedno", () => {
        const r = buildLines(shirt, { ...initialConfig(shirt), multi: true, sizes: { M: 2, L: 0, XL: 1 }, namesOn: true, names: "Kasia 7\n\nTomek 9" });
        expect("lines" in r && r.lines.map((l) => [l.options.size, l.quantity, l.options.names])).toEqual([["M", 2, "Kasia 7, Tomek 9"], ["XL", 1, "Kasia 7, Tomek 9"]]);
    });
    it("zestaw wymaga dokładnie 5 koszulek", () => {
        expect("error" in buildLines(crew, { ...initialConfig(crew), sizes: { M: 4 } })).toBe(true);
        expect("error" in buildLines(crew, { ...initialConfig(crew), sizes: { M: 6 } })).toBe(true);
        const r = buildLines(crew, { ...initialConfig(crew), sizes: { M: 2, L: 3 } });
        expect("lines" in r && r.lines[0].options.sizesNote).toBe("2 × M, 3 × L");
    });
    it("każdy produkt ze sklepu poza wyceną da się dodać do koszyka", () => {
        for (const p of SHOP_PRODUCTS.filter((x) => x.kind !== "quote")) {
            const r = buildLines(p, { ...initialConfig(p), size: "L", sizes: p.kind === "bundle" ? { L: p.pieces } : {} });
            expect("lines" in r, p.id).toBe(true);
        }
    });
});

describe("katalog", () => {
    it("każde zdjęcie istnieje, także kolory i warstwy nadruku", () => {
        const paths = SHOP_PRODUCTS.flatMap((p) => [
            p.image,
            ...p.gallery.map((g) => g.src),
            ...(p.kind === "apparel" ? p.colors.flatMap((c) => [garmentImage(p.garment, c), sampleImage(p.garment, c)]) : []),
        ]);
        expect(paths.filter((x) => !existsSync(`public${x}`))).toEqual([]);
    });
    it("powiązane produkty i adresy się zgadzają", () => {
        expect(SHOP_PRODUCTS.flatMap((p) => p.related).filter((id) => !getProduct(id))).toEqual([]);
        expect(new Set(SHOP_PRODUCTS.map((p) => p.slug)).size).toBe(SHOP_PRODUCTS.length);
    });
});

describe("dostawa", () => {
    const price = (l: LineInput[]) => shopDeliveryPrice("paczkomat", l, 0);
    it("mała paczka 16,99, większa 18,99, bardzo duża bez Paczkomatu", () => {
        expect(price([hoodie(2)])).toBe(1699);
        expect(price([hoodie(3)])).toBe(1899);
        expect(price([hoodie(8)])).toBe(1899);
        expect(price([hoodie(9)])).toBeNull();
        expect(shopDeliveryPrice("kurier", [hoodie(9)], 0)).toBe(2599);
        expect(shopDeliveryPrice("odbior", [hoodie(9)], 0)).toBe(0);
        expect(shopDeliveryPrice("golab", [hoodie(1)], 0)).toBeNull();
    });
    it("dostawa jest płatna przy każdej wartości zamówienia", () => {
        expect(shopDeliveryPrice("kurier", [tee(3)], priceCart([tee(3)]).total)).toBe(2099);
        expect(shopDeliveryPrice("paczkomat", [tee(3)], 500000)).toBe(1699);
        expect(shopDeliveryPrice("kurier", [hoodie(1)], priceCart([hoodie(1)]).total)).toBe(2099);
        expect(shopDeliveryPrice("paczkomat", [tee(1)], 28999)).toBe(1699);
    });
    it("pokazuje trzy sposoby", () => expect(deliveryOptions([tee(1)], 0)).toHaveLength(3));
});

describe("dane klienta, kody, stary koszyk", () => {
    const good = { ...EMPTY_CHECKOUT, name: "Anna Nowak", email: "anna@firma.pl", phone: "600 100 200", paczkomat: "RZE01M" };
    it("poprawne dane przechodzą, puste pokazują błędy w kolejności pól", () => {
        expect(checkoutErrors(good, [tee(1)], 0)).toEqual({});
        expect(Object.keys(checkoutErrors(EMPTY_CHECKOUT, [tee(1)], 0))).toEqual(["name", "email", "phone", "paczkomat"]);
        expect(Object.keys(checkoutErrors({ ...good, invoiceKind: "firma", nip: "123" }, [tee(1)], 0))).toEqual(["company", "nip"]);
    });
    it("kody rabatowe czyta tylko z poprawnych wpisów", () => {
        expect([...promoCodes("wuyo10:10, ZLY:abc,ZA_DUZO:90,X:5")]).toEqual([["WUYO10", 10], ["X", 5]]);
        expect(promoCodes("").size).toBe(0);
    });
    it("przenosi pozycję ze starego koszyka, a wycenę indywidualną pomija", () => {
        const [cards] = legacyToLine({ productId: "wizytowki", qty: "100 szt.", withDesign: true, finish: "mat", priceNum: 1 });
        expect(priceCart([cards.input]).total).toBe(29900);
        expect(legacyToLine({ productId: "plakaty", qty: "A4", withDesign: false })).toHaveLength(1);
        expect(legacyToLine({ productId: "plakaty", qty: "10+ szt.", withDesign: false })).toEqual([]);
    });
});

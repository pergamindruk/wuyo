import fs from "fs";
import path from "path";
import { describe, expect, it } from "vitest";
import { calcPrice, type DrukType, type Selection } from "@/app/(main)/kalkulator/calc-price";
import { COMBO_PACKAGES, formatPln, printRows } from "@/data/offer";
import { CARD, fillPrices } from "@/data/price-tokens";
import { PRINT_PRODUCTS, nextPrintDiscountGrosze, priceFor, pricedLine } from "@/data/print-products";
import { getProduct } from "@/data/shop/products";
import { getAllPosts, getPost } from "@/lib/blog";
import { CHAT_SYSTEM_PROMPT } from "@/lib/chat-prompt";
import { CATALOG_BY_ID } from "@/lib/lab/wycena/catalog";
import { priceCart } from "@/lib/shop/pricing";

// Decyzja właściciela z 25.12.2026. Jedyna druga kopia cen wizytówek, celowo: pilnuje źródła.
const DECISION = {
    mat: { 50: 99, 100: 139, 200: 189, 500: 289, 1000: 429 },
    "soft-touch": { 50: 129, 100: 179, 200: 249, 500: 379, 1000: 569 },
} as const;
const PACKAGE = 299;
const DESIGN = 199;

const base: Selection = {
    service: "druk", logoType: null, brandbook: false, wwwType: null, wwwPages: null,
    drukType: null, drukQty: null, drukFinish: null, drukMode: "file", drukExtras: [],
    apparelType: null, apparelQty: 1, socialPosts: null, timeline: "standard",
};

const cases = Object.entries(DECISION).flatMap(([finish, prices]) =>
    Object.entries(prices).map(([pieces, price]) => {
        const design = finish === "mat" && pieces === "100" ? PACKAGE : price + DESIGN;
        return [finish, pieces, price, design] as const;
    }),
);

describe("wizytówki: ta sama cena wszędzie", () => {
    it("cennik ma dokładnie te nakłady", () => {
        expect(PRINT_PRODUCTS.find((p) => p.id === "wizytowki")!.variants.map((v) => v.qty)).toEqual(Object.keys(DECISION.mat).map((n) => `${n} szt.`));
    });

    it.each(cases)("%s, %s szt.: plik %s zł, z projektem %s zł", (finish, pieces, file, design) => {
        const qty = `${pieces} szt.`;
        const row = printRows().find((r) => r.name.startsWith("Wizytówki") && r.name.includes(finish) && r.qty === qty)!;
        expect([row.fileOnly, row.withDesign]).toEqual([file * 100, design * 100]);
        expect(CHAT_SYSTEM_PROMPT).toContain(`- ${row.name}, ${qty}: z gotowego pliku ${formatPln(file * 100)}, z projektem ${formatPln(design * 100)}`);
        for (const f of finish === "mat" ? ["mat", "błysk"] : [finish]) {
            for (const [withDesign, price] of [[false, file], [true, design]] as const) {
                expect(pricedLine({ productId: "wizytowki", qty, withDesign, finish: f })?.priceNum).toBe(price);
                expect(calcPrice({ ...base, drukType: "wizytowki", drukQty: qty, drukFinish: f, drukMode: withDesign ? "design" : "file" })).toEqual({ low: price, high: price, exact: true });
                expect(priceCart([{ productId: "wizytowki", quantity: 1, options: { variant: qty, finish: f, design: withDesign } }]).total).toBe(price * 100);
            }
        }
        expect(CATALOG_BY_ID.get(`d-wiz-${finish === "mat" ? "" : "st-"}${pieces}`)?.cenaGrosze).toBe(file * 100);
    });
});

describe("pozostały druk: cennik = czat = kalkulator = koszyk", () => {
    const calcTypes: DrukType[] = ["ulotki", "vouchery", "naklejki", "magnesy", "koperty"];
    it.each(calcTypes)("%s", (id) => {
        const product = PRINT_PRODUCTS.find((p) => p.id === id)!;
        const rows = printRows().filter((r) => r.name === product.name);
        expect(rows.map((r) => r.qty)).toEqual(product.variants.filter((v) => v.priceNum > 0).map((v) => v.qty));
        for (const r of rows) {
            expect(CHAT_SYSTEM_PROMPT).toContain(`- ${r.name}, ${r.qty}: z gotowego pliku ${formatPln(r.fileOnly)}, z projektem ${formatPln(r.withDesign)}`);
            for (const [withDesign, price] of [[false, r.fileOnly], [true, r.withDesign]] as const) {
                expect(pricedLine({ productId: id, qty: r.qty, withDesign })!.priceNum * 100).toBe(price);
                expect(calcPrice({ ...base, drukType: id, drukQty: r.qty, drukMode: withDesign ? "design" : "file" })!.low * 100).toBe(price);
            }
        }
    });
});

describe("rabat na kolejny druk: /druk = sklep", () => {
    const ids = [["wizytowki", "50 szt."], ["wizytowki", "100 szt."], ["wizytowki", "500 szt."], ["naklejki", "50 szt."], ["koperty", "25 szt."]] as const;
    it("ta sama kwota rabatu dla każdej pary produktów", () => {
        for (const a of ids) for (const b of ids) for (const design of [false, true]) {
            const pair = [{ id: a[0], qty: a[1], design }, { id: b[0], qty: b[1], design: false }];
            if (pair.some((p) => !getProduct(p.id))) throw new Error("Brak produktu w sklepie");
            const print = nextPrintDiscountGrosze(pair.map((p) => pricedLine({ productId: p.id, qty: p.qty, withDesign: p.design })!));
            const shop = priceCart(pair.map((p) => ({ productId: p.id, quantity: 1, options: { variant: p.qty, design: p.design } }))).multiDiscount;
            expect(print, JSON.stringify(pair)).toBe(shop);
        }
    });
    it("czat zna próg", () => {
        expect(CHAT_SYSTEM_PROMPT).toContain("działa od 199 zł wartości zamówienia przed rabatem");
    });
});

describe("teksty bez własnej kopii cen", () => {
    const SRC = path.join(process.cwd(), "src");
    const walk = (dir: string): string[] =>
        fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
    const rel = (f: string) => path.relative(SRC, f).replace(/\\/g, "/");
    const files = walk(SRC).filter((f) => /\.(tsx?|mdx)$/.test(f) && !rel(f).startsWith("__tests__/") && rel(f) !== "data/print-products.ts");

    const amounts = new Set<number>(Object.values(CARD));
    // Najbliższy produkt przed kwotą: jeśli to wizytówki, kwota musi iść z CARD albo {{cena:…}}.
    const CARDS_WORD = /wizytów\w*|wizytow\w*|business cards?/gi;
    const OTHER_WORD = /koszulk\w*|bluz\w*|odzież\w*|vouch\w*|naklej\w*|etykiet\w*|ulot\w*|magnes\w*|kopert\w*|menu\b|logo\w*|stron\w*|flyers?|stickers?|t-shirts?|hood\w*|websites?|rynk\w*|drukarni\w*|market|print shops?/gi;
    const last = (re: RegExp, s: string) => [...s.matchAll(re)].at(-1)?.index ?? -1;

    it("żaden plik nie ma wpisanej ceny wizytówek", () => {
        const found: string[] = [];
        for (const file of files) {
            fs.readFileSync(file, "utf-8").split(/\r?\n/).forEach((text, i) => {
                if (/^\s*(\/\/|\*|\/\*)/.test(text)) return;
                for (const m of text.matchAll(/(?<![\d–\-,.])(?<!\d )(\d{2,3})(?=(?: |\u00a0)?(?:zł|PLN)(?![a-ząćęłńóśźż]))/g)) {
                    const before = text.slice(0, m.index).replace(/w formacie wizytówki/g, "");
                    if (amounts.has(Number(m[1])) && last(CARDS_WORD, before) > last(OTHER_WORD, before)) found.push(`${rel(file)}:${i + 1} …${before.slice(-50)}${m[0]}`);
                }
            });
        }
        expect(found).toEqual([]);
    });

    it("wpisy: znaczniki cen są zamienione, także w nagłówku", () => {
        for (const locale of ["pl", "en"] as const) {
            for (const meta of getAllPosts(locale)) expect(JSON.stringify([meta, getPost(meta.slug, locale)]), meta.slug).not.toContain("{{cena");
        }
        expect(getPost("ile-kosztuje-druk-wizytowek").content).toContain("| 1000 szt. | 429 zł | 628 zł |");
        expect(getPost("business-card-printing-cost", "en").content).toContain("| 200 pcs | 189 PLN | 388 PLN |");
    });

    it("zestawy i dostawa w znacznikach mają kwoty z cennika", () => {
        expect(fillPrices("{{cena:zestaw-start}}/{{cena:zestaw-ekipa}}")).toBe(COMBO_PACKAGES.slice(0, 2).map((c) => c.price / 100).join("/"));
        expect(fillPrices("{{cena:paczkomat}} {{cena:kurier}}")).toBe("16,99 20,99");
        expect(fillPrices("{{cena:d50+1699+229}}", "en")).toBe("2,226");
        expect(() => fillPrices("{{cena:nie-ma}}")).toThrow(/Nieznana cena/);
    });

    it("kwota w cenniku i w tekstach to ta sama funkcja", () => {
        const p = PRINT_PRODUCTS.find((x) => x.id === "wizytowki")!;
        expect(CARD.d100).toBe(priceFor(p, p.variants[1], true, "mat"));
    });
});

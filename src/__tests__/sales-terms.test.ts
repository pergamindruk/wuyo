import { describe, expect, it } from "vitest";
import { SALES_TERMS } from "@/data/sales-terms";
import { SERVICE_START } from "@/data/shop/legal-lines";
import { salesTermsAttachmentHtml, termsAttachmentHtml } from "@/lib/shop/email";

describe("regulamin dołączany do maila", () => {
    it("ma wszystkie punkty, wzór odstąpienia i żądanie wcześniejszego startu", () => {
        const html = salesTermsAttachmentHtml();
        for (const s of SALES_TERMS) expect(html).toContain(s.title);
        expect(html).toContain("Wzór odstąpienia od umowy");
        expect(html).toContain(SERVICE_START.now.text);
        // Odwołania do numerów punktów dotyczą tylko regulaminu sklepu.
        expect(html).not.toMatch(/\(punkt \d|z punktu \d|\/sklep/);
    });

    it("sklep dalej wysyła własny regulamin", () => {
        expect(termsAttachmentHtml()).toContain("Regulamin sklepu WUYO");
    });
});

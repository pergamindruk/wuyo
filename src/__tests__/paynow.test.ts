import { describe, it, expect } from "vitest";
import { createHmac } from "node:crypto";

import { requestSignature, verifyNotificationSignature, isPaymentId } from "@/lib/paynow";

// Klucze testowe z dokumentacji Paynow (sandbox), nie produkcyjne.
const API_KEY = "97a55694-5478-43b5-b406-fb49ebfdd2b5";
const SIG_KEY = "b305b996-bca5-4404-a0b7-2ccea3d2b64b";

describe("Paynow v3", () => {
    it("podpis żądania zgadza się z przykładem z dokumentacji", () => {
        expect(requestSignature(SIG_KEY, API_KEY, "d243fdb3-c287-484a-bb9c-58536f2794c1", "")).toBe(
            "fXwLZRwo0WiGll90PPl5oULX9VKA0gpFA/3+E+NRp5E="
        );
    });

    it("weryfikuje podpis powiadomienia z surowego ciała", () => {
        const body = '{"paymentId":"NOLV-8F9-08K-WGD","externalId":"12345","status":"CONFIRMED","modifiedAt":"2018-12-12T13:24:52"}';
        const sig = createHmac("sha256", SIG_KEY).update(body).digest("base64");
        expect(verifyNotificationSignature(body, sig, SIG_KEY)).toBe(true);
        expect(verifyNotificationSignature(body + " ", sig, SIG_KEY)).toBe(false);
        expect(verifyNotificationSignature(body, null, SIG_KEY)).toBe(false);
    });

    it("rozpoznaje identyfikator płatności", () => {
        expect(isPaymentId("NOLV-8F9-08K-WGD")).toBe(true);
        expect(isPaymentId("../etc")).toBe(false);
    });
});

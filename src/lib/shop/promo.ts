/**
 * Kody rabatowe z SHOP_PROMO_CODES, np. „WUYO10:10,ZIMA:5”. Lista żyje tylko na serwerze,
 * więc nie da się jej podejrzeć w kodzie strony.
 */
export function promoCodes(env = process.env.SHOP_PROMO_CODES): Map<string, number> {
    const out = new Map<string, number>();
    for (const part of (env ?? "").split(",")) {
        const [code, percent] = part.split(":").map((x) => x.trim());
        const p = Number(percent);
        if (code && Number.isInteger(p) && p > 0 && p <= 50) out.set(code.toUpperCase(), p);
    }
    return out;
}

/** Procent rabatu albo null, gdy kodu nie ma. */
export function promoPercent(code: unknown): { code: string; percent: number } | null {
    if (typeof code !== "string") return null;
    const clean = code.trim().toUpperCase().slice(0, 40);
    const percent = promoCodes().get(clean);
    return percent ? { code: clean, percent } : null;
}

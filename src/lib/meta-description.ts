/** Limit opisu w wynikach Google. */
export const META_LIMIT = 155;

/**
 * Skraca zajawkę do opisu meta: tyle pełnych zdań, ile się mieści.
 * Gdy już pierwsze zdanie jest za długie (albo zostałby strzęp), tnie na granicy słowa i dodaje wielokropek.
 */
export function metaDescription(text: string): string {
    const clean = text.replace(/\s+/g, " ").trim();
    if (clean.length <= META_LIMIT) return clean;
    let out = "";
    for (const sentence of clean.split(/(?<=[.!?])\s+(?=\p{Lu})/u)) {
        const next = out ? `${out} ${sentence}` : sentence;
        if (next.length > META_LIMIT) break;
        out = next;
    }
    if (out.length >= 70) return out;
    const cut = clean.slice(0, META_LIMIT - 1);
    return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.]+$/, "")}…`;
}

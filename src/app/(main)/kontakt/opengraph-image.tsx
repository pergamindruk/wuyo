import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";

export const alt = "Zadzwoń, napisz na WhatsAppie albo mailem | WUYO";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
    return ogCard({ eyebrow: "Kontakt", title: "Zadzwoń, napisz na WhatsAppie albo mailem", note: "Pn–pt 8–18 · kontakt@wuyo.pl" });
}

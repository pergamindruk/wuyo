import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";

export const alt = "Odzież, druk, logo i strony WWW. Ceny brutto | WUYO";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
    return ogCard({ eyebrow: "Cennik", title: "Odzież, druk, logo i strony WWW. Ceny brutto", price: "wszystkie ceny w jednym miejscu" });
}

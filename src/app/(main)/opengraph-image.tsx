import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";

export const alt = "Odzież z nadrukiem, druk, logo i strony WWW | WUYO";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
    return ogCard({ eyebrow: "WUYO · Rzeszów", title: "Odzież z nadrukiem, druk, logo i strony WWW", price: "koszulka od 99 zł" });
}

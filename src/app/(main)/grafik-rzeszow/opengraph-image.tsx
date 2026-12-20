import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";

export const alt = "Logo, strony i druk dla małych firm z Rzeszowa | WUYO";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
    return ogCard({ eyebrow: "Grafik Rzeszów", title: "Logo, strony i druk dla małych firm z Rzeszowa", price: "logo od 1 099 zł" });
}

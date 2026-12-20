import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";

export const alt = "Projekt banera, roll-upu i szyldu. Plik gotowy do druku | WUYO";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
    return ogCard({ eyebrow: "Banery Rzeszów", title: "Projekt banera, roll-upu i szyldu. Plik gotowy do druku", price: "projekt od 439 zł" });
}

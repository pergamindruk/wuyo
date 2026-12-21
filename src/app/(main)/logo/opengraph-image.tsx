import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";

export const alt = "Logo dla małej firmy: 3 koncepcje, pliki do druku i internetu | WUYO";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
    return ogCard({ eyebrow: "Projekt logo", title: "Logo dla małej firmy: 3 koncepcje, pliki do druku i internetu", price: "od 1 299 zł" });
}

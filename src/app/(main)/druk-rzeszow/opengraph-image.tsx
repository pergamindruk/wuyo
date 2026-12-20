import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";

export const alt = "Wizytówki i ulotki drukowane na miejscu, odbiór w Rzeszowie po umówieniu | WUYO";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
    return ogCard({ eyebrow: "Druk Rzeszów", title: "Wizytówki i ulotki drukowane na miejscu, odbiór w Rzeszowie po umówieniu", price: "od 129 zł" });
}

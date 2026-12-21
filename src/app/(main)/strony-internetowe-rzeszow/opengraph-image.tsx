import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";

export const alt = "Strona dla firmy z Rzeszowa, domena i serwer na rok w cenie | WUYO";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
    return ogCard({ eyebrow: "Strony internetowe Rzeszów", title: "Strona dla firmy z Rzeszowa, domena i serwer na rok w cenie", price: "od 2 699 zł" });
}

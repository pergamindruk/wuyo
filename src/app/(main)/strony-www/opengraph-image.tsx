import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";

export const alt = "Strona internetowa dla małej firmy | WUYO";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
    return ogCard({ eyebrow: "Strony WWW", title: "Strona internetowa dla małej firmy", price: "od 2 449 zł" });
}

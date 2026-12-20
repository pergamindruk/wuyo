import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";

export const alt = "Mateusz Machoś: projektuję, drukuję i robię nadruki sam | WUYO";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
    return ogCard({ eyebrow: "O mnie", title: "Mateusz Machoś: projektuję, drukuję i robię nadruki sam" });
}

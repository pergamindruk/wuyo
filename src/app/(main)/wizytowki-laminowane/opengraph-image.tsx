import { CARD } from "@/data/price-tokens";
import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";

export const alt = "Wizytówki laminowane Rzeszów | WUYO";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
    return ogCard({ eyebrow: "Druk", title: "Wizytówki laminowane z obu stron: mat, błysk, soft-touch", price: `od ${CARD.f50} zł` });
}

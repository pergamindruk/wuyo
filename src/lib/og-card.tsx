import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Obrazek do udostępniania 1200×630 (Facebook, WhatsApp, LinkedIn) w kolorach WUYO.
 * Jeden wzór dla wszystkich stron: nazwa usługi, cena startowa, znak WUYO.
 * Używany przez pliki opengraph-image.tsx w katalogach stron.
 */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

type Card = { eyebrow: string; title: string; price?: string; note?: string };

const dir = join(process.cwd(), "src/assets/og");

export async function ogCard({ eyebrow, title, price, note }: Card) {
    const [font, logo] = await Promise.all([
        readFile(join(dir, "play-bold.ttf")),
        readFile(join(dir, "wuyo-znak.png")),
    ]);
    const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    background: "#1c1b17",
                    backgroundImage: "radial-gradient(ellipse 70% 60% at 85% 0%, rgba(255,235,82,0.22), transparent 70%)",
                    padding: "64px 72px",
                    fontFamily: "Play",
                    color: "#ffffff",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ fontSize: 28, color: "#FFEB52", letterSpacing: 4, textTransform: "uppercase" }}>{eyebrow}</div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={logoSrc} width={220} height={108} alt="" />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                    <div style={{ fontSize: title.length > 40 ? 64 : 76, lineHeight: 1.05, maxWidth: 1000 }}>{title}</div>
                    {price && (
                        <div style={{ display: "flex" }}>
                            <div style={{ background: "#FFEB52", color: "#1c1b17", fontSize: 40, padding: "10px 28px", borderRadius: 999 }}>{price}</div>
                        </div>
                    )}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "rgba(255,255,255,0.75)" }}>
                    <div>{note ?? "Rzeszów i wysyłka w całej Polsce"}</div>
                    <div>wuyo.pl · 725 182 053</div>
                </div>
            </div>
        ),
        { ...OG_SIZE, fonts: [{ name: "Play", data: font, weight: 700, style: "normal" }] }
    );
}

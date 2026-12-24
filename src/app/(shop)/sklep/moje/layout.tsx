import type { Metadata } from "next";

// Adres jest sekretem: bez Google i bez podawania go stronom, do których klient stąd przejdzie.
export const metadata: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export default function PrivateLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return children;
}

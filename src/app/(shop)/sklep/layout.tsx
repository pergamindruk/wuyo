import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { ShopFooter } from "@/components/shop/ShopFooter";
import { ShopNav } from "@/components/shop/ShopNav";
import { SkipLink } from "@/components/SkipLink";
import { BusinessJsonLd } from "@/components/BusinessJsonLd";
import { SHOP_LAUNCHED, shopDemo } from "@/lib/shop/config";

// Do startu sklep jest niewidoczny dla Google, nawet gdy adres już działa.
export const metadata: Metadata = SHOP_LAUNCHED ? {} : { robots: { index: false, follow: false } };

// Nagłówek jest ten sam co na stronie głównej. Pod nim pasek z działami sklepu;
// --shop-top (globals.css) to miejsce na oba paski i wystające logo.
export default function ShopLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <div className="shop-ui flex min-h-screen flex-col bg-shop-bg text-shop-text print:bg-white">
            <BusinessJsonLd />
            <SkipLink label="Przejdź do treści" />
            <div className="print:hidden">
                <Navbar />
                <ShopNav />
            </div>
            <main id="main-content" className="flex-1 pt-[var(--shop-top)] print:pt-0">{children}</main>
            <ShopFooter />
            {shopDemo() && (
                <p className="pointer-events-none fixed left-3 bottom-24 lg:bottom-3 z-50 rounded-full bg-gold px-4 py-1.5 text-xs font-bold text-navy-dark print:hidden">
                    Tryb podglądu: nic nie zostanie wysłane
                </p>
            )}
        </div>
    );
}

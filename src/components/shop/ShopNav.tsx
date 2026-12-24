"use client";

// "use client": podświetla bieżący dział w menu (usePathname).

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SHOP_HOME, TEAM_PATH, categoryPath } from "@/lib/shop/config";

const LINKS = [
    { href: SHOP_HOME, label: "Wszystko" },
    { href: categoryPath("bluzy"), label: "Bluzy" },
    { href: categoryPath("koszulki"), label: "Koszulki" },
    { href: categoryPath("druk"), label: "Druk" },
    { href: categoryPath("vouchery"), label: "Vouchery" },
    { href: TEAM_PATH, label: "Dla ekipy" },
];

export function ShopNav() {
    const pathname = usePathname();
    return (
        <nav aria-label="Działy sklepu" className="absolute inset-x-0 top-20 z-40 border-b border-white/5 bg-navy/80 backdrop-blur-2xl md:fixed md:top-24">
            <div className="overflow-x-auto px-3 [mask-image:linear-gradient(to_right,black_88%,transparent)] [scrollbar-width:none] md:pl-60 md:[mask-image:none] lg:px-0 [&::-webkit-scrollbar]:hidden">
                <ul className="flex w-max items-center pr-8 md:pr-0 lg:mx-auto xl:gap-2">
                    {LINKS.map((l) => {
                        const active = pathname === l.href;
                        return (
                            <li key={l.href}>
                                <Link
                                    href={l.href}
                                    aria-current={active ? "page" : undefined}
                                    className={`group inline-flex min-h-[48px] items-center whitespace-nowrap px-3 text-sm font-medium transition-colors hover:text-white xl:px-4 ${active ? "text-white" : "text-white/70"}`}
                                >
                                    <span className="relative">
                                        {l.label}
                                        <span className={`absolute -bottom-1 left-0 h-0.5 bg-gold transition-all duration-300 ${active ? "w-full" : "w-0 group-hover:w-full"}`} />
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </nav>
    );
}

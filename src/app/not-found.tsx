import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

// Własny tytuł zamiast tytułu strony głównej (duplikat w audycie 20.12.2026).
export const metadata: Metadata = {
    title: "404: nie ma takiej strony",
    robots: { index: false, follow: true },
};

const USLUGI = [
    { href: "/odziez", label: "Odzież z nadrukiem", opis: "koszulki i bluzy DTF od 1 sztuki" },
    { href: "/druk", label: "Druk", opis: "wizytówki, ulotki, vouchery" },
    { href: "/logo", label: "Logo", opis: "3 koncepcje, pliki do druku i internetu" },
    { href: "/strony-www", label: "Strony WWW", opis: "strona dla małej firmy" },
    { href: "/cennik", label: "Cennik", opis: "wszystkie ceny w jednym miejscu" },
    { href: "/blog", label: "Blog", opis: "poradniki o druku, odzieży i stronach" },
];

export default function NotFound() {
    return (
        <div className="flex flex-col min-h-screen">
            <Navbar />
            <main id="main-content" className="flex-1 bg-navy-dark px-6 pt-36 pb-24">
                <div className="max-w-3xl mx-auto text-center">
                    <p className="text-6xl md:text-7xl font-black text-gold mb-4">404</p>
                    <h1 className="text-2xl md:text-3xl font-bold text-white mb-3">Nie ma takiej strony.</h1>
                    <p className="text-white/70 mb-10 leading-relaxed">
                        Adres mógł się zmienić albo w linku jest literówka. Wybierz, czego szukasz:
                    </p>
                    <ul className="grid gap-3 sm:grid-cols-2 text-left mb-10">
                        {USLUGI.map((u) => (
                            <li key={u.href}>
                                <Link
                                    href={u.href}
                                    className="block min-h-[44px] rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 hover:border-gold/50 transition-colors"
                                >
                                    <span className="block font-bold text-white underline decoration-gold/40 underline-offset-4">{u.label}</span>
                                    <span className="block text-sm text-white/65 mt-1">{u.opis}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link href="/" className="btn-gold px-8 py-3.5 rounded-full font-bold text-sm flex items-center justify-center gap-2">
                            <Home size={16} aria-hidden="true" />
                            Strona główna
                        </Link>
                        <Link href="/kontakt" className="px-8 py-3.5 rounded-full font-bold text-sm border border-white/15 text-white/80 hover:text-white hover:border-white/30 transition-colors flex items-center justify-center">
                            Napisz albo zadzwoń
                        </Link>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}

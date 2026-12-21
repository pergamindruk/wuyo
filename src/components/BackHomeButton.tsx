import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/**
 * Przycisk „Wróć na stronę główną” na górze podstron. Jeden wygląd na całej stronie:
 * pigułka z żółtą obwódką, 44 px wysokości pod palec.
 * Odstęp od góry daje strona (klasa top-safe w globals.css), żeby duże logo w nagłówku
 * na komputerze (ok. 185 px wysokości) go nie zasłaniało.
 */
export function BackHomeButton({ label = "Wróć na stronę główną", href = "/", className = "" }: { label?: string; href?: string; className?: string }) {
    return (
        <Link
            href={href}
            className={`group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/40 bg-gold/5 px-5 text-sm font-bold text-white/85 shadow-[0_0_18px_rgba(255,235,82,0.08)] transition-colors hover:border-gold hover:bg-gold/10 hover:text-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold ${className}`}
        >
            <ArrowLeft size={16} aria-hidden="true" className="transition-transform group-hover:-translate-x-0.5" />
            {label}
        </Link>
    );
}

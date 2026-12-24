import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { ConsentSettingsLink } from "@/components/ConsentSettingsLink";
import { SHOP_CATEGORIES } from "@/data/shop/products";
import { COMPANY } from "@/lib/company";
import { DELIVERY_INFO_PATH, RETURNS_PATH, SHOP_HOME, TEAM_PATH, TERMS_PATH, WITHDRAWAL_PATH, categoryPath } from "@/lib/shop/config";
import { whatsappLink } from "@/lib/whatsapp";

const HELP: [string, string][] = [
    [DELIVERY_INFO_PATH, "Dostawa i płatność"],
    [RETURNS_PATH, "Zwroty i reklamacje"],
    [WITHDRAWAL_PATH, "Odstąp od umowy"],
    [TERMS_PATH, "Regulamin sklepu"],
    ["/polityka-prywatnosci", "Polityka prywatności"],
];

const STUDIO: [string, string][] = [
    ["/", "Strona główna WUYO"],
    ["/realizacje", "Realizacje"],
    ["/cennik", "Cennik"],
    ["/kontakt", "Kontakt"],
];

const linkClass = "inline-flex min-h-[40px] items-center gap-2 text-shop-text transition-colors hover:text-white";

function Column({ title, links }: { title: string; links: [string, string][] }) {
    return (
        <nav aria-label={title}>
            <p className="mb-2 text-sm font-bold text-white">{title}</p>
            <ul className="text-sm">
                {links.map(([href, label]) => (
                    <li key={href}>
                        <Link href={href} className={linkClass}>{label}</Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export function ShopFooter() {
    const shop: [string, string][] = [[SHOP_HOME, "Wszystkie produkty"], ...SHOP_CATEGORIES.map((c): [string, string] => [categoryPath(c.id), c.label]), [TEAM_PATH, "Dla ekipy i firm"]];
    return (
        <footer className="mt-16 border-t border-shop-line bg-shop-card print:hidden">
            <div className="mx-auto grid max-w-[1180px] gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
                <Column title="Sklep" links={shop} />
                <Column title="Pomoc" links={HELP} />
                <Column title="Studio" links={STUDIO} />
                <div>
                    <p className="mb-2 text-sm font-bold text-white">Masz pytanie?</p>
                    <ul className="text-sm">
                        <li><a href={whatsappLink("order")} target="_blank" rel="noopener noreferrer" className={linkClass}><MessageCircle size={17} className="text-gold" aria-hidden="true" /> WhatsApp</a></li>
                        <li><a href="tel:+48725182053" className={linkClass}><Phone size={17} className="text-gold" aria-hidden="true" /> {COMPANY.phone}</a></li>
                        <li><a href={`mailto:${COMPANY.email}`} className={linkClass}><Mail size={17} className="text-gold" aria-hidden="true" /> {COMPANY.email}</a></li>
                    </ul>
                </div>
            </div>
            <div className="border-t border-shop-line">
                <div className="mx-auto flex max-w-[1180px] flex-col gap-2 px-4 py-5 text-xs leading-relaxed text-shop-mute sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <p>Sprzedaje {COMPANY.name}, NIP {COMPANY.nip}, REGON {COMPANY.regon}. Ceny ostateczne, sprzedawca zwolniony z VAT. Płatności obsługuje Paynow.</p>
                    <ConsentSettingsLink className="cursor-pointer py-2 text-left hover:text-white" label="Ustawienia ciasteczek" />
                </div>
            </div>
        </footer>
    );
}

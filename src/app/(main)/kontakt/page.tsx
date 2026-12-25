import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Mail, MessageCircle, Phone, Clock, MapPin } from "lucide-react";
import { seoMeta } from "@/lib/seo-overrides";
import { DeliveryPayment } from "@/components/DeliveryPayment";
import { ContactBrief } from "@/components/ContactBrief";
import { BUSINESS_REF } from "@/lib/business-schema";
import { COMPANY } from "@/lib/company";

// Osobna strona kontaktu (wcześniej /kontakt dawał 404, kontakt był tylko kotwicą #kontakt).
// Adresu nie podajemy: firma nie ma lokalu dla klientów (spotkania i odbiór po umówieniu).
const metadata: Metadata = {
    title: "Kontakt: telefon, WhatsApp i mail, Rzeszów",
    description: "Zadzwoń albo napisz na WhatsApp: 725 182 053. Mail: kontakt@wuyo.pl. Wycena zwykle w ciągu 24 godzin w dni robocze, pon.–pt. 8:00–18:00.",
    alternates: { canonical: "https://wuyo.pl/kontakt" },
    openGraph: {
        type: "website",
        locale: "pl_PL",
        siteName: "WUYO",
        url: "https://wuyo.pl/kontakt",
        title: "Kontakt: telefon, WhatsApp i mail, Rzeszów | WUYO",
        description: "Zadzwoń albo napisz na WhatsApp: 725 182 053. Mail: kontakt@wuyo.pl. Wycena zwykle w ciągu 24 godzin w dni robocze, pon.–pt. 8:00–18:00.",
    },
};

export async function generateMetadata(): Promise<Metadata> {
    return seoMeta("/kontakt", metadata);
}

const schema = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "ContactPage",
            "@id": "https://wuyo.pl/kontakt#webpage",
            url: "https://wuyo.pl/kontakt",
            name: "Kontakt z WUYO",
            inLanguage: "pl-PL",
            about: BUSINESS_REF,
        },
        {
            "@type": "BreadcrumbList",
            itemListElement: [
                { "@type": "ListItem", position: 1, name: "Strona główna", item: "https://wuyo.pl" },
                { "@type": "ListItem", position: 2, name: "Kontakt", item: "https://wuyo.pl/kontakt" },
            ],
        },
    ],
};

const KANALY = [
    { href: "tel:+48725182053", icon: Phone, label: "Zadzwoń", value: "725 182 053", opis: "Najszybciej, gdy trzeba dopytać o plik albo termin." },
    { href: "https://wa.me/48725182053?text=Dzie%C5%84%20dobry%2C%20pisz%C4%99%20ze%20strony%20wuyo.pl", icon: MessageCircle, label: "WhatsApp", value: "725 182 053", opis: "Możesz od razu wysłać zdjęcie albo plik." },
    { href: "mailto:kontakt@wuyo.pl", icon: Mail, label: "Mail", value: "kontakt@wuyo.pl", opis: "Dobre do większych plików i dłuższych opisów." },
];

const CO_NAPISAC = [
    "Co zamawiasz: koszulki, wizytówki, logo, stronę albo coś innego.",
    "Ile sztuk albo jaki zakres: nakład, rozmiary, liczba podstron.",
    "Na kiedy potrzebujesz gotowej rzeczy.",
    "Czy masz plik, logo albo zdjęcie wzoru. Dołączysz je w formularzu niżej albo wyślesz na WhatsApp.",
];

const USLUGI = [
    { href: "/odziez", label: "Odzież z nadrukiem" },
    { href: "/druk", label: "Druk wizytówek i ulotek" },
    { href: "/logo", label: "Projekt logo" },
    { href: "/strony-www", label: "Strony WWW" },
    { href: "/cennik", label: "Cennik" },
];

export default function KontaktPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
            <section className="px-6 md:px-12 pt-32 md:pt-56 pb-12">
                <div className="max-w-5xl mx-auto">
                    <nav aria-label="Okruszki" className="text-sm text-white/60 mb-6">
                        <Link href="/" className="underline underline-offset-4 hover:text-white">Strona główna</Link>
                        <span aria-hidden="true"> / </span>
                        <span className="text-white/80">Kontakt</span>
                    </nav>
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Kontakt</h1>
                    <p className="text-white/75 text-lg max-w-2xl mb-10">
                        Rozmawiasz bezpośrednio ze mną, Mateuszem. Napisz, czego potrzebujesz i na kiedy. Wycenę dostajesz zwykle w ciągu 24 godzin w dni robocze.
                    </p>

                    <ul className="grid gap-4 md:grid-cols-3 mb-10">
                        {KANALY.map((k) => (
                            <li key={k.label}>
                                <a
                                    href={k.href}
                                    {...(k.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                                    className="flex h-full flex-col gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-6 hover:border-gold/50 transition-colors"
                                >
                                    <span className="flex items-center gap-2 text-gold font-bold">
                                        <k.icon size={18} aria-hidden="true" />
                                        {k.label}
                                    </span>
                                    <span className="text-white text-lg font-semibold">{k.value}</span>
                                    <span className="text-white/65 text-sm">{k.opis}</span>
                                </a>
                            </li>
                        ))}
                    </ul>

                    <div className="rounded-2xl border border-gold/25 bg-gold/[0.04] p-6 mb-4">
                        <h2 className="font-bold text-white text-lg mb-3">Co napisać, żeby wycena poszła szybko</h2>
                        <ul className="list-disc pl-5 space-y-1.5 text-white/75 marker:text-gold">
                            {CO_NAPISAC.map((c) => (
                                <li key={c}>{c}</li>
                            ))}
                        </ul>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 mb-10">
                        <div className="rounded-2xl border border-white/10 p-6">
                            <p className="flex items-center gap-2 font-bold text-white mb-2"><Clock size={18} className="text-gold" aria-hidden="true" /> Godziny</p>
                            <p className="text-white/75">Poniedziałek–piątek, 8:00–18:00. Wiadomości z weekendu odpisuję w poniedziałek.</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 p-6">
                            <p className="flex items-center gap-2 font-bold text-white mb-2"><MapPin size={18} className="text-gold" aria-hidden="true" /> Gdzie działam</p>
                            <p className="text-white/75">
                                Pracownia jest za Rzeszowem, nie ma lokalu z ladą. Gotowe zamówienia przywożę do Rzeszowa, odbiór po umówieniu w wiadomości. Obsługuję Rzeszów, Boguchwałę, Łańcut i okolice, a na terenie całej Polski wysyłam kurierem.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 p-6 mb-4">
                        <p className="font-bold text-white mb-3">W czym pomogę</p>
                        <ul className="flex flex-wrap gap-3">
                            {USLUGI.map((u) => (
                                <li key={u.href}>
                                    <Link href={u.href} className="inline-flex min-h-[44px] items-center rounded-full border border-white/15 px-4 text-sm text-white/85 underline-offset-4 hover:underline hover:border-gold/50">
                                        {u.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <p className="text-sm text-white/60">
                        {COMPANY.name}, NIP {COMPANY.nip}, REGON {COMPANY.regon}
                    </p>
                </div>
            </section>
            <DeliveryPayment className="px-6 md:px-12 pb-12" />
            <Suspense fallback={null}>
                <ContactBrief order />
            </Suspense>
        </>
    );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { DeliveryPayment } from "@/components/DeliveryPayment";
import { PageFaq, type FaqEntry } from "@/components/PageFaq";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { TurnaroundNote } from "@/components/TurnaroundNote";
import { Spotlight } from "@/components/ui/spotlight";
import { CARD_DESIGN_FEE, FINISHING_AVAILABLE, PRINT_EXTRAS, PRINT_PRODUCTS, SOFT_TOUCH, priceFor } from "@/data/print-products";
import { breadcrumbSchema } from "@/lib/breadcrumbs";
import { AREA_SERVED, BUSINESS_REF } from "@/lib/business-schema";
import { faqPageSchema } from "@/lib/faq-schema";
import { seoMeta } from "@/lib/seo-overrides";
import { whatsappLink } from "@/lib/whatsapp";

const PATH = "/wizytowki-laminowane";
const TITLE = "Wizytówki laminowane: mat, błysk, soft-touch od 99 zł";
const DESCRIPTION = "Wizytówki laminowane z obu stron: 50 szt. 99 zł, 100 szt. 139 zł, 100 szt. z projektem 299 zł. Odbiór w Rzeszowie po umówieniu albo wysyłka.";

// Tylko po polsku: angielska oferta wizytówek jest na /en/printing.
const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: `https://wuyo.pl${PATH}` },
    openGraph: { type: "website", locale: "pl_PL", siteName: "WUYO", url: `https://wuyo.pl${PATH}`, title: `${TITLE} | WUYO`, description: DESCRIPTION },
    twitter: { card: "summary_large_image", title: `${TITLE} | WUYO`, description: DESCRIPTION },
};

export async function generateMetadata(): Promise<Metadata> {
    return seoMeta(PATH, metadata);
}

// Wszystkie kwoty z konfiguratora (print-products.ts), więc strona nie rozjedzie się z koszykiem.
const CARDS = PRINT_PRODUCTS.find((p) => p.id === "wizytowki")!;
const ROWS = CARDS.variants.filter((v) => v.priceNum > 0).map((v) => ({
    qty: v.qty,
    standard: priceFor(CARDS, v, false, "mat"),
    standardDesign: priceFor(CARDS, v, true, "mat"),
    soft: priceFor(CARDS, v, false, SOFT_TOUCH),
    softDesign: priceFor(CARDS, v, true, SOFT_TOUCH),
}));
const PACK = ROWS[1];

const zl = (n: number) => `${n} zł`;

const LAMINATES = [
    { name: "Mat", text: "Nie odbija światła i dobrze się czyta. Pasuje do spokojnych projektów i małych liter.", price: "w cenie" },
    { name: "Błysk", text: "Kolory są mocniejsze i bardziej nasycone. Dobry do zdjęć i jaskrawych barw.", price: "w cenie" },
    { name: "Soft-touch", text: "Matowa folia, miękka w dotyku, trochę jak zamsz. Klient czuje różnicę, zanim przeczyta nazwę.", price: `od ${zl(ROWS[0].soft)} za 50 sztuk` },
];

const faqs: FaqEntry[] = [
    {
        q: "Ile kosztują wizytówki laminowane?",
        a: `Z gotowego pliku 50 sztuk kosztuje ${zl(ROWS[0].standard)}, 100 sztuk ${zl(ROWS[1].standard)}, a 200 sztuk ${zl(ROWS[2].standard)}. Laminat mat albo błysk z obu stron jest w cenie. To pełne kwoty do zapłaty, dolicz tylko wysyłkę, jeśli nie odbierasz w Rzeszowie.`,
    },
    {
        q: "Co jest w pakiecie za 299 zł?",
        a: "Projekt wizytówki od zera z dwiema rundami poprawek i 100 sztuk z drukiem dwustronnym, z laminatem mat albo błysk. Projekt zostaje u Ciebie, więc kolejny dodruk płacisz jak za sam druk.",
    },
    {
        q: "Mat, błysk czy soft-touch?",
        a: "Mat jest najbezpieczniejszy, bo dobrze się czyta i nie widać na nim palców. Błysk wybierz, gdy masz zdjęcie albo mocne kolory. Soft-touch jest droższy, ale czuć go w dłoni. Nie wiesz? Napisz, co masz na projekcie, a doradzę.",
    },
    {
        q: "Czy zrobisz wizytówki bez laminatu?",
        a: "Nie. Bez laminatu brzegi szybko się strzępią, a druk ściera się w portfelu. Dlatego laminuję każdą wizytówkę z obu stron.",
    },
    {
        q: "Jaki plik przygotować?",
        a: "PDF w wymiarze 85×55 mm ze spadami po 3 mm z każdej strony. Sprawdzam go przed drukiem i mówię, jeśli coś trzeba poprawić.",
        link: { href: "/blog/jak-przygotowac-plik-do-druku", label: "Jak przygotować plik do druku" },
    },
    {
        q: "Gdzie odbiorę wizytówki?",
        a: "W Rzeszowie, w miejscu i o godzinie, które umówimy w wiadomości. Odbiór nic nie kosztuje. Wysyłam też Paczkomatem i kurierem w całej Polsce.",
    },
];

const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Wizytówki laminowane",
    "description": "Druk wizytówek 85×55 mm z laminatem z obu stron: mat, błysk albo soft-touch. Z pliku klienta albo z projektem.",
    "provider": BUSINESS_REF,
    "areaServed": [...AREA_SERVED, { "@type": "Country", "name": "Polska" }],
    "offers": [
        ...ROWS.map((r) => ({ "@type": "Offer", "name": `Wizytówki ${r.qty}, mat albo błysk, z gotowego pliku`, "price": String(r.standard), "priceCurrency": "PLN" })),
        { "@type": "Offer", "name": `Wizytówki ${PACK.qty} z projektem`, "price": String(PACK.standardDesign), "priceCurrency": "PLN" },
    ],
};

const th = "px-3 py-3 text-right font-bold sm:px-5";
const td = "whitespace-nowrap px-3 py-3 text-right font-bold sm:px-5";

export default function LaminatedCardsPage() {
    return (
        <div className="w-full flex-1">
            {[breadcrumbSchema([["Druk", "/druk"], ["Wizytówki laminowane", PATH]]), schema, faqPageSchema(faqs)].map((s, i) => (
                <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(s) }} />
            ))}

            <section className="relative overflow-hidden px-6 pb-16 pt-36 text-center md:px-12 md:pt-48">
                <Spotlight className="-top-40 left-0 md:left-60 md:-top-20" fill="#FFEB52" />
                <div className="relative z-10 mx-auto max-w-3xl">
                    <p className="eyebrow mb-4">Odbiór w Rzeszowie albo wysyłka</p>
                    <h1 className="mb-6 text-4xl font-bold leading-tight text-white md:text-6xl">Wizytówki laminowane <span className="text-gold">z obu stron</span></h1>
                    <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-white/75">
                        {PACK.qty} z Twojego pliku kosztuje {zl(PACK.standard)}, a z projektem od zera {zl(PACK.standardDesign)}. Druk dwustronny i laminat mat albo błysk są w cenie. Zaczynam od 50 sztuk.
                    </p>
                    <div className="flex flex-col justify-center gap-4 sm:flex-row">
                        <Link href="/druk#pakiety" className="btn-gold inline-flex items-center justify-center gap-2 px-10 py-4 text-lg font-bold text-navy">
                            Zamów wizytówki <ArrowRight size={20} aria-hidden="true" />
                        </Link>
                        <a href={whatsappLink("order")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border border-gold/40 px-10 py-4 font-bold text-white transition-colors hover:border-gold hover:text-gold">
                            <MessageCircle size={20} aria-hidden="true" /> Zapytaj na WhatsApp
                        </a>
                    </div>
                </div>
            </section>

            <section id="cennik" className="scroll-mt-28 px-6 pb-16 md:px-12">
                <div className="mx-auto max-w-5xl">
                    <h2 className="mb-6 text-2xl font-bold text-white md:text-3xl">Cennik wizytówek</h2>
                    {([
                        ["Laminat mat albo błysk", ROWS.map((r) => [r.qty, r.standard, r.standardDesign] as const)],
                        ["Laminat soft-touch", ROWS.map((r) => [r.qty, r.soft, r.softDesign] as const)],
                    ] as const).map(([title, rows]) => (
                        <div key={title} className="mb-6 overflow-hidden rounded-2xl border border-white/10 bg-navy-dark/80">
                            <table className="w-full text-sm">
                                <caption className="px-3 py-4 text-left text-base font-bold text-white sm:px-5">{title}</caption>
                                <thead>
                                    <tr className="border-y border-white/5 text-xs text-white/60">
                                        <th scope="col" className="px-3 py-3 text-left font-bold sm:px-5">Nakład</th>
                                        <th scope="col" className={th}>Z Twojego pliku</th>
                                        <th scope="col" className={th}>Z projektem</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {rows.map(([qty, file, design]) => (
                                        <tr key={qty}>
                                            <th scope="row" className="px-3 py-3 text-left font-bold text-white sm:px-5">{qty}</th>
                                            <td className={`${td} text-white/85`}>{zl(file)}</td>
                                            <td className={`${td} text-gold`}>{zl(design)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ))}
                    {FINISHING_AVAILABLE && (
                        <dl className="mb-6 divide-y divide-white/10 rounded-2xl border border-white/10 p-6">
                            {PRINT_EXTRAS.map((e) => (
                                <div key={e.id} className="flex flex-wrap justify-between gap-x-4 py-3 first:pt-0 last:pb-0">
                                    <dt className="text-white/85">{e.label}</dt>
                                    <dd className="font-bold text-gold">{e.priceLabel}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                    <p className="text-sm text-white/65">
                        Ceny brutto, do zapłaty. Projekt kosztuje {zl(CARD_DESIGN_FEE)}, w pakiecie {PACK.qty} {zl(PACK.standardDesign - PACK.standard)}. W cenie projektu są dwie rundy poprawek. Od 500 sztuk wyceniam osobno i mówię wprost, jeśli taniej wyjdzie w dużej drukarni.
                    </p>
                </div>
            </section>

            <section className="px-6 pb-16 md:px-12">
                <div className="mx-auto max-w-5xl">
                    <h2 className="mb-6 text-2xl font-bold text-white md:text-3xl">Jaki laminat wybrać</h2>
                    <ul className="grid gap-4 md:grid-cols-3">
                        {LAMINATES.map((l) => (
                            <li key={l.name} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                                <h3 className="mb-2 text-lg font-bold text-white">{l.name}</h3>
                                <p className="mb-3 text-sm leading-relaxed text-white/70">{l.text}</p>
                                <p className="text-sm font-bold text-gold">{l.price}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <DeliveryPayment className="px-6 pb-16 md:px-12" />
            <TurnaroundNote ids={["wizytowki"]} className="mx-auto max-w-5xl px-6 pb-16 md:px-12" />
            <TestimonialsSection />
            <PageFaq items={faqs} title="Pytania o wizytówki" />

            <section className="px-6 py-16 text-center md:px-12">
                <h2 className="mb-3 text-2xl font-bold text-white md:text-3xl">Masz plik? Wyślij go i zamów</h2>
                <p className="mx-auto mb-8 max-w-xl text-white/70">Wybierasz nakład i laminat, dodajesz plik i widzisz kwotę z dostawą. Płacisz przelewem, gdy potwierdzę zamówienie.</p>
                <div className="flex flex-col justify-center gap-4 sm:flex-row">
                    <Link href="/druk#pakiety" className="btn-gold inline-flex items-center justify-center px-10 py-4 font-bold text-navy">Zamów wizytówki</Link>
                    <Link href="/kontakt#kontakt" className="inline-flex items-center justify-center rounded-full border border-gold/40 px-10 py-4 font-bold text-white transition-colors hover:border-gold hover:text-gold">Napisz do mnie</Link>
                </div>
            </section>
        </div>
    );
}

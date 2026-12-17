// „Z warsztatu”: kilka prawdziwych realizacji z /realizacje na stronie głównej.
// Najpierw odzież i druk, potem identyfikacja i strona. Opisy tylko z tego, co wiemy
// o zleceniu (bez dopisywania nakładów i terminów, których nie mamy w danych).

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";

type Pick = { title: string; category: string; image: string; alt: string; text: string; position?: string };

const PICKS: Pick[] = [
    {
        title: "Koszulki firmowe Czysta Gablota",
        category: "Odzież",
        image: "/realizacje/cg-tshirt.webp",
        alt: "Koszulka firmowa Czysta Gablota z logo na piersi",
        text: "Projekt koszulki firmowej dla firmy detailingowej. Logo na piersi, w kolorach marki.",
    },
    {
        title: "Bluza z kapturem Czysta Gablota",
        category: "Odzież",
        image: "/realizacje/bluza-czystagablota.webp",
        alt: "Bluza z kapturem z logo Czysta Gablota",
        text: "Bluza z logo tej samej firmy, do kompletu z koszulkami. Ekipa wygląda jak jedna firma.",
    },
    {
        title: "Wizytówka Memorial",
        category: "Druk",
        image: "/realizacje/memorial-wizytowka-mockup.webp",
        alt: "Dwustronna wizytówka zakładu kamieniarskiego Memorial",
        text: "Projekt i druk dwustronnej wizytówki dla zakładu kamieniarskiego.",
    },
    {
        title: "Wizytówka Czysta Gablota",
        category: "Druk",
        image: "/realizacje/CzystaGablota-Wizytowka-mockup.webp",
        alt: "Wizytówka firmy detailingowej Czysta Gablota",
        text: "Wizytówka w ramach spójnej identyfikacji firmy detailingowej. Ta sama marka co na odzieży i stronie.",
        position: "top",
    },
    {
        title: "Kribus Studio: identyfikacja",
        category: "Grafika",
        image: "/realizacje/kribus-logo-mockup.webp",
        alt: "Logo Kribus Studio na makiecie",
        text: "Logo, księga znaku, wizytówka i ulotka A5 dla studia stron internetowych. Komplet plików gotowych do druku.",
    },
    {
        title: "Czysta Gablota: strona WWW",
        category: "WWW",
        image: "/realizacje/gablota-www.webp",
        alt: "Strona internetowa firmy Czysta Gablota na ekranie",
        text: "Strona firmy detailingowej, która zbiera zapytania od klientów. Działa pod adresem czystagablota.pl.",
    },
];

export function WorkshopPicks() {
    return (
        <section id="realizacje" className="relative py-24 md:py-28 px-6 md:px-12 scroll-mt-24">
            <div className="section-glow" />
            <div className="max-w-6xl mx-auto relative z-10">
                <AnimatedSection className="mb-12 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
                    <div>
                        <p className="eyebrow mb-4">04 · Z warsztatu</p>
                        <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight">Wybrane realizacje</h2>
                        <p className="text-white/60 mt-4 max-w-xl">Prawdziwe zlecenia, nie zdjęcia z banku. Odzież, druk, logo i strona dla tych samych firm.</p>
                    </div>
                    <Link href="/realizacje" className="group inline-flex items-center gap-2 text-gold font-bold shrink-0">
                        Zobacz wszystkie realizacje
                        <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                    </Link>
                </AnimatedSection>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {PICKS.map((p, i) => (
                        <AnimatedSection key={p.image} delay={0.05 * i}>
                            <Link href="/realizacje" className="glass-card group block overflow-hidden h-full">
                                <div className="relative aspect-[4/3] overflow-hidden">
                                    <Image
                                        src={p.image}
                                        alt={p.alt}
                                        fill
                                        sizes="(min-width: 1024px) 370px, (min-width: 640px) 50vw, 100vw"
                                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                                        style={p.position ? { objectPosition: p.position } : undefined}
                                    />
                                    <span className="absolute top-3 left-3 rounded-full bg-navy-dark/85 backdrop-blur-sm border border-gold/30 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold">
                                        {p.category}
                                    </span>
                                </div>
                                <div className="p-5">
                                    <h3 className="font-bold text-white mb-2 group-hover:text-gold transition-colors">{p.title}</h3>
                                    <p className="text-white/55 text-sm leading-relaxed">{p.text}</p>
                                </div>
                            </Link>
                        </AnimatedSection>
                    ))}
                </div>
            </div>
        </section>
    );
}

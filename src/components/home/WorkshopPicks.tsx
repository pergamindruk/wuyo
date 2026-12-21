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
        title: "Bluza z kapturem Czysta Gablota",
        category: "Odzież",
        image: "/realizacje/bluza-czystagablota.webp",
        alt: "Bluza z kapturem z logo Czysta Gablota",
        text: "Bluza z logo tej samej firmy, do kompletu z koszulkami. Ekipa wygląda jak jedna firma.",
    },
    {
        title: "Koszulki firmowe Czysta Gablota",
        category: "Odzież",
        image: "/realizacje/cg-tshirt.webp",
        alt: "Koszulka firmowa Czysta Gablota z logo na piersi",
        text: "Projekt koszulki firmowej dla firmy detailingowej. Logo na piersi, w kolorach marki.",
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
                        <p className="eyebrow mb-4">Z warsztatu</p>
                        <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight">Wybrane realizacje</h2>
                        <p className="text-white/60 mt-4 max-w-xl">Prawdziwe zlecenia, nie zdjęcia z banku. Odzież, druk, logo i strona dla tych samych firm.</p>
                    </div>
                    <Link href="/realizacje" className="group inline-flex items-center gap-2 text-gold font-bold shrink-0">
                        Zobacz wszystkie realizacje
                        <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                    </Link>
                </AnimatedSection>

                {/* Arkusze jak na /realizacje (znaczniki cięcia, metka), ale w układzie wystawy:
                    duży arkusz i dwa obok, pod spodem trzy równe. Bez numerów. */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10">
                    {PICKS.map((p, i) => {
                        const duzy = i === 0;
                        const bok = i === 1 || i === 2;
                        const span = duzy ? "lg:col-span-7 lg:row-span-2" : bok ? "lg:col-span-5" : "lg:col-span-4";
                        const proporcja = duzy ? "aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[520px]" : "aspect-[4/3]";
                        const sizes = duzy ? "(min-width: 1024px) 680px, (min-width: 640px) 50vw, 100vw" : bok ? "(min-width: 1024px) 480px, (min-width: 640px) 50vw, 100vw" : "(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw";
                        return (
                            <AnimatedSection key={p.image} delay={0.06 * i} className={`${span} ${duzy ? "sm:col-span-2" : ""}`}>
                                <div className="arkusz odslon-gotowe h-full">
                                    <Link href="/realizacje" className="arkusz-przycisk group flex h-full flex-col rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
                                        <div className={`arkusz-ramka relative ${duzy ? "flex-1 flex flex-col" : ""}`}>
                                            <span className="arkusz-znacznik" data-rog="lg" aria-hidden />
                                            <span className="arkusz-znacznik" data-rog="pg" aria-hidden />
                                            <span className="arkusz-znacznik" data-rog="ld" aria-hidden />
                                            <span className="arkusz-znacznik" data-rog="pd" aria-hidden />
                                            <div className={`relative overflow-hidden rounded-sm bg-white/[0.03] ${proporcja} ${duzy ? "flex-1" : ""}`}>
                                                <Image
                                                    src={p.image}
                                                    alt={p.alt}
                                                    fill
                                                    quality={90}
                                                    sizes={sizes}
                                                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                                                    style={p.position ? { objectPosition: p.position } : undefined}
                                                />
                                            </div>
                                        </div>
                                        <div className="mt-3 px-1">
                                            <p className="text-gold text-[11px] uppercase tracking-[0.2em] font-bold">{p.category}</p>
                                            <h3 className={`mt-1 font-bold text-white leading-tight group-hover:text-gold transition-colors ${duzy ? "text-2xl md:text-3xl" : "text-lg"}`}>{p.title}</h3>
                                            {duzy && <p className="mt-2 text-white/60 text-sm leading-relaxed max-w-lg">{p.text}</p>}
                                        </div>
                                    </Link>
                                </div>
                            </AnimatedSection>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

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
        title: "Koszulka Czysta Gablota",
        category: "Odzież",
        image: "/realizacje/cg-tshirt.webp",
        alt: "Zielona koszulka z logo Czysta Gablota na piersi i metka z rozmiarami",
        text: "Projekt koszulki firmowej i metki dla studia detailingu.",
    },
    {
        title: "Billboard Dobrze Rozegrane",
        category: "Reklama",
        image: "/realizacje/dobrze-rozegrane-billboard.webp",
        alt: "Billboard firmy Dobrze Rozegrane z grami XXL na wesela",
        text: "Billboard dla wynajmu gier XXL na wesela, w dwóch koncepcjach do wyboru.",
    },
    {
        title: "Gama Ubezpieczeń",
        category: "Druk",
        image: "/realizacje/gama-ubezpieczen.webp",
        alt: "Wizytówki biura ubezpieczeń Gama Ubezpieczeń",
        text: "Materiały firmowe dla biura ubezpieczeń: ulotka, strona informacyjna i wizytówka.",
    },
    {
        title: "Kribus Studio: identyfikacja",
        category: "Grafika",
        image: "/realizacje/kribus-logo-mockup.webp",
        alt: "Logo Kribus Studio na makiecie",
        text: "Logo, księga znaku, wizytówka i ulotka A5 dla studia stron internetowych.",
    },
    {
        title: "Wizytówka Memorial",
        category: "Druk",
        image: "/realizacje/memorial-wizytowki-hq.webp",
        alt: "Dwustronne wizytówki zakładu kamieniarskiego Memorial",
        text: "Projekt i druk dwustronnej wizytówki dla zakładu kamieniarskiego.",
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
                    duży arkusz z wysokim obok, pod spodem trzy równe. Bez numerów. */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10">
                    {PICKS.map((p, i) => {
                        const duzy = i === 0;
                        const bok = i === 1;
                        const span = duzy ? "lg:col-span-8" : "lg:col-span-4";
                        const proporcja = duzy || bok ? "aspect-[4/3] lg:aspect-auto lg:h-[480px]" : "aspect-[4/3]";
                        // Wysoki arkusz obok przycina poziome zdjęcie po bokach (object-cover), więc obraz
                        // jest szerszy niż karta: 480 px wysokości × 4/3 = 640 px.
                        const sizes = duzy ? "(min-width: 1024px) 780px, 100vw" : bok ? "(min-width: 1024px) 640px, (min-width: 640px) 50vw, 100vw" : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw";
                        return (
                            <AnimatedSection key={p.image} delay={0.06 * i} className={`${span} ${duzy ? "sm:col-span-2" : ""}`}>
                                <div className="arkusz odslon-gotowe h-full">
                                    <Link href="/realizacje" className="arkusz-przycisk group flex h-full flex-col rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
                                        <div className="arkusz-ramka relative">
                                            <span className="arkusz-znacznik" data-rog="lg" aria-hidden />
                                            <span className="arkusz-znacznik" data-rog="pg" aria-hidden />
                                            <span className="arkusz-znacznik" data-rog="ld" aria-hidden />
                                            <span className="arkusz-znacznik" data-rog="pd" aria-hidden />
                                            <div className={`relative overflow-hidden rounded-sm bg-white/[0.03] ${proporcja}`}>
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

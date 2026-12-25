"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useMountTransition } from "@/lib/useMountTransition";
import { Odslona } from "@/components/Odslona";
import { X, ExternalLink, Maximize2, ChevronLeft, ChevronRight, ArrowUpRight } from "lucide-react";
import { TABS, projects as projectsPl, categoryLabel, localizeProject, projectService, tabLabel, type Project } from "@/lib/projects";
import type { Locale } from "@/lib/i18n";

const T = {
    pl: { eyebrow: "Dowody, nie obietnice", h2a: "Projekty, które", h2b: "już zarabiają", projektow: "projektów", wiecej: "Pokaż więcej projektów",
          powieksz: "Powiększ zdjęcie", pelna: "Pełna rozdzielczość", online: "Zobacz stronę online", podglad: "Podgląd", podgladZdjecia: "Podgląd zdjęcia",
          zamknij: "Zamknij podgląd", poprz: "Poprzednie zdjęcie", nast: "Następne zdjęcie", zdjecie: "zdjęcie", z: "z", strzalki: "← → przewijają · ", esc: "ESC zamyka" },
    en: { eyebrow: "Proof, not promises", h2a: "Projects that", h2b: "already make money", projektow: "projects", wiecej: "Show more projects",
          powieksz: "Enlarge image", pelna: "Full resolution", online: "View the live site", podglad: "Preview", podgladZdjecia: "Image preview",
          zamknij: "Close preview", poprz: "Previous image", nast: "Next image", zdjecie: "image", z: "of", strzalki: "← → to browse · ", esc: "ESC to close" },
} as const;

export function PortfolioGallery({
    initialVisible = 9,
    hideHeader = false,
    // Na stronie głównej galeria leży daleko pod ekranem, więc jej zdjęcia nie
    // mogą jechać jako pilne — zabierały łącze arkuszowi stylów, który blokuje
    // pierwsze malowanie. Pilne są tylko tam, gdzie galeria JEST treścią strony.
    naPierwszymEkranie = false,
    locale = "pl",
}: {
    initialVisible?: number;
    hideHeader?: boolean;
    naPierwszymEkranie?: boolean;
    locale?: Locale;
}) {
    const t = T[locale];
    const projects = projectsPl.map((p) => localizeProject(p, locale));
    const [activeTab, setActiveTab] = useState("Wszystkie");
    const [activeTabIndex, setActiveTabIndex] = useState(0);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [visibleCount, setVisibleCount] = useState(initialVisible);
    const [fullscreenSrc, setFullscreenSrc] = useState<string | null>(null);
    const [drawerActiveImg, setDrawerActiveImg] = useState<string | null>(null);
    const tabsContainerRef = useRef<HTMLDivElement>(null);
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const [indicator, setIndicator] = useState({ left: 0, width: 0 });
    const sekcjaRef = useRef<HTMLElement>(null);

    // Lekka paralaksa zdjęć w arkuszach: tylko komputer i tylko bez „ogranicz ruch”.
    // Jeden nasłuch przewijania na całą galerię, rysowanie w requestAnimationFrame,
    // zmienia się wyłącznie transform (bez przeliczania układu strony).
    useEffect(() => {
        const sekcja = sekcjaRef.current;
        if (!sekcja) return;
        const duzyEkran = window.matchMedia("(min-width: 1024px)");
        const malyRuch = window.matchMedia("(prefers-reduced-motion: reduce)");
        let klatka = 0;
        const rysuj = () => {
            klatka = 0;
            const vh = window.innerHeight;
            sekcja.querySelectorAll<HTMLElement>("[data-paralaksa]").forEach((el) => {
                const r = el.parentElement!.getBoundingClientRect();
                if (r.bottom < -100 || r.top > vh + 100) return;
                const postep = (r.top + r.height / 2 - vh / 2) / vh;
                el.style.transform = `translate3d(0, ${(-postep * r.height * 0.06).toFixed(1)}px, 0)`;
            });
        };
        const naPrzewiniecie = () => { if (!klatka) klatka = requestAnimationFrame(rysuj); };
        const wlacz = () => {
            window.removeEventListener("scroll", naPrzewiniecie);
            sekcja.querySelectorAll<HTMLElement>("[data-paralaksa]").forEach((el) => { el.style.transform = ""; });
            if (duzyEkran.matches && !malyRuch.matches) {
                window.addEventListener("scroll", naPrzewiniecie, { passive: true });
                rysuj();
            }
        };
        wlacz();
        duzyEkran.addEventListener("change", wlacz);
        malyRuch.addEventListener("change", wlacz);
        return () => {
            window.removeEventListener("scroll", naPrzewiniecie);
            duzyEkran.removeEventListener("change", wlacz);
            malyRuch.removeEventListener("change", wlacz);
            if (klatka) cancelAnimationFrame(klatka);
        };
    }, [activeTab, visibleCount]);
    const { wDrzewie: panelWDrzewie, aktywny: panelAktywny } = useMountTransition(selectedProject !== null, 300);
    const { wDrzewie: podgladWDrzewie, aktywny: podgladAktywny } = useMountTransition(fullscreenSrc !== null, 220);

    const filteredProjects = projects.filter(p =>
        activeTab === "Wszystkie" ? true : p.category === activeTab
    );
    const visibleProjects = filteredProjects.slice(0, visibleCount);
    const hasMore = visibleCount < filteredProjects.length;

    // Update sliding tab indicator
    useEffect(() => {
        const update = () => {
            const tab = tabRefs.current[activeTabIndex];
            if (tab) {
                setIndicator({ left: tab.offsetLeft, width: tab.offsetWidth });
            }
        };
        update();
        window.addEventListener("resize", update);
        return () => window.removeEventListener("resize", update);
    }, [activeTabIndex]);

    const handleTabChange = (id: string, idx: number) => {
        setActiveTab(id);
        setActiveTabIndex(idx);
        setVisibleCount(initialVisible);
    };

    const openPanel = (project: Project) => {
        setSelectedProject(project);
        setDrawerActiveImg(project.image);
        document.body.style.overflow = "hidden";
    };

    const closePanel = () => {
        setSelectedProject(null);
        document.body.style.overflow = "auto";
    };

    // Wszystkie zdjęcia otwartego projektu — po nich przewija się podgląd
    // pełnoekranowy, bez wychodzenia z niego.
    const galeria = selectedProject ? [selectedProject.image, ...(selectedProject.images ?? [])] : [];
    const indeksPodgladu = fullscreenSrc ? galeria.indexOf(fullscreenSrc) : -1;
    const naStartDotyku = useRef<number | null>(null);

    const przejdzDo = (krok: number) => {
        if (galeria.length < 2 || indeksPodgladu < 0) return;
        const nastepne = galeria[(indeksPodgladu + krok + galeria.length) % galeria.length];
        setFullscreenSrc(nastepne);
        // Szuflada pod spodem ma pokazywać to samo zdjęcie po zamknięciu podglądu.
        setDrawerActiveImg(nastepne);
    };

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                if (fullscreenSrc) {
                    setFullscreenSrc(null);
                } else {
                    closePanel();
                }
            } else if (fullscreenSrc && e.key === "ArrowRight") {
                przejdzDo(1);
            } else if (fullscreenSrc && e.key === "ArrowLeft") {
                przejdzDo(-1);
            }
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [fullscreenSrc, selectedProject]);

    return (
        <section ref={sekcjaRef} id="portfolio" className="py-28 px-6 md:px-12 relative">

            {/* Decorative large background word – isolated overflow so it never adds scroll */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
                <div
                    className="absolute right-0 top-10 leading-none select-none pr-4 hidden lg:block font-black tracking-tighter text-white/[0.025]"
                    style={{ fontSize: "clamp(6rem,16vw,14rem)", fontFamily: "var(--font-ava-meridian)" }}
                >
                    {locale === "en" ? "WORK" : "PRACE"}
                </div>
            </div>

            <div className="max-w-[1240px] mx-auto relative z-10">

                {/* Section header – editorial, left-aligned */}
                <div className={`flex flex-col md:flex-row md:items-end md:justify-between mb-10 gap-6 ${hideHeader ? "hidden" : ""}`}>
                    <div>
                        <p className="eyebrow mb-3">{t.eyebrow}</p>
                        <h2 className="text-3xl md:text-5xl font-bold text-white leading-tight">
                            {t.h2a}<br className="hidden md:block" /> {t.h2b}
                        </h2>
                    </div>

                    {/* Animated project count */}
                    <div className="flex flex-col items-start md:items-end gap-0.5 shrink-0">
                        <span
                            key={filteredProjects.length}
                            className="numer-ozdobny panel-briefu text-5xl font-black leading-none"
                            aria-hidden
                        >
                            {String(filteredProjects.length).padStart(2, "0")}
                        </span>
                        <span className="text-white/50 text-xs uppercase tracking-widest">{t.projektow}</span>
                    </div>
                </div>

                {/* Category tabs with sliding gold underline */}
                <div className="mb-8" ref={tabsContainerRef}>
                    <div className="relative flex overflow-x-auto hide-scrollbar border-b border-white/10">
                        {TABS.map((tab, idx) => (
                            <button
                                key={tab.id}
                                ref={el => { tabRefs.current[idx] = el; }}
                                onClick={() => handleTabChange(tab.id, idx)}
                                className={`relative shrink-0 px-4 py-3 text-sm font-semibold transition-colors duration-200 ${
                                    activeTab === tab.id
                                        ? "text-white"
                                        : "text-white/60 hover:text-white/70"
                                }`}
                            >
                                {tabLabel(tab.id, tab.label, locale)}
                            </button>
                        ))}
                        {/* Sliding gold indicator */}
                        {/* Pozycja mierzona w JS (zakładki mają różną szerokość),
                            ale sam przejazd robi już CSS. */}
                        <div
                            className="pasek-kategorii absolute bottom-0 h-[2px] bg-gold pointer-events-none"
                            style={{ left: indicator.left, width: indicator.width }}
                        />
                    </div>
                </div>

                {/* „Arkusze z drukarni”: pierwsza praca na całą szerokość, dalej dwie kolumny,
                    prawa przesunięta w dół jak rozłożone arkusze. Każdy arkusz ma znaczniki
                    cięcia i pasowania, które wjeżdżają, gdy arkusz pojawia się na ekranie. */}
                <div
                    key={activeTab}
                    className="grid grid-cols-1 md:grid-cols-2 gap-x-12 lg:gap-x-16 gap-y-16 md:gap-y-24 md:pb-32 pt-10"
                >
                    {visibleProjects.map((project, index) => {
                        const szeroki = index === 0;
                        const prawy = !szeroki && (index - 1) % 2 === 1;
                        const [branza] = (project.desc ?? "").split(" · ");
                        const usluga = projectService(project.id, locale);
                        const nr = String(index + 1).padStart(2, "0");
                        return (
                            <div
                                key={project.id}
                                className={`relative ${szeroki ? "md:col-span-2" : ""} ${prawy ? "md:translate-y-28 lg:translate-y-36" : ""}`}
                            >
                                <span className="arkusz-numer" aria-hidden>{nr}</span>
                                <Odslona
                                    className="arkusz relative z-10"
                                    kierunek="brak"
                                    margines="-60px"
                                    style={{ "--opoznienie": `${(index % 2) * 0.08}s` } as React.CSSProperties}
                                >
                                    <button
                                        type="button"
                                        onClick={() => openPanel(project)}
                                        aria-label={`${t.podglad}: ${project.title}`}
                                        className="arkusz-przycisk group block w-full text-left rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                                    >
                                        <div className="arkusz-ramka relative">
                                            <span className="arkusz-znacznik" data-rog="lg" aria-hidden />
                                            <span className="arkusz-znacznik" data-rog="pg" aria-hidden />
                                            <span className="arkusz-znacznik" data-rog="ld" aria-hidden />
                                            <span className="arkusz-znacznik" data-rog="pd" aria-hidden />
                                            <svg className="arkusz-pasowanie" viewBox="0 0 20 20" aria-hidden>
                                                <circle cx="10" cy="10" r="5.5" fill="none" stroke="currentColor" strokeWidth="1" />
                                                <path d="M10 0v20M0 10h20" stroke="currentColor" strokeWidth="1" />
                                            </svg>
                                            <div className={`relative overflow-hidden rounded-sm bg-white/[0.03] ${szeroki ? "aspect-[4/3] md:aspect-[16/9]" : "aspect-[4/3] md:aspect-[5/4]"}`}>
                                                <div data-paralaksa className="absolute -inset-y-[7%] inset-x-0 will-change-transform">
                                                    <Image
                                                        src={project.image}
                                                        alt={project.title}
                                                        fill
                                                        sizes={szeroki ? "(max-width: 768px) 100vw, 1240px" : "(max-width: 768px) 100vw, 620px"}
                                                        quality={90}
                                                        priority={naPierwszymEkranie && index < 1}
                                                        loading={naPierwszymEkranie && index < 1 ? undefined : "lazy"}
                                                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                                                        style={project.cardObjectPosition ? { objectPosition: project.cardObjectPosition } : undefined}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-5 flex items-start justify-between gap-6 px-1">
                                            <div className="min-w-0">
                                                <h3 className={`font-bold text-white leading-tight ${szeroki ? "text-2xl md:text-4xl" : "text-xl md:text-2xl"}`}>
                                                    {project.title}
                                                </h3>
                                                <p className="mt-2 text-gold text-[11px] uppercase tracking-[0.2em] font-bold">
                                                    {categoryLabel(project.category, locale)}
                                                    {branza ? <span className="text-gold/60"> · {branza}</span> : null}
                                                </p>
                                            </div>
                                            <span className="shrink-0 grid place-items-center w-12 h-12 md:w-14 md:h-14 rounded-full border border-gold/40 text-gold transition-colors duration-300 group-hover:bg-gold group-hover:text-navy-dark group-focus-visible:bg-gold group-focus-visible:text-navy-dark" aria-hidden>
                                                <ArrowUpRight size={22} className="transition-transform duration-300 group-hover:rotate-45 group-focus-visible:rotate-45" />
                                            </span>
                                        </div>
                                    </button>
                                    {usluga && (
                                        <Link href={usluga.href} className="mt-3 inline-flex min-h-[44px] items-center px-1 text-sm font-semibold text-white/80 underline decoration-gold/60 underline-offset-4 hover:text-gold">
                                            {usluga.label}
                                        </Link>
                                    )}
                                </Odslona>
                            </div>
                        );
                    })}
                </div>

                {/* Load more */}
                {hasMore && (
                    <div className="mt-10 text-center">
                        <button
                            onClick={() => setVisibleCount(v => v + 6)}
                            className="btn-outline text-sm px-8 py-3"
                        >
                            {t.wiecej}
                        </button>
                    </div>
                )}
            </div>

            {/* ── Side drawer panel ────────────────────────────────── */}
            {panelWDrzewie && selectedProject && (
                <>
                    {/* Backdrop */}
                    <div
                        data-widoczny={panelAktywny ? "tak" : undefined}
                        onClick={closePanel}
                        className="kurtyna-koszyka fixed inset-0 bg-navy-dark/80 backdrop-blur-md z-40"
                    />

                    {/* Panel */}
                    <aside
                        data-widoczny={panelAktywny ? "tak" : undefined}
                        className="szuflada-koszyka fixed right-0 top-0 bottom-0 w-full sm:w-[460px] bg-[#1e1d19] z-50 flex flex-col shadow-2xl border-l border-white/5 overflow-hidden"
                    >
                            {/* Close */}
                            <button
                                onClick={closePanel}
                                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all"
                                aria-label="Zamknij"
                            >
                                <X size={16} />
                            </button>

                            {/* Project image */}
                            <div className="relative w-full shrink-0 bg-navy group/img" style={{ aspectRatio: "16/10" }}>
                                <Image
                                    src={drawerActiveImg || selectedProject.image}
                                    alt={selectedProject.title}
                                    fill
                                    className="object-contain p-6"
                                    sizes="460px"
                                />
                                {/* Całe zdjęcie jest przyciskiem powiększenia. Osobny przycisk zamiast
                                    onClick na divie, żeby dało się go trafić klawiaturą. */}
                                <button
                                    onClick={() => setFullscreenSrc(drawerActiveImg || selectedProject.image)}
                                    className="absolute inset-0 z-[5] cursor-zoom-in"
                                    aria-label={t.powieksz}
                                />
                                {/* Fullscreen button */}
                                <button
                                    onClick={(e) => { e.stopPropagation(); setFullscreenSrc(drawerActiveImg || selectedProject.image); }}
                                    className="absolute bottom-3 right-3 z-10 w-8 h-8 rounded-lg bg-navy-dark/70 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/70 md:text-white/50 hover:text-white hover:bg-navy-dark/90 transition-all md:opacity-0 md:group-hover/img:opacity-100 focus-visible:opacity-100"
                                    title={t.pelna}
                                    aria-label={t.pelna}
                                >
                                    <Maximize2 size={13} />
                                </button>
                                {/* Fade into panel bg */}
                                <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#1e1d19] to-transparent pointer-events-none" />
                            </div>

                            {/* Thumbnail gallery */}
                            {selectedProject.images && selectedProject.images.length > 0 && (
                                <div className="flex gap-2 px-4 py-3 bg-[#1a1916] shrink-0 overflow-x-auto hide-scrollbar">
                                    {[selectedProject.image, ...selectedProject.images].map((src, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setDrawerActiveImg(src)}
                                            className={`relative w-20 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                                                (drawerActiveImg || selectedProject.image) === src
                                                    ? "border-gold"
                                                    : "border-white/10 hover:border-white/30"
                                            }`}
                                        >
                                            <Image src={src} alt={`${selectedProject.title} ${i + 1}`} fill className="object-cover" sizes="80px" />
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Content */}
                            <div className="flex-1 overflow-y-auto p-8">

                                {/* Number + category + year */}
                                <div className="flex items-start gap-4 mb-6">
                                    <span
                                        className="numer-ozdobny text-5xl font-black leading-none shrink-0"
                                        aria-hidden
                                    >
                                        {String(projects.findIndex(p => p.id === selectedProject.id) + 1).padStart(2, "0")}
                                    </span>
                                    <div className="pt-1.5">
                                        <p className="text-gold text-xs uppercase tracking-[0.18em] font-bold mb-0.5">
                                            {categoryLabel(selectedProject.category, locale)}
                                        </p>
                                        {selectedProject.year && (
                                            <p className="text-white/50 text-xs tracking-wide">{selectedProject.year}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Title */}
                                <h3 className="text-2xl md:text-3xl font-bold text-white leading-tight mb-4">
                                    {selectedProject.title}
                                </h3>

                                {/* Gold divider */}
                                <div className="w-10 h-[2px] bg-gold/40 mb-5" />

                                {/* Description */}
                                {selectedProject.desc && (
                                    <p className="text-white/55 text-sm leading-relaxed mb-8">
                                        {selectedProject.desc}
                                    </p>
                                )}

                                {/* Demo link */}
                                {selectedProject.demoUrl && (
                                    <a
                                        href={selectedProject.demoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2.5 bg-gold text-navy-dark font-bold px-6 py-3 rounded-full text-sm hover:bg-gold/90 transition-all group hover:shadow-[0_0_20px_rgba(255,235,82,0.35)]"
                                    >
                                        {t.online}
                                        <ExternalLink
                                            size={14}
                                            className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                                        />
                                    </a>
                                )}
                            </div>
                    </aside>
                </>
            )}

            {/* ── Fullscreen image overlay ─────────────────────── */}
            {podgladWDrzewie && fullscreenSrc && (
                <div
                    data-widoczny={podgladAktywny ? "tak" : undefined}
                    onClick={() => setFullscreenSrc(null)}
                    onTouchStart={(e) => { naStartDotyku.current = e.touches[0].clientX; }}
                    onTouchEnd={(e) => {
                        if (naStartDotyku.current === null) return;
                        const przesuniecie = e.changedTouches[0].clientX - naStartDotyku.current;
                        naStartDotyku.current = null;
                        if (Math.abs(przesuniecie) > 50) przejdzDo(przesuniecie < 0 ? 1 : -1);
                    }}
                    role="dialog"
                    aria-modal="true"
                    aria-label={selectedProject ? `${t.podglad}: ${selectedProject.title}` : t.podgladZdjecia}
                    style={{ touchAction: "pan-y pinch-zoom" }}
                    className="kurtyna-podgladu fixed inset-0 z-[70] bg-black/97 backdrop-blur-xl flex items-center justify-center p-4 cursor-zoom-out"
                >
                        <button
                            onClick={(e) => { e.stopPropagation(); setFullscreenSrc(null); }}
                            className="fixed top-5 right-5 z-[75] w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-all"
                            aria-label={t.zamknij}
                        >
                            <X size={16} />
                        </button>

                        {galeria.length > 1 && (
                            <>
                                <button
                                    onClick={(e) => { e.stopPropagation(); przejdzDo(-1); }}
                                    className="fixed left-2 sm:left-5 top-1/2 -translate-y-1/2 z-[75] w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-all"
                                    aria-label={t.poprz}
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); przejdzDo(1); }}
                                    className="fixed right-2 sm:right-5 top-1/2 -translate-y-1/2 z-[75] w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-all"
                                    aria-label={t.nast}
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </>
                        )}

                    <div
                        data-widoczny={podgladAktywny ? "tak" : undefined}
                        onClick={(e) => e.stopPropagation()}
                        className="obraz-podgladu cursor-default"
                    >
                            <Image
                                key={fullscreenSrc}
                                src={fullscreenSrc}
                                alt={selectedProject ? `${selectedProject.title}, ${t.zdjecie} ${indeksPodgladu + 1} ${t.z} ${galeria.length}` : t.pelna}
                                width={1920}
                                height={1440}
                                className="max-w-[92vw] max-h-[80vh] sm:max-h-[90vh] object-contain rounded-lg shadow-2xl"
                            />
                    </div>

                        <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/50 text-xs tracking-[0.2em] uppercase select-none text-center whitespace-nowrap">
                            {galeria.length > 1 && indeksPodgladu >= 0 ? `${indeksPodgladu + 1} / ${galeria.length} · ` : ""}
                            <span className="hidden sm:inline">{t.strzalki}</span>{t.esc}
                        </p>
                </div>
            )}
        </section>
    );
}

"use client";

// Ikona usługi rysowana linią, gdy wjedzie na ekran: te same ikony i style (.offer-node, .ic-d,
// .is-lit) co w zakładkach oferty. "use client", bo zapala się dopiero po wejściu w widok
// (IntersectionObserver). Bez JS ikona jest po prostu narysowana.

import { useEffect, useRef, useState } from "react";
import { ServiceIcon, type ServiceIconName } from "@/components/offer/ServiceIcon";

export function DrawnIcon({ name }: { name: ServiceIconName }) {
    const ref = useRef<HTMLSpanElement>(null);
    const [ready, setReady] = useState(false);
    const [lit, setLit] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setLit(true);
            return;
        }
        setReady(true);
        const obs = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setLit(true);
                    obs.disconnect();
                }
            },
            { rootMargin: "-60px" },
        );
        obs.observe(el);
        return () => obs.disconnect();
    }, []);

    return (
        <span ref={ref} className={`inline-flex ${ready ? "beam-ready" : ""}`} aria-hidden>
            <span className={`offer-node offer-node-sm ${lit ? "is-lit" : ""}`}>
                <ServiceIcon name={name} />
            </span>
        </span>
    );
}

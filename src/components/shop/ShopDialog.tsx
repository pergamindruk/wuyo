"use client";

// "use client": natywne okno <dialog> (pułapka fokusu i Escape są w przeglądarce, bez biblioteki).

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function ShopDialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const d = ref.current;
        if (!d) return;
        if (open && !d.open) d.showModal();
        if (!open && d.open) d.close();
    }, [open]);

    return (
        <dialog
            ref={ref}
            onClose={onClose}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            aria-label={title}
            className="m-auto w-[min(560px,calc(100vw-32px))] rounded-[28px] border border-shop-line bg-shop-card p-0 text-shop-text backdrop:bg-black/70"
        >
            <div className="p-6 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                    <h2 className="pt-1.5 font-heading text-xl font-bold text-white">{title}</h2>
                    <button type="button" onClick={onClose} aria-label="Zamknij" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-shop-line text-white hover:border-gold hover:text-gold">
                        <X size={18} />
                    </button>
                </div>
                <div className="mt-4">{children}</div>
            </div>
        </dialog>
    );
}

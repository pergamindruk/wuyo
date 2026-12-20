"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { X, Send, Bot, User } from "lucide-react";
import { trackChatLead } from "@/lib/tracking";

interface Message {
    role: "user" | "assistant";
    content: string;
}

const WELCOME_MESSAGE: Message = {
    role: "assistant",
    content:
        "Cześć! Jestem asystentem AI WUYO, nie człowiekiem. Napisz, czego potrzebujesz: odzież z nadrukiem, druk, logo albo strona. Podam ceny z cennika. Jeśli zostawisz kontakt, Mateusz odpisze osobiście.",
};

// Losowy identyfikator jednej rozmowy. Serwer po nim dopisuje dalsze wiadomości
// do leada, gdy klient zostawi kontakt. Nic nie trafia do pamięci przeglądarki.
function newChatId(): string {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export default function ChatBot() {
    const [chatId] = useState(newChatId);
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [hasNewMessage, setHasNewMessage] = useState(false);
    const [lastUserMessage, setLastUserMessage] = useState<Message | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const oknoRef = useRef<HTMLDivElement>(null);
    const przyciskRef = useRef<HTMLButtonElement>(null);
    const bylOtwarty = useRef(false);
    // Otwarta szuflada koszyka (data-overlay-open="koszyk") chowa dymek czatu.
    const [ukryty, setUkryty] = useState(false);

    useEffect(() => {
        const root = document.documentElement;
        const sprawdz = () => setUkryty(root.dataset.overlayOpen === "koszyk");
        sprawdz();
        const obserwator = new MutationObserver(sprawdz);
        obserwator.observe(root, { attributes: true, attributeFilter: ["data-overlay-open"] });
        return () => obserwator.disconnect();
    }, []);

    // Otwarty czat chowa pasek kontaktu na telefonie. Zamknięcie oddaje fokus przyciskowi.
    useEffect(() => {
        const root = document.documentElement;
        if (isOpen) {
            bylOtwarty.current = true;
            if (!root.dataset.overlayOpen) root.dataset.overlayOpen = "czat";
        } else {
            if (root.dataset.overlayOpen === "czat") delete root.dataset.overlayOpen;
            if (bylOtwarty.current) przyciskRef.current?.focus();
        }
        return () => {
            if (root.dataset.overlayOpen === "czat") delete root.dataset.overlayOpen;
        };
    }, [isOpen]);

    // Esc zamyka, Tab krąży w oknie czatu (focus trap).
    useEffect(() => {
        if (!isOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setIsOpen(false);
                return;
            }
            if (e.key !== "Tab" || !oknoRef.current) return;
            const el = oknoRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), input:not([disabled]), a[href]");
            if (!el.length) return;
            const pierwszy = el[0];
            const ostatni = el[el.length - 1];
            if (e.shiftKey && document.activeElement === pierwszy) {
                e.preventDefault();
                ostatni.focus();
            } else if (!e.shiftKey && document.activeElement === ostatni) {
                e.preventDefault();
                pierwszy.focus();
            }
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [isOpen]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (isOpen) {
            setHasNewMessage(false);
            setTimeout(() => inputRef.current?.focus(), 300);
        }
    }, [isOpen]);

    const sendMessage = async (overrideMessages?: Message[]) => {
        if ((!input.trim() && !overrideMessages) || isLoading) return;

        const userMessage: Message = overrideMessages
            ? overrideMessages[overrideMessages.length - 1]
            : { role: "user", content: input.trim() };
        const newMessages = overrideMessages ?? [...messages, userMessage];

        if (!overrideMessages) {
            setMessages(newMessages);
            setInput("");
        }
        setLastUserMessage(userMessage);
        setIsLoading(true);

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 30_000);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: newMessages, chatId }),
                signal: controller.signal,
            });

            const data = await response.json();

            // Serwer zwraca `lead`, gdy wyciągnął z rozmowy imię i e-mail.
            if (data.lead) trackChatLead();

            if (data.message) {
                setMessages((prev) => [...prev, { role: "assistant", content: data.message }]);
                if (!isOpen) setHasNewMessage(true);
            } else if (data.error === "RATE_LIMIT") {
                setMessages((prev) => [...prev, {
                    role: "assistant",
                    content: "Chwilowo jest duży ruch. Napisz ponownie za chwilę. ⏳",
                }]);
            } else {
                setMessages((prev) => [...prev, {
                    role: "assistant",
                    content: "Ups, coś się posypało. Spróbuj jeszcze raz! 😅",
                }]);
            }
        } catch (err: unknown) {
            const isAbort = err instanceof Error && err.name === "AbortError";
            setMessages((prev) => [...prev, {
                role: "assistant",
                content: isAbort
                    ? "Odpowiedź trwała za długo. Spróbuj ponownie. ⏳"
                    : "Problem z siecią. Spróbuj jeszcze raz! 😅",
            }]);
        } finally {
            clearTimeout(timeout);
            setIsLoading(false);
        }
    };

    const retryLastMessage = () => {
        if (!lastUserMessage || isLoading) return;
        setMessages((prev) => [...prev, lastUserMessage]);
        sendMessage([...messages, lastUserMessage]);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <>
            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        ref={oknoRef}
                        role="dialog"
                        aria-label="Asystent AI WUYO"
                        className="okno-czatu fixed right-20 z-50 w-[calc(100vw-6rem)] sm:w-[380px] max-w-[420px]"
                        style={{ top: "clamp(0.5rem, calc(50dvh - 260px), calc(100dvh - 530px))" }}
                    >
                        <div
                            className="flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-white/10"
                            style={{
                                background: "rgba(10, 10, 10, 0.97)",
                                backdropFilter: "blur(20px)",
                                height: "min(520px, calc(100dvh - 1rem))",
                            }}
                        >
                            {/* Header */}
                            <div
                                className="flex items-center justify-between px-4 py-3 border-b border-white/10"
                                style={{ background: "rgba(20,20,20,0.9)" }}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#FFD700] flex-shrink-0" aria-hidden="true">
                                        <Bot size={20} color="#000" />
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold text-sm leading-tight">
                                            Asystent AI WUYO
                                        </p>
                                        <p className="text-xs text-gray-300">
                                            Odpowiada od ręki. Mateusz odpisuje osobiście w godzinach pracy.
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsOpen(false)}
                                    aria-label="Zamknij okno czatu"
                                    className="text-gray-300 hover:text-white transition-colors w-11 h-11 flex items-center justify-center rounded-lg hover:bg-white/10"
                                >
                                    <X size={18} aria-hidden="true" />
                                </button>
                            </div>

                            {/* Messages */}
                            <div
                                className="flex-1 overflow-y-auto px-4 py-3 space-y-3 scrollbar-thin"
                                aria-live="polite"
                                aria-label="Historia wiadomości"
                                role="log"
                            >
                                {messages.map((msg, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.25 }}
                                        className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                                    >
                                        {/* Avatar */}
                                        <div
                                            className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center mt-0.5 ${msg.role === "user"
                                                ? "bg-white/10"
                                                : ""
                                                }`}
                                            style={
                                                msg.role === "assistant"
                                                    ? { background: "transparent" }
                                                    : {}
                                            }
                                        >
                                            {msg.role === "assistant" ? (
                                                <span className="w-full h-full rounded-full bg-[#FFD700] flex items-center justify-center" aria-hidden="true"><Bot size={14} color="#000" /></span>
                                            ) : (
                                                <User size={14} color="#fff" />
                                            )}
                                        </div>

                                        {/* Bubble */}
                                        <div
                                            className={`max-w-[78%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${msg.role === "user"
                                                ? "rounded-tr-sm text-white"
                                                : "rounded-tl-sm text-gray-100"
                                                }`}
                                            style={
                                                msg.role === "user"
                                                    ? { background: "#FFD700", color: "#000" }
                                                    : { background: "rgba(255,255,255,0.07)" }
                                            }
                                        >
                                            {msg.content}
                                        </div>
                                    </motion.div>
                                ))}

                                {/* Typing Indicator */}
                                {isLoading && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="flex gap-2 items-center"
                                    >
                                        <div className="w-7 h-7 rounded-full flex-shrink-0 bg-[#FFD700] flex items-center justify-center" aria-hidden="true">
                                            <Bot size={14} color="#000" />
                                        </div>
                                        <div
                                            className="px-4 py-3 rounded-2xl rounded-tl-sm"
                                            style={{ background: "rgba(255,255,255,0.07)" }}
                                        >
                                            <div className="flex gap-1.5 items-center">
                                                {[0, 1, 2].map((i) => (
                                                    <span
                                                        key={i}
                                                        className="w-1.5 h-1.5 rounded-full animate-pulse"
                                                        style={{ background: "#FFD700", animationDelay: `${i * 200}ms`, animationDuration: "1.2s" }}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input */}
                            <div
                                className="p-3 border-t border-white/10"
                                style={{ background: "rgba(15,15,15,0.95)" }}
                            >
                                <div
                                    className="flex gap-2 items-center px-3 py-2 rounded-xl border border-white/10"
                                    style={{ background: "rgba(255,255,255,0.05)" }}
                                >
                                    <input
                                        ref={inputRef}
                                        type="text"
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        placeholder="Napisz wiadomość..."
                                        aria-label="Wpisz wiadomość do asystenta"
                                        className="flex-1 bg-transparent text-white text-sm outline-none placeholder-gray-500"
                                        disabled={isLoading}
                                    />
                                    <button
                                        onClick={() => sendMessage()}
                                        disabled={!input.trim() || isLoading}
                                        aria-label="Wyślij wiadomość"
                                        className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                                        style={{ background: "#FFD700" }}
                                    >
                                        <Send size={14} color="#000" />
                                    </button>
                                </div>
                                <p className="text-center text-gray-400 text-xs mt-2">
                                    Rozmawiasz z AI. Gdy zostawisz e-mail, rozmowa trafi do Mateusza.{" "}
                                    <Link href="/polityka-prywatnosci" className="underline hover:text-gray-300">
                                        Prywatność
                                    </Link>
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Floating Trigger Button */}
            <motion.button
                ref={przyciskRef}
                onClick={() => setIsOpen((v) => !v)}
                aria-hidden={ukryty || undefined}
                tabIndex={ukryty ? -1 : undefined}
                className={`${ukryty ? "!hidden " : ""}dymek-czatu fixed right-4 sm:right-6 z-50 rounded-full flex items-center shadow-2xl overflow-hidden p-1.5 sm:pr-4 gap-0 sm:gap-3 group`}
                style={{
                    // Podnosi się nad pasek kontaktu, gdy ten jest widoczny na telefonie.
                    bottom: "calc(var(--chat-bottom) + var(--mobile-bar-h, 0px))",
                    transition: "bottom 300ms ease",
                    background: "rgba(10, 10, 10, 0.95)",
                    border: "1px solid rgba(255, 215, 0, 0.3)",
                    backdropFilter: "blur(10px)",
                }}
                whileHover={{ scale: 1.05, border: "1px solid rgba(255, 215, 0, 0.8)" }}
                whileTap={{ scale: 0.95 }}
                // Bez pulsującej poświaty w pętli: animowany box-shadow co klatkę
                // obciążał wątek główny (TBT w audycie 20.12.2026).
                // Po zamknięciu nazwą przycisku jest jego widoczny napis
                // („Asystent AI · Zapytaj o wycenę") — własna etykieta musiałaby go
                // zawierać co do słowa, inaczej ktoś sterujący głosem nie ma jak
                // przycisku wywołać. Po otwarciu widać tylko „Zamknij", więc
                // dopowiadamy czego dotyczy.
                aria-label={isOpen ? "Zamknij czat" : undefined}
                aria-expanded={isOpen}
            >
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#FFD700] flex items-center justify-center" aria-hidden="true">
                    <Bot size={22} color="#000" />
                </div>

                <AnimatePresence mode="wait">
                    {isOpen ? (
                        <motion.span
                            key="close"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            transition={{ duration: 0.15 }}
                            className="font-semibold text-white tracking-wide pr-2 flex items-center gap-2"
                        >
                            Zamknij <X size={18} color="#FFD700" />
                        </motion.span>
                    ) : (
                        <motion.span
                            key="open"
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.15 }}
                            // Na telefonie sam awatar: napis zasłaniał treść. Zostaje dla czytnika ekranu i jako nazwa przycisku.
                            className="sr-only sm:not-sr-only font-semibold text-white tracking-wide sm:flex flex-col items-start leading-tight"
                        >
                            <span className="text-sm">Asystent AI</span>
                            <span className="text-xs text-gray-300 font-normal">Zapytaj o wycenę</span>
                        </motion.span>
                    )}
                </AnimatePresence>

                {/* Notification dot */}
                {hasNewMessage && !isOpen && (
                    <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-black"
                    />
                )}
            </motion.button>
        </>
    );
}

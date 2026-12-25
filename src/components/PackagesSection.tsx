"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Tag, ShoppingCart, CreditCard, BookOpen, Gift, Frame, Magnet, Mail } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { useMountTransition } from "@/lib/useMountTransition";
import { addToCart, removeFromCart, useCart, CART_OPEN_EVENT, type CartItem } from "@/lib/cart-store";
import { addLines, legacyToLine } from "@/lib/shop/cart";
import { CARD } from "@/data/price-tokens";
import { CART_PATH, NEXT_PRINT_DISCOUNT_FROM_GROSZE, NEXT_PRINT_DISCOUNT_PERCENT, SHOP_LAUNCHED, TEAM_PATH } from "@/lib/shop/config";
import { CartDrawer, EMPTY_ORDER_FORM, type OrderForm } from "@/components/print/CartDrawer";
import { PRINT_PRODUCTS, availableExtras, designFeeFor, priceFor, pricedLine, printPriceFor, type PrintProductData, type PrintVariant } from "@/data/print-products";

// Pakiety biznesowe przeniesione do osobnej sekcji cennika (PricingSection / src/data/pricing.ts).

// Pakiety stron WWW — używane przez ContactBrief i strony /strony-www
export const packages = [
    {
        name: "Szybki start",
        persona: "Wejście na rynek — dla firm stawiających pierwsze kroki w sieci",
        price: "od 2 699 zł",
        desc: "Szybka, solidna strona, która działa od pierwszego dnia.",
        image: "/tworzenie-stron-www-start-v3.png",
        imageScale: "scale-100",
        features: [
            "Landing page (1 strona) — kompletna wizytówka Twojej firmy w sieci.",
            "Responsywny design — strona wygląda perfekcyjnie na telefonie, tablecie i komputerze.",
            "Formularz kontaktowy — klienci piszą bezpośrednio do Ciebie z poziomu strony.",
            "Integracja Google Maps — pokaż klientom, gdzie Cię znaleźć.",
            "Podstawowe SEO — zadbam, żeby Google w ogóle Cię widział.",
            "Termin potwierdzam po uzgodnieniu zakresu prac.",
        ],
        featured: false,
        cta: "Zacznij od startu",
    },
    {
        name: "Najpopularniejszy",
        persona: "Strona która sprzedaje — dla firm gotowych na poważną obecność w sieci",
        price: "3 999 zł",
        desc: "Strona zaprojektowana pod konwersję — przyciąga klientów, generuje zapytania i sprzedaje nawet gdy śpisz.",
        image: "/tworzenie-stron-www-rozwoj-v3.png",
        imageScale: "scale-100",
        features: [
            "Do 5 podstron — miejsce na ofertę, blog, cennik i wszystko, czego potrzebujesz.",
            "Custom design od zera — żadnych szablonów, które wyglądają jak tysiąc innych stron.",
            "SEO on-page — optymalizacja treści, nagłówków i struktury pod Google.",
            "Google Analytics — wiesz dokładnie, kto przychodzi i co klika.",
            "Formularz kontaktowy z powiadomieniami na e-mail.",
            "Blog (opcjonalnie) — gotowy system do publikowania artykułów.",
            "Termin potwierdzam po uzgodnieniu zakresu prac.",
        ],
        featured: true,
        cta: "Wybierz pakiet Profesjonalny",
    },
    {
        name: "Zaawansowany",
        persona: "Sklep który zarabia — dla firm sprzedających online 24/7",
        price: "od 8 489 zł",
        desc: "Kompletny sklep internetowy lub system rezerwacji.",
        image: "/tworzenie-stron-www-kombajn-v3.png",
        imageScale: "scale-100",
        features: [
            "Sklep internetowy lub system rezerwacji — sprzedajesz 24/7, bez Twojego udziału.",
            "Panel zarządzania — dodajesz produkty i obsługujesz zamówienia bez programisty.",
            "Płatności PayU, Przelewy24, Tpay albo Stripe. Klienci płacą od razu.",
            "SEO techniczne i on-page — sklep widoczny w Google od pierwszego dnia.",
            "Szkolenie z obsługi panelu — wychodzisz i działasz samodzielnie.",
            "Termin potwierdzam po uzgodnieniu zakresu prac.",
        ],
        featured: false,
        cta: "Otwórz sklep online",
    },
];

// Dane produktów (ceny, warianty) są w @/data/print-products, bo z tego samego
// źródła liczy cenę /api/order. Tu tylko ikony.
const productIcons: Record<string, React.ReactNode> = {
    wizytowki: <CreditCard size={44} />,
    ulotki: <BookOpen size={44} />,
    vouchery: <Gift size={44} />,
    naklejki: <Tag size={44} />,
    plakaty: <Frame size={44} />,
    magnesy: <Magnet size={44} />,
    koperty: <Mail size={44} />,
};
const printProducts: PrintProduct[] = PRINT_PRODUCTS.map((p) => ({ ...p, icon: productIcons[p.id] }));

/** Koszyk zapisany w przeglądarce przed zmianą cennika dostaje dzisiejszą cenę. */
function withCurrentPrice(item: CartItem): CartItem {
    const line = pricedLine(item);
    if (!line) return item;
    return { ...item, priceNum: line.priceNum, designFee: line.designNum, price: line.priceNum === 0 ? "wycena indywidualna" : `${line.priceNum} zł` };
}

type Variant = PrintVariant;

type PrintProduct = PrintProductData & { icon: React.ReactNode };

// --- Product Card ---
interface ProductCardProps {
    product: PrintProduct;
    onAddToCart: (item: Omit<CartItem, "id">) => void;
}

function ProductCard({ product, onAddToCart }: ProductCardProps) {
    const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
    const [withDesign, setWithDesign] = useState<boolean | null>(null);
    const [finish, setFinish] = useState(product.finishes?.[0]);
    const [extras, setExtras] = useState<string[]>([]);
    const [justAdded, setJustAdded] = useState(false);

    const extraOptions = availableExtras(product, selectedVariant);
    const chosenExtras = extraOptions.filter((e) => extras.includes(e.id));
    const totalPrice = selectedVariant
        ? priceFor(product, selectedVariant, withDesign === true, finish) + chosenExtras.reduce((s, e) => s + e.price, 0)
        : 0;
    const designFee = designFeeFor(product, selectedVariant, finish);
    // Dopłata za droższy laminat przy wybranym nakładzie (0, gdy cena jest ta sama).
    const finishExtra = (f: string) => (selectedVariant ? printPriceFor(selectedVariant, f) - selectedVariant.priceNum : 0);

    const priceLabel = selectedVariant
        ? selectedVariant.priceNum === 0
            ? "wycena indywidualna"
            : `${totalPrice} zł`
        : "";

    const canAdd = selectedVariant !== null && withDesign !== null;

    function handleAdd() {
        if (!selectedVariant || withDesign === null) return;
        onAddToCart({
            productId: product.id,
            productName: product.name,
            qty: selectedVariant.qty,
            price: priceLabel,
            priceNum: totalPrice,
            withDesign,
            finish,
            ...(chosenExtras.length ? { extras: chosenExtras.map((e) => e.id) } : {}),
            designFee: withDesign ? designFee : 0,
        });
        setJustAdded(true);
        setTimeout(() => {
            setJustAdded(false);
            setSelectedVariant(null);
            setWithDesign(null);
            setExtras([]);
        }, 1500);
    }

    return (
        <div className="bg-navy/50 border border-white/10 rounded-2xl p-6 h-full flex flex-col gap-4 transition-colors hover:border-white/20">
            <div className="flex flex-col items-center text-center">
                <div className="text-gold/70 mb-3">{product.icon}</div>
                <h3 className="font-bold text-white text-lg mb-1">{product.name}</h3>
                {product.note && (
                    <p className="text-white/60 text-xs">{product.note}</p>
                )}
            </div>

            {/* Variant pills — ilość */}
            <div>
                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Ilość</p>
                <div className="flex flex-wrap gap-2">
                    {product.variants.map((v) => {
                        const isSelected = selectedVariant?.qty === v.qty;
                        return (
                            <button
                                key={v.qty}
                                type="button"
                                aria-pressed={isSelected}
                                onClick={() => setSelectedVariant(isSelected ? null : v)}
                                className={`min-h-[44px] min-w-[44px] px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 ${
                                    isSelected
                                        ? "border-[#ffeb52] bg-[#ffeb52]/10 text-[#ffeb52]"
                                        : "border-white/20 text-white/60 hover:border-white/40 hover:text-white/80"
                                }`}
                            >
                                {v.qty}
                            </button>
                        );
                    })}
                </div>
            </div>

            {product.finishes && (
                <div role="group" aria-label="Laminat">
                    <p className="text-white/60 text-xs uppercase tracking-widest mb-2">Laminat</p>
                    <div className="flex flex-wrap gap-2">
                        {product.finishes.map((f) => (
                            <button
                                key={f}
                                type="button"
                                aria-pressed={finish === f}
                                onClick={() => setFinish(f)}
                                className={`min-h-[44px] px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 ${
                                    finish === f
                                        ? "border-[#ffeb52] bg-[#ffeb52]/10 text-[#ffeb52]"
                                        : "border-white/20 text-white/60 hover:border-white/40 hover:text-white/80"
                                }`}
                            >
                                {f}
                                {finishExtra(f) > 0 && <span className="font-normal text-white/60"> +{finishExtra(f)} zł</span>}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {extraOptions.length > 0 && (
                <fieldset>
                    <legend className="text-white/60 text-xs uppercase tracking-widest mb-2">Dodatki</legend>
                    {extraOptions.map((e) => (
                        <label key={e.id} className="flex min-h-[44px] items-center gap-3 text-sm text-white/80">
                            <input
                                type="checkbox"
                                checked={extras.includes(e.id)}
                                onChange={() => setExtras((prev) => (prev.includes(e.id) ? prev.filter((x) => x !== e.id) : [...prev, e.id]))}
                                className="accent-[#ffeb52]"
                            />
                            {e.label} <span className="ml-auto whitespace-nowrap text-white/60">+{e.price} zł</span>
                        </label>
                    ))}
                </fieldset>
            )}

            {/* Projekt toggle */}
            <div>
                <p className="text-white/50 text-xs uppercase tracking-widest mb-2">Projekt</p>
                <div className="flex gap-2">
                    <button
                        onClick={() => setWithDesign(false)}
                        className={`flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-all duration-200 ${
                            withDesign === false
                                ? "border-white/60 bg-white/10 text-white"
                                : "border-white/20 text-white/50 hover:border-white/30 hover:text-white/70"
                        }`}
                    >
                        Mam swój projekt
                    </button>
                    <button
                        onClick={() => setWithDesign(true)}
                        className={`flex-1 min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold border transition-all duration-200 ${
                            withDesign === true
                                ? "border-[#ffeb52] bg-[#ffeb52]/10 text-[#ffeb52]"
                                : "border-white/20 text-white/50 hover:border-white/30 hover:text-white/70"
                        }`}
                    >
                        Zamawiam z projektem
                        {withDesign !== true && selectedVariant?.priceNum !== 0 && (
                            <span className="block text-xs text-white/50 font-normal">+{designFee} zł</span>
                        )}
                    </button>
                </div>
            </div>

            {/* Price breakdown + Add to cart — animated reveal */}
            {canAdd && (
                <div
                    key={`${selectedVariant!.qty}-${String(withDesign)}`}
                    className="panel-briefu mt-auto flex flex-col gap-3"
                >
                        {/* Rozbicie ceny */}
                        {selectedVariant!.priceNum > 0 && (
                            <div className="bg-white/5 rounded-xl px-3 py-2.5 text-xs space-y-1">
                                <div className="flex justify-between text-white/50">
                                    <span>Druk ({selectedVariant!.qty})</span>
                                    <span>{finishExtra(finish ?? "") > 0 ? `${printPriceFor(selectedVariant!, finish)} zł` : selectedVariant!.price}</span>
                                </div>
                                {chosenExtras.map((e) => (
                                    <div key={e.id} className="flex justify-between gap-3 text-white/50">
                                        <span>{e.label}</span>
                                        <span>+{e.price} zł</span>
                                    </div>
                                ))}
                                {withDesign && (
                                    <div className="flex justify-between text-white/50">
                                        <span>Projekt graficzny</span>
                                        <span>+{designFee} zł</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-[#ffeb52] font-bold pt-1 border-t border-white/10">
                                    <span>Razem</span>
                                    <span>{priceLabel}</span>
                                </div>
                            </div>
                        )}
                        {selectedVariant!.priceNum === 0 && (
                            <p className="text-white/50 text-xs text-center">Wycena indywidualna po kontakcie. Dokładną liczbę sztuk wpisz w uwagach do zamówienia.</p>
                        )}

                        <button
                            onClick={handleAdd}
                            disabled={justAdded}
                            className={`w-full min-h-[44px] py-2.5 rounded-full text-sm font-bold transition-all duration-200 ${
                                justAdded
                                    ? "bg-green-500/20 text-green-400 border border-green-500/40"
                                    : "bg-[#ffeb52] text-[#1c1b17] hover:bg-[#ffe000]"
                            }`}
                        >
                            {justAdded ? "Dodano ✓" : "Dodaj do koszyka"}
                        </button>
                </div>
            )}
        </div>
    );
}

// --- Main Section ---
export function PackagesSection({ showButton = true, className = "py-28 px-6 md:px-12" }: { showButton?: boolean; className?: string }) {
    // Koszyk z localStorage: przetrwa odświeżenie i przejście na inne podstrony.
    const cart = useCart().map(withCurrentPrice);
    const [drawerOpen, setDrawerOpen] = useState(false);
    // Dane formularza poza szufladą, żeby zamknięcie jej nie kasowało wpisanych pól i wgranych plików.
    const [orderForm, setOrderForm] = useState<OrderForm>(EMPTY_ORDER_FORM);
    const { wDrzewie: szufladaWDrzewie, aktywny: szufladaAktywna } = useMountTransition(drawerOpen, 300);
    const { wDrzewie: przyciskWDrzewie, aktywny: przyciskAktywny } = useMountTransition(cart.length > 0, 250);
    const closeDrawer = useCallback(() => setDrawerOpen(false), []);
    const router = useRouter();

    /** Po starcie sklepu jest jeden koszyk. Pozycja bez ceny („10+ szt.”) idzie do formularza wyceny. */
    const addToShopCart = useCallback((item: Omit<CartItem, "id">) => {
        const lines = legacyToLine(item);
        if (lines.length === 0) return router.push(`${TEAM_PATH}#zapytanie`);
        addLines(lines);
        router.push(CART_PATH);
    }, [router]);

    // Ikona koszyka w menu prowadzi tu z #koszyk (z innej podstrony) albo wysyła zdarzenie (na /druk).
    useEffect(() => {
        const open = () => setDrawerOpen(true);
        const fromHash = () => {
            if (window.location.hash === "#koszyk") {
                open();
                history.replaceState(null, "", window.location.pathname + window.location.search);
            }
        };
        fromHash();
        window.addEventListener("hashchange", fromHash);
        window.addEventListener(CART_OPEN_EVENT, open);
        return () => {
            window.removeEventListener("hashchange", fromHash);
            window.removeEventListener(CART_OPEN_EVENT, open);
        };
    }, []);

    return (
        <section id="pakiety" className={`relative ${className}`}>
            {/* Floating cart button */}
            {przyciskWDrzewie && (
                <button
                    data-widoczny={przyciskAktywny ? "tak" : undefined}
                    onClick={() => setDrawerOpen(true)}
                    // Przesunięcie w pionie siedzi razem z animacją w .przycisk-koszyka,
                    // bo `transform` to jedna właściwość i nie da się jej dzielić.
                    className="przycisk-koszyka fixed top-1/2 right-0 z-30 bg-[#ffeb52] text-[#1c1b17] rounded-l-xl px-3 py-4 font-bold text-xs flex flex-col items-center gap-1.5 shadow-2xl hover:bg-[#ffe000] transition-colors"
                    aria-label={`Otwórz koszyk (${cart.length} ${cart.length === 1 ? "pozycja" : "pozycje"})`}
                >
                    <ShoppingCart size={18} />
                    <span>{cart.length}</span>
                </button>
            )}

            {/* Cart drawer */}
            {szufladaWDrzewie && (
                <CartDrawer
                    items={cart}
                    form={orderForm}
                    onFormChange={setOrderForm}
                    onRemove={removeFromCart}
                    onClose={closeDrawer}
                    widoczna={szufladaAktywna}
                />
            )}

            {/* Nagłówek */}
            <AnimatedSection className="text-center mb-10 relative z-10">
                <p className="eyebrow mb-4">Druk i papeteria</p>
                <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
                    Projekt i druk w jednym miejscu.
                </h2>
                <p className="text-white/60 max-w-2xl mx-auto">
                    Nie musisz szukać drukarni, tłumaczyć, o co Ci chodzi, i modlić się, żeby wyszło.
                    Projektuję, drukuję i dostarczam. Ty dostajesz gotową rzecz.
                </p>
            </AnimatedSection>

            {/* Baner rabatowy */}
            <AnimatedSection delay={0.1} className="max-w-4xl mx-auto mb-10 relative z-10">
                <div className="bg-[#ffeb52] text-[#1c1b17] rounded-2xl p-5 flex items-start gap-4">
                    <div className="shrink-0 mt-0.5">
                        <Tag size={22} />
                    </div>
                    <div>
                        <p className="font-bold text-base leading-snug">
                            Przy zamówieniu od {NEXT_PRINT_DISCOUNT_FROM_GROSZE / 100} zł każdy kolejny produkt druku jest {NEXT_PRINT_DISCOUNT_PERCENT}% taniej.
                        </p>
                        <p className="font-medium text-sm mt-1 opacity-80">
                            Najdroższy druk jest w pełnej cenie. Koszyk liczy to sam. Rabat nie obejmuje projektu i nie łączy się z pakietami, np. 100 wizytówek z projektem za {CARD.d100} zł.
                        </p>
                    </div>
                </div>
            </AnimatedSection>

            {/* Siatka produktów */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 max-w-7xl mx-auto relative z-10">
                {printProducts.map((product, i) => (
                    <AnimatedSection key={product.id} delay={0.05 * i}>
                        <ProductCard product={product} onAddToCart={SHOP_LAUNCHED ? addToShopCart : addToCart} />
                    </AnimatedSection>
                ))}
            </div>

            {/* CTA */}
            {showButton && (
                <AnimatedSection delay={0.3} className="mt-12 text-center relative z-10">
                    <p className="text-white/60 max-w-2xl mx-auto mb-6 text-sm md:text-base">
                        Nie wiesz, co wybrać? Napisz. W 24 godziny dostaniesz zestaw dopasowany do Twojej firmy i budżetu.
                    </p>
                    <Link href="/#kontakt" className="btn-gold px-10 py-4 inline-flex items-center gap-2 font-bold rounded-full">
                        Napisz do mnie
                    </Link>
                </AnimatedSection>
            )}
        </section>
    );
}

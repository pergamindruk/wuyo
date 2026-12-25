// Wspólne zasady zamówienia druku: przeglądarka (podpowiedzi, walidacja inline)
// i serwer (/api/order, /api/order/upload) sprawdzają to samo, z jednego miejsca.

// --- Realizacja ---
// Ceny dostawy w groszach. Decyzja właściciela 25.12.2026: bez dokładania do wysyłki. Stawki detaliczne InPost
// od 1.03.2026: Paczkomat A 16,49 / B 18,49 / C 20,49 zł, kurier A 19,49 / B 20,49 / C 25,49 zł, u nas po 50 gr więcej. Serwer liczy koszt sam z `id`,
// kwota z przeglądarki nie ma znaczenia.
/** Paczkomat gabaryt B (większa paczka). Doliczany dopiero po potwierdzeniu, w koszyku liczymy gabaryt A. */
export const PACZKOMAT_B_GROSZE = 1899;
/** Największa paczka, gabaryt C. */
export const PACZKOMAT_C_GROSZE = 2099;
export const KURIER_C_GROSZE = 2599;

export const FULFILLMENT_OPTIONS = [
    {
        id: "odbior",
        label: "Odbiór w Rzeszowie po umówieniu",
        hint: "Umówimy miejsce i godzinę w wiadomości.",
        priceGrosze: 0,
    },
    {
        id: "paczkomat",
        label: "Paczkomat InPost",
        hint: `Większa paczka ${formatGrosze(PACZKOMAT_B_GROSZE)}, największa ${formatGrosze(PACZKOMAT_C_GROSZE)}. Potwierdzę przed wysyłką.`,
        priceGrosze: 1699,
    },
    {
        id: "kurier",
        label: "Kurier",
        hint: `Dostawa pod wskazany adres. Największa paczka ${formatGrosze(KURIER_C_GROSZE)}, potwierdzę przed wysyłką.`,
        priceGrosze: 2099,
    },
] as const;

/** Jedno zdanie o największej paczce: regulamin, czat, sekcja dostawy. */
export const LARGEST_PARCEL_NOTE = `Największa paczka (gabaryt C): Paczkomat ${formatGrosze(PACZKOMAT_C_GROSZE)}, kurier ${formatGrosze(KURIER_C_GROSZE)}. Koszt potwierdzam przed wysyłką.`;
export const PACZKOMAT_FINDER_URL = "https://inpost.pl/znajdz-paczkomat";

export type FulfillmentId = (typeof FULFILLMENT_OPTIONS)[number]["id"];

export function fulfillmentOption(id: string) {
    return FULFILLMENT_OPTIONS.find((o) => o.id === id) ?? null;
}

export function fulfillmentLabel(id: string): string | null {
    return fulfillmentOption(id)?.label ?? null;
}

/** Koszt dostawy w groszach albo null dla nieznanej opcji. */
export function deliveryPriceGrosze(id: string): number | null {
    const o = fulfillmentOption(id);
    return o ? o.priceGrosze : null;
}

/** 1699 → „16,99 zł”, 0 → „0 zł”, 43900 → „439 zł”. */
export function formatGrosze(g: number): string {
    const zl = Math.floor(g / 100);
    const gr = g % 100;
    const zlStr = zl.toLocaleString("pl-PL").replace(/\u00a0/g, " ");
    return gr === 0 ? `${zlStr} zł` : `${zlStr},${String(gr).padStart(2, "0")} zł`;
}

const PACZKOMAT_RE = /^[A-Z]{3}\d{2,3}[A-Z]{0,3}$/i;

export function isValidPaczkomat(raw: unknown): boolean {
    return typeof raw === "string" && PACZKOMAT_RE.test(raw.trim());
}

export function normalizePaczkomat(raw: string): string {
    return raw.trim().toUpperCase();
}

export function isValidPostCode(raw: unknown): boolean {
    return typeof raw === "string" && /^\d{2}-\d{3}$/.test(raw.trim());
}

export type ShippingAddress = { street: string; postCode: string; city: string };

/** Dane dostawy zależne od opcji. Wspólne dla formularza i serwera. */
export type DeliveryInput = { paczkomat?: string; street?: string; postCode?: string; city?: string };
export type DeliveryErrors = Partial<Record<"paczkomat" | "street" | "postCode" | "city", string>>;

export function validateDelivery(fulfillment: string, d: DeliveryInput): DeliveryErrors {
    const e: DeliveryErrors = {};
    if (fulfillment === "paczkomat" && !isValidPaczkomat(d.paczkomat ?? "")) {
        e.paczkomat = "Podaj kod paczkomatu, np. RZE01M.";
    }
    if (fulfillment === "kurier") {
        if (!(d.street ?? "").trim()) e.street = "Podaj ulicę i numer.";
        if (!isValidPostCode(d.postCode ?? "")) e.postCode = "Kod pocztowy w formacie 35-001.";
        if (!(d.city ?? "").trim()) e.city = "Podaj miejscowość.";
    }
    return e;
}

// --- Płatność ---
// Paynow (mBank, decyzja 21.12.2026): po weryfikacji pliku link do płatności tworzy się w /lab/platnosci
// (src/lib/paynow.ts). Płatność od razu w koszyku dopiero, gdy cena nie wymaga sprawdzenia pliku.
export const PAYMENT_MODE: "link-po-weryfikacji" | "online" = "link-po-weryfikacji";

export const ORDER_STEPS = [
    "Sprawdzam plik i zamówienie",
    "Potwierdzam zamówienie i termin",
    "Wysyłam dane do przelewu",
    "Drukuję i przekazuję",
] as const;

/** Jedno zdanie o płatności: formularz na /druk, potwierdzenie, mail i sekcja dostawy. */
export const PAYMENT_NOTE = "Płacisz przelewem, dopiero po potwierdzeniu zamówienia i terminu.";

// --- Pliki ---
export const ORDER_FILE_MAX_BYTES = 25 * 1024 * 1024;
export const ORDER_FILE_MAX_COUNT = 5;
/** Ten sam prywatny bucket co strefa klienta; osobny katalog na zamówienia z /druk. */
export const ORDER_FILE_BUCKET = "pliki-klientow";
export const ORDER_FILE_PREFIX = "zamowienia-druk";

const EXT_MIME: Record<string, string[]> = {
    pdf: ["application/pdf"],
    png: ["image/png"],
    jpg: ["image/jpeg", "image/pjpeg"],
    jpeg: ["image/jpeg", "image/pjpeg"],
    tif: ["image/tiff"],
    tiff: ["image/tiff"],
};

export const ORDER_FILE_ACCEPT = ".pdf,.png,.jpg,.jpeg,.tif,.tiff,application/pdf,image/png,image/jpeg,image/tiff";

export function fileExtension(name: string): string {
    const m = /\.([a-z0-9]+)$/i.exec(name.trim());
    return m ? m[1].toLowerCase() : "";
}

/** null = plik w porządku, inaczej komunikat dla klienta. Pusty MIME przepuszczamy (część przeglądarek go nie podaje dla TIFF). */
export function orderFileError(name: string, size: number, mime: string): string | null {
    const ext = fileExtension(name);
    const allowed = EXT_MIME[ext];
    if (!allowed) return "Ten typ pliku nie przejdzie. Wyślij PDF, PNG, JPG albo TIFF.";
    if (mime && !allowed.includes(mime.toLowerCase())) return "Rozszerzenie nie zgadza się z typem pliku. Zapisz plik jeszcze raz jako PDF.";
    if (!Number.isFinite(size) || size <= 0) return "Plik jest pusty.";
    if (size > ORDER_FILE_MAX_BYTES) return "Plik ma ponad 25 MB. Wyślij go mailem przez WeTransfer albo link do Google Drive.";
    return null;
}

const ORDER_PATH_RE = new RegExp(
    `^${ORDER_FILE_PREFIX}/\\d{4}-\\d{2}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(pdf|png|jpg|jpeg|tif|tiff)$`
);

export function isOrderFilePath(path: unknown): path is string {
    return typeof path === "string" && ORDER_PATH_RE.test(path);
}

export function formatFileSize(n: number): string {
    if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
    return `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}

// --- Telefon i NIP ---

/** Polski numer (9 cyfr, z +48 albo bez) albo międzynarodowy z „+” (8–15 cyfr). */
export function isValidPhone(raw: unknown): boolean {
    if (typeof raw !== "string") return false;
    const s = raw.trim();
    if (!/^[+\d\s()-]{7,25}$/.test(s)) return false;
    const digits = s.replace(/\D/g, "");
    if (s.startsWith("+")) {
        if (digits.startsWith("48")) return digits.length === 11;
        return digits.length >= 8 && digits.length <= 15;
    }
    if (digits.startsWith("0048")) return digits.length === 13;
    return digits.length === 9;
}

export function normalizePhone(raw: string): string {
    const s = raw.trim();
    const digits = s.replace(/\D/g, "");
    if (!s.startsWith("+") && digits.length === 9) return `+48${digits}`;
    if (digits.startsWith("0048")) return `+${digits.slice(2)}`;
    return `+${digits}`;
}

const NIP_WEIGHTS = [6, 5, 7, 2, 3, 4, 5, 6, 7];

/** NIP: 10 cyfr, ostatnia to suma kontrolna. Myślniki, spacje i prefiks PL dozwolone. */
export function isValidNip(raw: unknown): boolean {
    if (typeof raw !== "string") return false;
    const digits = raw.trim().replace(/^PL/i, "").replace(/[\s-]/g, "");
    if (!/^\d{10}$/.test(digits)) return false;
    const sum = NIP_WEIGHTS.reduce((acc, w, i) => acc + w * Number(digits[i]), 0);
    const check = sum % 11;
    return check !== 10 && check === Number(digits[9]);
}

export function normalizeNip(raw: string): string {
    return raw.trim().replace(/^PL/i, "").replace(/[\s-]/g, "");
}

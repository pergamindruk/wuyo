// Gotowe układy napisów na ubrania, rysowane w przeglądarce do pliku PNG bez tła.
// Fonty strony (Syne, Goldman, Play) są na licencji OFL, więc wolno ich użyć w nadruku.

export type DesignField = { label: string; value: string; max: number };
export type TextTemplate = { id: string; name: string; fields: DesignField[]; draw: (p: Painter, texts: string[]) => void };

/** Szerokość pliku. 3000 px na 28 cm nadruku to około 270 dpi. */
const WIDTH = 3000;
const HEIGHT = 4200;
/** Najcieńszy element: około 1 mm, żeby folia go utrzymała. */
const RULE = 26;

type FontName = "syne" | "goldman" | "play";
const FONT_VAR: Record<FontName, [variable: string, weight: number]> = {
    syne: ["--font-syne", 800],
    goldman: ["--font-ava-meridian", 700],
    play: ["--font-play", 700],
};

class Painter {
    y = 0;
    constructor(readonly ctx: CanvasRenderingContext2D, readonly ink: string, readonly accent: string) {
        ctx.textBaseline = "alphabetic";
        ctx.lineJoin = "round";
    }

    private family(font: FontName): string {
        return getComputedStyle(document.body).getPropertyValue(FONT_VAR[font][0]) || "sans-serif";
    }

    font(font: FontName, px: number): string {
        return `${FONT_VAR[font][1]} ${px}px ${this.family(font)}`;
    }

    /** Napis rozciągnięty do szerokości `width`, ale nie wyższy niż `maxHeight`. */
    fit(text: string, font: FontName, width: number, maxHeight: number) {
        this.ctx.font = this.font(font, 200);
        const m = this.ctx.measureText(text || " ");
        const w = Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
        const h = Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
        const k = Math.min(width / w, maxHeight / h);
        return { px: 200 * k, w: w * k, h: h * k, left: m.actualBoundingBoxLeft * k, ascent: m.actualBoundingBoxAscent * k };
    }

    /** Rysuje wyśrodkowany napis od bieżącej wysokości i przesuwa ją w dół. */
    line(text: string, font: FontName, opt: { width?: number; maxHeight?: number; color?: string; gap?: number; outline?: boolean } = {}) {
        const f = this.fit(text, font, opt.width ?? WIDTH - 80, opt.maxHeight ?? 900);
        const x = (WIDTH - f.w) / 2 + f.left;
        this.ctx.font = this.font(font, f.px);
        if (opt.outline) {
            this.ctx.strokeStyle = opt.color ?? this.ink;
            this.ctx.lineWidth = RULE * 1.4;
            this.ctx.strokeText(text, x, this.y + f.ascent + RULE);
            this.y += f.h + RULE * 2 + (opt.gap ?? 110);
            return;
        }
        this.ctx.fillStyle = opt.color ?? this.ink;
        this.ctx.fillText(text, x, this.y + f.ascent);
        this.y += f.h + (opt.gap ?? 110);
    }

    rule(width: number, color = this.accent, height = RULE, gap = 110) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect((WIDTH - width) / 2, this.y, width, height);
        this.y += height + gap;
    }

    /** Pełna belka z napisem wyciętym na wylot, więc przez litery widać materiał. */
    knockout(text: string, font: FontName, height: number, color = this.ink, gap = 110) {
        const f = this.fit(text, font, WIDTH - 420, height * 0.6);
        const w = Math.max(f.w + 420, WIDTH * 0.6);
        const { ctx } = this;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect((WIDTH - w) / 2, this.y, w, height, height * 0.22);
        ctx.fill();
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.font = this.font(font, f.px);
        ctx.fillText(text, (WIDTH - f.w) / 2 + f.left, this.y + (height - f.h) / 2 + f.ascent);
        ctx.restore();
        this.y += height + gap;
    }

    /** Okrągły znak: napis po łuku u góry i na dole, w środku duży znak. */
    ring(top: string, middle: string, bottom: string) {
        const { ctx } = this;
        const r = WIDTH / 2 - RULE;
        const c = WIDTH / 2;
        ctx.strokeStyle = this.ink;
        ctx.lineWidth = RULE * 1.6;
        for (const radius of [r - RULE, r * 0.68]) {
            ctx.beginPath();
            ctx.arc(c, c, radius, 0, Math.PI * 2);
            ctx.stroke();
        }
        const arc = (text: string, up: boolean) => {
            let px = 330;
            const spacing = 1.1;
            const mid = r * 0.835;
            const angleOf = () => {
                ctx.font = this.font("goldman", px);
                return [...text].reduce((s, ch) => s + (ctx.measureText(ch).width * spacing) / mid, 0);
            };
            while (angleOf() > Math.PI * 0.86 && px > 90) px -= 10;
            const total = angleOf();
            const cap = ctx.measureText("H").actualBoundingBoxAscent;
            const letters = [...text];
            let a = up ? -Math.PI / 2 - total / 2 : Math.PI / 2 + total / 2;
            ctx.fillStyle = this.ink;
            ctx.textAlign = "center";
            for (const ch of letters) {
                const step = (ctx.measureText(ch).width * spacing) / mid;
                a += (up ? 1 : -1) * (step / 2);
                ctx.save();
                ctx.translate(c + Math.cos(a) * mid, c + Math.sin(a) * mid);
                ctx.rotate(up ? a + Math.PI / 2 : a - Math.PI / 2);
                ctx.fillText(ch, 0, cap / 2);
                ctx.restore();
                a += (up ? 1 : -1) * (step / 2);
            }
            ctx.textAlign = "start";
        };
        arc(top, true);
        arc(bottom, false);
        const f = this.fit(middle, "syne", r * 1.08, r * 0.62);
        ctx.font = this.font("syne", f.px);
        ctx.fillStyle = this.accent;
        ctx.fillText(middle, c - f.w / 2 + f.left, c - f.h / 2 + f.ascent);
        this.y = WIDTH;
    }
}

const up = (s: string) => s.toLocaleUpperCase("pl-PL");

export const TEXT_TEMPLATES: TextTemplate[] = [
    {
        id: "ekipa",
        name: "Ekipa",
        fields: [{ label: "Góra", value: "Ekipa", max: 22 }, { label: "Duży napis", value: "Panny Młodej", max: 18 }, { label: "Dół", value: "Rzeszów 2027", max: 24 }],
        draw: (p, [a, b, c]) => {
            if (a) p.line(up(a), "goldman", { width: 1500, maxHeight: 300, color: p.accent });
            if (b) p.line(up(b), "syne", { maxHeight: 1000 });
            p.rule(WIDTH - 80);
            if (c) p.line(up(c), "goldman", { width: 1900, maxHeight: 260 });
        },
    },
    {
        id: "numer",
        name: "Numer",
        fields: [{ label: "Imię albo ksywka", value: "Tomek", max: 14 }, { label: "Numer", value: "9", max: 3 }],
        draw: (p, [a, b]) => {
            if (a) p.line(up(a), "goldman", { width: 2700, maxHeight: 520, gap: 170 });
            if (b) p.line(b, "goldman", { width: 2700, maxHeight: 2300, color: p.accent });
        },
    },
    {
        id: "poziom",
        name: "Urodziny",
        fields: [{ label: "Góra", value: "Level", max: 14 }, { label: "Liczba", value: "18", max: 3 }, { label: "Belka", value: "Odblokowany", max: 18 }],
        draw: (p, [a, b, c]) => {
            if (a) p.line(up(a), "goldman", { width: 1900, maxHeight: 420, gap: 150 });
            if (b) p.line(b, "syne", { width: 2700, maxHeight: 1700, color: p.accent, gap: 170 });
            if (c) p.knockout(up(c), "goldman", 520);
        },
    },
    {
        id: "najlepszy",
        name: "Dla bliskich",
        fields: [{ label: "Góra", value: "Najlepsza", max: 18 }, { label: "Duży napis", value: "Mama", max: 14 }, { label: "Dół", value: "na świecie", max: 24 }],
        draw: (p, [a, b, c]) => {
            if (a) p.line(a, "syne", { width: 2200, maxHeight: 460 });
            if (b) p.line(up(b), "syne", { maxHeight: 1100, color: p.accent });
            if (c) p.line(c, "syne", { width: 2200, maxHeight: 420 });
        },
    },
    {
        id: "belka",
        name: "Belka",
        fields: [{ label: "Belka", value: "Szef grilla", max: 18 }, { label: "Dół", value: "nie przeszkadzać", max: 26 }],
        draw: (p, [a, b]) => {
            if (a) p.knockout(up(a), "syne", 900, p.ink, 150);
            if (b) p.line(up(b), "goldman", { width: 2700, maxHeight: 300, color: p.accent });
        },
    },
    {
        id: "znak",
        name: "Okrągły znak",
        fields: [{ label: "Napis u góry", value: "Drużyna z podwórka", max: 24 }, { label: "Środek", value: "KS", max: 6 }, { label: "Napis na dole", value: "od 2012", max: 20 }],
        draw: (p, [a, b, c]) => p.ring(up(a), up(b), up(c)),
    },
];

export const ACCENTS = [
    { id: "zloty", label: "Żółty", hex: "#ffd21f" },
    { id: "czerwony", label: "Czerwony", hex: "#e5352b" },
    { id: "niebieski", label: "Niebieski", hex: "#2f7de1" },
    { id: "zielony", label: "Zielony", hex: "#2f9e5b" },
    { id: "napis", label: "Jak napis", hex: "" },
] as const;

/** Napis jasny na ciemnym ubraniu i odwrotnie. */
export function inkFor(lightGarment: boolean): string {
    return lightGarment ? "#161615" : "#ffffff";
}

/** Rysuje układ i przycina plik do napisu. null = przeglądarka nie ma canvas albo wszystkie pola są puste. */
export async function drawDesign(template: TextTemplate, texts: string[], ink: string, accent: string): Promise<HTMLCanvasElement | null> {
    const clean = template.fields.map((f, i) => (texts[i] ?? "").replace(/\s+/g, " ").trim().slice(0, f.max));
    if (clean.every((t) => !t)) return null;
    const canvas = document.createElement("canvas");
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const p = new Painter(ctx, ink, accent || ink);
    // Bez tego pierwszy rysunek powstałby zastępczym krojem.
    await Promise.all((Object.keys(FONT_VAR) as FontName[]).map((f) => document.fonts.load(p.font(f, 100), "Ążź18")));
    template.draw(p, clean);

    const { data } = ctx.getImageData(0, 0, WIDTH, HEIGHT);
    let [x0, y0, x1, y1] = [WIDTH, HEIGHT, -1, -1];
    for (let y = 0; y < HEIGHT; y += 2) {
        for (let x = 0; x < WIDTH; x += 2) {
            if (data[(y * WIDTH + x) * 4 + 3] === 0) continue;
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            y1 = y;
        }
    }
    if (x1 < 0) return null;
    x0 = Math.max(0, x0 - 4);
    y0 = Math.max(0, y0 - 4);
    const out = document.createElement("canvas");
    out.width = Math.min(WIDTH, x1 + 6) - x0;
    out.height = Math.min(HEIGHT, y1 + 6) - y0;
    out.getContext("2d")?.drawImage(canvas, -x0, -y0);
    return out;
}

export function canvasToFile(canvas: HTMLCanvasElement, name: string): Promise<File> {
    return new Promise((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(new File([b], name, { type: "image/png" })) : reject(new Error("Nie udało się zapisać wzoru."))), "image/png")
    );
}

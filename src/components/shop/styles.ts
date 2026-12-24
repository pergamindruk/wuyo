// Wspólne klasy sklepu. W src/components, bo tylko stąd Tailwind czyta nazwy klas.

const BTN = "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-7 text-center text-[15px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export const btnPrimary = `${BTN} bg-gold text-navy-dark hover:bg-gold-light`;
export const btnGhost = `${BTN} border border-shop-line bg-shop-raised text-white hover:border-gold/60 hover:text-gold`;
export const card = "rounded-[28px] border border-shop-line bg-shop-card";
export const wrap = "mx-auto w-full max-w-[1180px] px-4 sm:px-6";
export const kicker = "text-xs font-bold uppercase tracking-[0.14em] text-gold";
export const h1 = "font-heading text-[30px] font-extrabold leading-[1.12] text-white sm:text-[42px]";
export const h2 = "font-heading text-[24px] font-extrabold leading-tight text-white sm:text-[32px]";
export const textLink = "font-bold text-gold underline decoration-gold/40 underline-offset-4 hover:decoration-gold";
export const input =
    "w-full min-h-[52px] rounded-2xl border bg-shop-bg px-4 text-base text-white placeholder:text-shop-mute/80 focus:border-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/40";
export const badge = "inline-flex items-center rounded-full border border-gold/30 bg-[#29260f] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-gold";

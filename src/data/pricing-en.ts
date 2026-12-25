// Angielska wersja widełek z data/pricing.ts dla /en/pricing. KWOTY 1:1 z pricing.ts (źródło: CENNIK.md).
// Zmiana ceny = zmiana w pricing.ts, tutaj i w CENNIK.md.
// Abonamenty opieki wycofane 21.12.2026, tak jak w wersji polskiej.

import { CARD } from "@/data/price-tokens";
import { NEXT_PRINT_DISCOUNT_FROM_GROSZE, NEXT_PRINT_DISCOUNT_PERCENT } from "@/lib/shop/config";
import type { PriceRangeGroup } from "@/data/pricing";

export const priceRangesEn: PriceRangeGroup[] = [
    {
        title: "Design",
        note: "Design only, print priced separately. Have a ready logo, photos and text? That's layout, not design, and it's cheaper.",
        items: [
            { name: "Logo and brand identity", price: "1,299 – 1,699 PLN" },
            { name: "Print materials (business card, flyer, poster, menu)", price: "199 – 599 PLN" },
            { name: "Outdoor advertising design (banner, roll-up, sign)", price: "409 – 809 PLN" },
            { name: "Banner layout from your complete materials", price: "from 329 PLN" },
            { name: "Packaging and labels", price: "from 229 PLN" },
            { name: "Social media graphics", price: "119 – 1,669 PLN" },
            { name: "Layout from your ready materials", price: "from 249 PLN" },
        ],
    },
    {
        title: "Print and stationery",
        note: `Print only from a ready file. With design: business cards from ${CARD.d50} PLN (100 for ${CARD.d100} PLN), flyers from 519 PLN, stickers from 279 PLN. On orders from ${NEXT_PRINT_DISCOUNT_FROM_GROSZE / 100} PLN each additional print product is ${NEXT_PRINT_DISCOUNT_PERCENT}% off, packages excluded.`,
        items: [
            { name: "Laminated business cards, print only (50 – 1000 pcs)", price: `${CARD.f50} – ${CARD.s1000} PLN` },
            { name: "A5 flyers, print only (50 – 300 pcs)", price: "149 – 449 PLN" },
            { name: "Stickers and labels, print only (50 – 200 pcs)", price: "119 – 289 PLN" },
            { name: "Vouchers, magnets, envelopes", price: "89 – 469 PLN" },
            { name: "Posters", price: "from 39 PLN / pc" },
        ],
    },
    {
        title: "Printed apparel",
        note: "DTF, full colour, no minimum: from a single piece.",
        items: [
            { name: "T-shirts", price: "60 – 99 PLN / pc" },
            { name: "Hoodies", price: "170 – 249 PLN / pc" },
            { name: "Printing on your own clothes", price: "from 59 PLN" },
        ],
    },
    {
        title: "Websites",
        note: "Next.js, local SEO, polished mobile version. Domain and hosting for the first year included. After that, domain and hosting renewal at cost, small changes quoted separately. No subscription.",
        items: [
            { name: "Landing page / one-page", price: "from 2,699 PLN" },
            { name: "Business website up to 5 pages", price: "3,999 PLN" },
            { name: "Online shop", price: "from 8,489 PLN" },
        ],
    },
];

export const faqsEn = [
    { question: "How much will it all cost?", answer: "I put my cards on the table. The pricing page has packages with specific prices and ranges for individual services, so you know the ballpark straight away. Tell me what you need and I'll give you an exact figure before work starts." },
    { question: "How does payment work?", answer: "Usually we split it in half: a 50% deposit before I open the design software, and 50% at the finish line, when you're smiling at the finished materials." },
    { question: "What if I don't like the design?", answer: "Before I start designing, we do a solid brief where I ask you about everything. That way I know what you need. After the design there are rounds of revisions to polish it, and I keep working until you're happy." },
    { question: "What if the print shop sends the file back with comments?", answer: "I fix it at my own cost. Preparing the file correctly is my job: scale, bleed, colours, resolution. This doesn't cover content changes after you approve the design, as that is new work." },
    { question: "Do I get editable / source files?", answer: "Of course. You're the boss and you pay for the design, so it's yours. I hand over all production packages, backgrounds, fonts, instructions and full vectors." },
    { question: "How long does a website usually take?", answer: "I confirm the deadline once we agree the scope. A lot depends on how fast you send content and photos and give feedback." },
    { question: "How will I know what stage my project is at?", answer: "You get your own client panel with a link where you can follow progress live, from the brief through design and revisions to final handover. Like tracking a parcel, except it actually works." },
];

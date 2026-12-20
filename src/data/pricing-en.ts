// Angielska wersja data/pricing.ts dla /en/pricing. KWOTY 1:1 z pricing.ts (źródło: CENNIK.md).
// Zmiana ceny = zmiana w pricing.ts, tutaj i w CENNIK.md.
// Nazwy pakietów zostają polskie (to nazwy produktów) — po nich formularz rozpoznaje pakiet.

import type { PriceRangeGroup, PricingCardData, PricingGroupData } from "@/data/pricing";

export const sectionHeaderEn = {
    eyebrow: "Care after launch",
    title: "Ongoing website care and Google visibility",
    subtitle: "Your site stays online, secure and visible in Google. You pay monthly, no yearly contract. Prices are final, what you pay.",
};

export const aLaCarteEn = {
    siteFrom: "2,449 PLN",
    logoFrom: "1,099 PLN",
};

export const perksEn = [
    { title: "Public prices", desc: "You know what you'll pay before you even call." },
    { title: "Custom-made websites", desc: "Not assembled from a ready-made template." },
    { title: "Local in Rzeszów", desc: "We can meet in person, not just by email." },
    { title: "Ongoing care after launch", desc: "You're not left alone with your website." },
];

export const pricingFaqsEn = [
    { q: "How does payment work?", a: "A deposit to start, the rest after you approve the design. Subscriptions are paid upfront for each month." },
    { q: "Who owns the design?", a: "Once paid, I hand over full copyright and the source files. The design is yours." },
    { q: "How many revisions are included?", a: "Revisions to the chosen concept are included: we work until you approve." },
    { q: "How much is just a website or just a logo?", a: "A custom website from 2,449 PLN, a logo from 1,099 PLN. The logo and the website are quoted separately." },
    { q: "Can I cancel the subscription?", a: "Yes, at any time with one month's notice. No yearly commitment." },
];

export const finalCtaEn = {
    title: "Not sure which plan to pick?",
    text: "Tell me in two sentences what you do and I'll reply with the scope that makes sense and a price. No obligation.",
    button: "Ask for a quote",
};

const monthly: PricingCardData[] = [
    {
        eyebrow: "You already have a website and want peace of mind",
        name: "Opieka Strony",
        tagline: "Your website just works, and you don't have to think about it.",
        price: "249 PLN",
        priceSuffix: "/ month",
        features: [
            "Website online non-stop (server included)",
            "I keep your domain from expiring",
            "Backups: if something breaks, I restore it",
            "Protection from break-ins and uptime checks",
            "1 hour of small changes a month (e.g. new opening hours, phone number)",
        ],
        delivery: "Reply within 48h",
        cta: "Look after my site",
        highlighted: false,
    },
    {
        eyebrow: "You want customers to find you and call",
        name: "Widoczność i Opieka",
        tagline: "Website care + visibility in Google when someone searches for a business like yours.",
        price: "849 PLN",
        priceSuffix: "/ month",
        features: [
            "Everything in Opieka Strony (site online and protected)",
            "I run your Google Business Profile and Maps listing",
            "I help collect reviews and reply to them for you",
            "5–6 ready graphics / posts a month",
            "A short monthly summary: what I did and what it achieved",
        ],
        delivery: "Reply within 48h",
        cta: "I want to be visible",
        highlighted: true,
        badge: "Most popular",
    },
    {
        eyebrow: "You need graphics every week, not every six months",
        name: "Stały Opiekun",
        tagline: "A designer and marketing on tap, without hiring anyone or waiting in a queue.",
        price: "1,589 PLN",
        priceSuffix: "/ month",
        features: [
            "Everything in Widoczność i Opieka",
            "Unlimited graphics: posts, banners, flyers, offers",
            "I run your social media, not just design for it",
            "You jump the queue: your work comes first",
            "A monthly call: what works, what we change",
        ],
        delivery: "Reply within 48h, priority",
        cta: "Start the subscription",
        highlighted: false,
    },
];

export const pricingGroupsEn: PricingGroupData[] = [
    { id: "abonament", tabLabel: "Monthly subscription", heading: "Three levels of care", subheading: "Choose once, it works every month. Cancel any time with one month's notice.", cards: monthly },
];

export const priceRangesEn: PriceRangeGroup[] = [
    {
        title: "Design",
        note: "Design only, print priced separately. Have a ready logo, photos and text? That's layout, not design, and it's cheaper.",
        items: [
            { name: "Logo and brand identity", price: "1,099 – 1,469 PLN" },
            { name: "Print materials (business card, flyer, poster, menu)", price: "199 – 599 PLN" },
            { name: "Outdoor advertising (banner, roll-up, sign)", price: "329 – 809 PLN" },
            { name: "Packaging and labels", price: "from 229 PLN" },
            { name: "Social media graphics", price: "119 – 1,669 PLN" },
            { name: "Layout from your ready materials", price: "from 249 PLN" },
        ],
    },
    {
        title: "Print and stationery",
        note: "Print only from a ready file. With design: business cards from 369 PLN, flyers from 519 PLN, stickers from 279 PLN. Order 2+ products and each additional one is 15% off.",
        items: [
            { name: "Business cards, print only (50 – 300 pcs)", price: "129 – 369 PLN" },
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
        note: "Next.js, local SEO, polished mobile version. Domain and hosting for the first year included.",
        items: [
            { name: "Landing page / one-page", price: "from 2,449 PLN" },
            { name: "Business website up to 5 pages", price: "3,679 PLN" },
            { name: "Online shop", price: "from 8,489 PLN" },
            { name: "Monthly care", price: "249 – 1,589 PLN / month" },
        ],
    },
];

export const faqsEn = [
    { question: "How much will it all cost?", answer: "I put my cards on the table. The pricing page has packages with specific prices and ranges for individual services, so you know the ballpark straight away. Tell me what you need and I'll give you an exact figure before work starts." },
    { question: "How does payment work?", answer: "Usually we split it in half: a 50% deposit before I open the design software, and 50% at the finish line, when you're smiling at the finished materials." },
    { question: "What if I don't like the design?", answer: "Before I start designing, we do a solid brief where I ask you about everything. That way I know what you need. After the design there are rounds of revisions to polish it, and I keep working until you're happy." },
    { question: "What if the print shop sends the file back with comments?", answer: "I fix it at my own cost. Preparing the file correctly is my job: scale, bleed, colours, resolution. This doesn't cover content changes after you approve the design, as that is new work." },
    { question: "Do I get editable / source files?", answer: "Of course. You're the boss and you pay for the design, so it's yours. I hand over all production packages, backgrounds, fonts, instructions and full vectors." },
    { question: "How long does a website usually take?", answer: "A one-page site is quick: 7–14 working days from collecting the materials. A lot depends on how fast you send content and photos and give feedback." },
    { question: "How will I know what stage my project is at?", answer: "You get your own client panel with a link where you can follow progress live, from the brief through design and revisions to final handover. Like tracking a parcel, except it actually works." },
];

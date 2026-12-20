import bundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = bundleAnalyzer({
    enabled: process.env.ANALYZE === "true",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
    experimental: {
        optimizePackageImports: ["lucide-react", "framer-motion"],
    },
    images: {
        formats: ["image/avif", "image/webp"],
        // 90 dla realizacji (portfolio ma wyglądać ostro), 75 domyślnie dla reszty.
        qualities: [75, 90],
        remotePatterns: [
            {
                protocol: "https",
                hostname: "images.unsplash.com",
            },
            {
                // Zdjęcia autorów opinii z profilu firmy w Google
                protocol: "https",
                hostname: "lh3.googleusercontent.com",
            },
        ],
    },
    reactStrictMode: true,
    // Bez nagłówka X-Powered-By: Next.js (audyt 20.12.2026, nic nie daje, zdradza stack).
    poweredByHeader: false,
    // Pliki do pobrania leżą poza public; trasa z linku w mailu czyta je z dysku.
    outputFileTracingIncludes: {
        "/api/pobierz/[token]": ["./pliki-do-pobrania/**"],
    },
    async redirects() {
        return [
            // Stary bezpośredni link do PDF (zaindeksowany w Google) prowadzi teraz do formularza.
            { source: "/pobierz/brief-dla-projektanta-wuyo.pdf", destination: "/pobierz/brief-dla-projektanta", permanent: true },
        ];
    },
    async headers() {
        return [
            {
                source: "/(.*)",
                headers: [
                    // Ochrona przed Clickjackingiem
                    {
                        key: "X-Frame-Options",
                        value: "SAMEORIGIN",
                    },
                    // Zapobiega sniffowaniu typów MIME
                    {
                        key: "X-Content-Type-Options",
                        value: "nosniff",
                    },
                    // Polityka Referrer – nie ujawnia pełnego URL-a do zewnętrznych serwisów
                    {
                        key: "Referrer-Policy",
                        value: "strict-origin-when-cross-origin",
                    },
                    // Permisions Policy – wyłącza zbędne API przeglądarki
                    {
                        key: "Permissions-Policy",
                        value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
                    },
                    // HSTS dla HTTPS (aktywny po przejściu na produkcję z SSL)
                    {
                        key: "Strict-Transport-Security",
                        value: "max-age=63072000; includeSubDomains; preload",
                    },
                    // Content Security Policy – zezwala na Google Fonts, blokuje nieznane skrypty.
                    // connect-src musi obejmować *.google-analytics.com, bo GA4 wysyła zdarzenia
                    // z Unii na region1.google-analytics.com, oraz googletagmanager.com, skąd tag
                    // dociąga swój skrypt docelowy. Bez tych dwóch wpisów przeglądarka blokowała
                    // każde zdarzenie GA4 i Piksela Meta.
                    {
                        key: "Content-Security-Policy",
                        value: [
                            "default-src 'self'",
                            "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net",
                            "style-src 'self' 'unsafe-inline'",
                            "font-src 'self'",
                            "img-src 'self' data: blob: https:",
                            // api.pwnedpasswords.com — sprawdzanie, czy nowe hasło do /lab
                            // nie jest w bazach wycieków. Leci tam tylko pięć pierwszych
                            // znaków skrótu SHA-1, nigdy samo hasło.
                            "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.g.doubleclick.net https://www.facebook.com https://generativelanguage.googleapis.com https://connect.mailerlite.com https://graph.facebook.com https://api.instagram.com https://*.supabase.co https://vercel.com https://api.pwnedpasswords.com",
                            "frame-src 'self' https://www.google.com",
                        ].join("; "),
                    },
                ],
            },
        ];
    },
};

export default withBundleAnalyzer(nextConfig);

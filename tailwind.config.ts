import type { Config } from "tailwindcss";

const config: Config = {
	darkMode: ["class"],
	content: [
		"./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/components/**/*.{js,ts,jsx,tsx,mdx}",
		"./src/app/**/*.{js,ts,jsx,tsx,mdx}",
	],
	theme: {
		extend: {
			colors: {
				navy: {
					DEFAULT: '#1c1b17',
					light: '#262520',
					dark: '#141310'
				},
				gold: {
					DEFAULT: '#ffeb52',
					dark: '#e5d34a',
					light: '#fff07d'
				},
				// Sklep (/sklep): prawie czarne tło, karty i cienkie oliwkowe linie
				shop: {
					bg: '#0b0b09',
					card: '#151512',
					raised: '#1d1c17',
					line: '#36331f',
					text: '#c9c7bd',
					mute: '#9c9a8e'
				},
				accent: {
					blue: '#4361ee',
					purple: '#7b2ff7',
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				chart: {
					'1': 'hsl(var(--chart-1))',
					'2': 'hsl(var(--chart-2))',
					'3': 'hsl(var(--chart-3))',
					'4': 'hsl(var(--chart-4))',
					'5': 'hsl(var(--chart-5))'
				}
			},
			fontFamily: {
				sans: [
					'var(--font-copy)',
					'var(--font-inter)',
					'sans-serif'
				],
				heading: [
					'var(--font-syne)'
				],
				'cs-harley': [
					'var(--font-cs-harley)',
					'var(--font-syne)',
					'sans-serif'
				]
			},
			borderRadius: {
				'2xl': '1rem',
				'3xl': '1.5rem',
				'4xl': '2rem',
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			boxShadow: {
				'glow-gold': '0 20px 60px -10px rgba(255,235,82,0.3), 0 8px 25px -5px rgba(255,235,82,0.15)',
				'glow-blue': '0 0 80px 20px rgba(255,235,82,0.15)',
				'card': '0 4px 30px rgba(0,0,0,0.3)'
			},
			animation: {
				'fade-in-up': 'fadeInUp 0.8s ease-out forwards',
				spotlight: 'spotlight 2s ease .75s 1 forwards',
				shimmer: "shimmer 8s infinite",
			},
			keyframes: {
				'trusted-scroll': {
					'0%': { transform: 'translateX(0)' },
					'100%': { transform: 'translateX(-50%)' },
				},
				fadeInUp: {
					'0%': {
						opacity: '0',
						transform: 'translateY(30px)'
					},
					'100%': {
						opacity: '1',
						transform: 'translateY(0)'
					}
				},
				spotlight: {
					'0%': {
						opacity: '0',
						transform: 'translate(-72%, -62%) scale(0.5)'
					},
					'100%': {
						opacity: '1',
						transform: 'translate(-50%,-40%) scale(1)'
					}
				},
				shimmer: {
					"0%, 90%, 100%": {
						"background-position": "calc(-100% - var(--shimmer-width)) 0",
					},
					"30%, 60%": {
						"background-position": "calc(100% + var(--shimmer-width)) 0",
					},
				},
			}
		}
	},
	plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
};
export default config;

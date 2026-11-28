import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
  	extend: {
  		colors: {
  			// Dark theme: forge-black is now the primary ink (light) and foundry-white the page ground (dark).
  			'forge-black': '#F3F2F7',
  			'foundry-white': '#0C0B12',
  			surface: { DEFAULT: '#15131F', raised: '#1C1928', deep: '#100E18' },
  			line: { DEFAULT: '#2A2738', soft: '#221F30', strong: '#3A3354' },
  			ink: { DEFAULT: '#F3F2F7', soft: '#DCD9E8', muted: '#B7B4C6', dim: '#9C99AF' },
  			lilac: '#C4B5FD',
  			signal: '#4ADE80',
  			'forge-blue': '#7AA7FF',
  			'flow-purple': '#A78BFA',
  			'brand-violet': '#7C3AED',
			'project-management': {
				bg: '#211A3A',
				text: '#C4B5FD',
				dot: '#A78BFA',
			},
			'knowledge-management': {
				bg: '#13203A',
				text: '#9DC3FF',
				dot: '#7AA7FF',
			},
			productivity: {
				bg: '#0F2A22',
				text: '#7EE2B8',
				dot: '#34D399',
			},
			operations: {
				bg: '#2B2213',
				text: '#F5C27A',
				dot: '#F5C27A',
			},
			automation: {
				bg: '#2E1A12',
				text: '#FDBA8C',
				dot: '#FB923C',
			},
			'ai-agents': {
				bg: '#2E1520',
				text: '#F2A0BD',
				dot: '#F2A0BD',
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
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: 'hsl(var(--destructive))',
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		backgroundImage: {
			'brand-gradient':
				'linear-gradient(135deg, #7C3AED 0%, #2563EB 100%)',
		},
		fontFamily: {
			sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
			display: ['"Space Grotesk Variable"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
			mono: ['"JetBrains Mono Variable"', '"JetBrains Mono"', 'ui-monospace', 'monospace'],
		},
		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;

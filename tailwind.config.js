/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
        "./app/**/*.{ts,tsx}",
        "./components/**/*.{ts,tsx}",
        "./lib/**/*.{ts,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                card: "hsl(var(--card))",
                "card-foreground": "hsl(var(--card-foreground))",
                primary: "hsl(var(--primary))",
                "primary-foreground": "hsl(var(--primary-foreground))",
                secondary: "hsl(var(--secondary))",
                "secondary-foreground": "hsl(var(--secondary-foreground))",
                muted: "hsl(var(--muted))",
                "muted-foreground": "hsl(var(--muted-foreground))",
                accent: "hsl(var(--accent))",
                "accent-foreground": "hsl(var(--accent-foreground))",
                destructive: "hsl(var(--destructive))",
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                // ClipForge brand
                forge: {
                    50: "hsl(258, 100%, 97%)",
                    100: "hsl(258, 100%, 93%)",
                    400: "hsl(258, 90%, 66%)",
                    500: "hsl(258, 85%, 57%)",
                    600: "hsl(258, 80%, 48%)",
                    900: "hsl(258, 70%, 15%)",
                },
                neon: {
                    purple: "hsl(265, 100%, 70%)",
                    pink: "hsl(320, 100%, 65%)",
                    cyan: "hsl(185, 100%, 55%)",
                },
            },
            fontFamily: {
                sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
                mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "forge-gradient":
                    "linear-gradient(135deg, hsl(258,85%,57%) 0%, hsl(320,100%,65%) 100%)",
                "dark-mesh":
                    "radial-gradient(ellipse at 20% 50%, hsl(258,85%,57%,0.15) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, hsl(320,100%,65%,0.1) 0%, transparent 50%)",
            },
            animation: {
                "fade-in": "fadeIn 0.5s ease-in-out",
                "slide-up": "slideUp 0.4s ease-out",
                "pulse-glow": "pulseGlow 2s ease-in-out infinite",
                float: "float 3s ease-in-out infinite",
                shimmer: "shimmer 2s linear infinite",
            },
            keyframes: {
                fadeIn: {
                    "0%": { opacity: "0" },
                    "100%": { opacity: "1" },
                },
                slideUp: {
                    "0%": { opacity: "0", transform: "translateY(20px)" },
                    "100%": { opacity: "1", transform: "translateY(0)" },
                },
                pulseGlow: {
                    "0%, 100%": { boxShadow: "0 0 20px hsl(258,85%,57%,0.3)" },
                    "50%": { boxShadow: "0 0 40px hsl(258,85%,57%,0.6)" },
                },
                float: {
                    "0%, 100%": { transform: "translateY(0)" },
                    "50%": { transform: "translateY(-10px)" },
                },
                shimmer: {
                    "0%": { backgroundPosition: "-200% 0" },
                    "100%": { backgroundPosition: "200% 0" },
                },
            },
        },
    },
    plugins: [require("@tailwindcss/typography")],
};

import tailwindcssAnimate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        "phone": "32px",
        "card-main": "24px",
        "card-inner": "20px",
        "image": "16px",
      },
      colors: {
        navy: {
          900: "#0B2A6F",
          700: "#123DA0",
          100: "#E0E8FF",
        },
        cream: {
          DEFAULT: "#FFF8E7",
          card: "#FEF3D5",
          light: "#FFFDF7",
        },
        ink: {
          DEFAULT: "#121826",
          secondary: "#6B7280",
          tertiary: "#9CA3AF",
        },
        accent: {
          lime: "#D6FF57",
          orange: "#FF7A3D",
          turquoise: "#2EC4B6",
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        ocean: {
          start: "#8FC3E8",
          end: "#5AA2D8",
        },
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))"
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))"
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))"
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))"
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))"
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))"
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      boxShadow: {
        "card": "0 12px 32px rgba(11,42,111,0.08), 0 2px 8px rgba(0,0,0,0.04)",
        "button": "0 12px 24px rgba(11,42,111,0.22), 0 4px 8px rgba(11,42,111,0.15)",
        "float": "0 20px 40px rgba(0,0,0,0.10), 0 8px 16px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)",
        "float-strong": "0 24px 48px rgba(0,0,0,0.14), 0 12px 24px rgba(0,0,0,0.08)",
        "phone": "0 32px 64px rgba(11,42,111,0.18), 0 12px 24px rgba(0,0,0,0.08)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" }
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" }
        }
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out"
      }
    }
  },
  plugins: [tailwindcssAnimate]
};

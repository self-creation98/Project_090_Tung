/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    // ─── Typography ───
    fontFamily: {
      sans: [
        "Inter",
        "system-ui",
        "-apple-system",
        "BlinkMacSystemFont",
        "Segoe UI",
        "Roboto",
        "sans-serif",
      ],
      mono: ["JetBrains Mono", "Fira Code", "monospace"],
    },
    fontSize: {
      "2xs": ["calc(0.625rem * var(--text-scale, 1))", { lineHeight: "0.875rem" }],   // 10px
      xs: ["calc(0.75rem * var(--text-scale, 1))", { lineHeight: "1rem" }],            // 12px
      sm: ["calc(0.8125rem * var(--text-scale, 1))", { lineHeight: "1.25rem" }],       // 13px
      base: ["calc(0.875rem * var(--text-scale, 1))", { lineHeight: "1.375rem" }],     // 14px — default body
      md: ["calc(0.9375rem * var(--text-scale, 1))", { lineHeight: "1.5rem" }],        // 15px
      lg: ["calc(1.0625rem * var(--text-scale, 1))", { lineHeight: "1.625rem" }],      // 17px
      xl: ["calc(1.25rem * var(--text-scale, 1))", { lineHeight: "1.75rem" }],         // 20px — h3
      "2xl": ["calc(1.5rem * var(--text-scale, 1))", { lineHeight: "2rem" }],          // 24px — h2
      "3xl": ["calc(1.875rem * var(--text-scale, 1))", { lineHeight: "2.25rem" }],     // 30px — h1
      "4xl": ["calc(2.25rem * var(--text-scale, 1))", { lineHeight: "2.5rem" }],       // 36px — hero
    },

    extend: {
      // ─── Color Tokens ───
      colors: {
        // Primary — Blue (Stripe-inspired)
        primary: {
          50: "#f0f4ff",
          100: "#e0e9ff",
          200: "#c7d6fe",
          300: "#a4bbfd",
          400: "#7c97fa",
          500: "#5b73f5",   // default
          600: "#4455ea",
          700: "#3643d6",
          800: "#2d38ad",
          900: "#2a3389",
          950: "#1c2054",
        },

        // Neutral — Cool gray (Linear-inspired)
        neutral: {
          25: "#fcfcfd",
          50: "#f8f9fb",
          100: "#f1f3f5",
          150: "#eceef2",
          200: "#e2e5ea",
          300: "#cdd1d9",
          400: "#9ea5b4",
          500: "#6e7787",
          600: "#515b6b",
          700: "#3d4654",
          800: "#2c3340",
          900: "#1d222b",
          950: "#111318",
        },

        // Success — Green
        success: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",  // default
          600: "#059669",
          700: "#047857",
          800: "#065f46",
          900: "#064e3b",
        },

        // Warning — Amber
        warning: {
          50: "#fffbeb",
          100: "#fef3c7",
          200: "#fde68a",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#f59e0b",  // default
          600: "#d97706",
          700: "#b45309",
          800: "#92400e",
          900: "#78350f",
        },

        // Danger — Red
        danger: {
          50: "#fef2f2",
          100: "#fee2e2",
          200: "#fecaca",
          300: "#fca5a5",
          400: "#f87171",
          500: "#ef4444",  // default
          600: "#dc2626",
          700: "#b91c1c",
          800: "#991b1b",
          900: "#7f1d1d",
        },

        // AI Accent — Purple/Indigo (used sparingly for AI elements only)
        ai: {
          50: "#f5f3ff",
          100: "#ede9fe",
          200: "#ddd6fe",
          300: "#c4b5fd",
          400: "#a78bfa",
          500: "#8b5cf6",  // default
          600: "#7c3aed",
          700: "#6d28d9",
          800: "#5b21b6",
          900: "#4c1d95",
        },
      },

      // ─── Spacing (4px base scale) ───
      spacing: {
        0.5: "2px",
        1: "4px",
        1.5: "6px",
        2: "8px",
        2.5: "10px",
        3: "12px",
        3.5: "14px",
        4: "16px",
        5: "20px",
        6: "24px",
        7: "28px",
        8: "32px",
        9: "36px",
        10: "40px",
        11: "44px",
        12: "48px",
        14: "56px",
        16: "64px",
        18: "72px",
        20: "80px",
      },

      // ─── Border Radius ───
      borderRadius: {
        none: "0px",
        sm: "4px",
        DEFAULT: "6px",
        md: "8px",
        lg: "10px",
        xl: "12px",
        "2xl": "16px",
        full: "9999px",
      },

      // ─── Box Shadow ───
      boxShadow: {
        // Subtle elevation layers (Stripe-style)
        xs: "0 1px 2px 0 rgba(0, 0, 0, 0.03)",
        sm: "0 1px 3px 0 rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.03)",
        DEFAULT: "0 2px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.03)",
        md: "0 4px 12px -2px rgba(0, 0, 0, 0.06), 0 2px 6px -2px rgba(0, 0, 0, 0.04)",
        lg: "0 8px 24px -4px rgba(0, 0, 0, 0.08), 0 4px 10px -4px rgba(0, 0, 0, 0.04)",
        xl: "0 16px 48px -8px rgba(0, 0, 0, 0.10), 0 8px 16px -4px rgba(0, 0, 0, 0.04)",
        // Focused/interactive
        "ring-primary": "0 0 0 3px rgba(91, 115, 245, 0.12)",
        "ring-danger": "0 0 0 3px rgba(239, 68, 68, 0.12)",
        "ring-ai": "0 0 0 3px rgba(139, 92, 246, 0.12)",
        // Card highlights
        "card-hover": "0 6px 16px -4px rgba(0, 0, 0, 0.08), 0 2px 6px -2px rgba(0, 0, 0, 0.04)",
        "card-ai": "0 4px 16px -2px rgba(139, 92, 246, 0.10), 0 2px 6px -2px rgba(139, 92, 246, 0.06)",
      },

      // ─── Animations ───
      keyframes: {
        fadeIn: {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          from: { opacity: "0", transform: "translateX(-8px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          from: { backgroundPosition: "-200% 0" },
          to: { backgroundPosition: "200% 0" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-in": "slideIn 0.15s ease-out",
        shimmer: "shimmer 2s ease-in-out infinite",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};

import {heroui} from "@heroui/theme"
import { drRafaelBrazTheme } from "./config/theme"

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-galano-grotesque)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)"],
        'handel-gothic': ["var(--font-handel-gothic)", "system-ui", "sans-serif"],
        'galano-grotesque': ["var(--font-galano-grotesque)", "system-ui", "sans-serif"],
        // Aliases para compatibilidade  
        heading: ["var(--font-handel-gothic)", "system-ui", "sans-serif"], // Audiowide para títulos principais
        body: ["var(--font-galano-grotesque)", "system-ui", "sans-serif"], // Space Grotesk para textos corridos
        // Aliases de compatibilidade com código existente
        montserrat: ["var(--font-handel-gothic)", "system-ui", "sans-serif"],
        lato: ["var(--font-galano-grotesque)", "system-ui", "sans-serif"],
      },
      colors: {
        // Cores da marca Dr. Rafael Braz (conforme manual oficial 2024)
        'brand-primary': '#246C76',    // Verde-azulado principal - CMYK: C85 M44 Y45 K15 / HEX: #246C76
        'brand-secondary': '#118DCD',  // Azul médico - CMYK: C79 M33 Y0 K0 / HEX: #118DCD
        'brand-accent': '#33C3F2',     // Azul claro - CMYK: C63 M1 Y0 K0 / HEX: #33C3F2
        'brand-complementary': '#219DAA', // Cor complementar - CMYK: C77 M17 Y31 K2 / HEX: #219DAA
        'brand-dark': '#333333',       // Neutro escuro para textos
        'brand-light': '#F4F4F4',      // Neutro claro para backgrounds
      },
      backgroundImage: {
        "hero-section-title": "linear-gradient(91deg, #246C76 32.88%, rgba(36, 108, 118, 0.40) 99.12%)",
      },
      spacing: {
        'brand-xs': '0.5rem',   // 8px
        'brand-sm': '0.75rem',  // 12px  
        'brand-md': '1rem',     // 16px
        'brand-lg': '1.5rem',   // 24px
        'brand-xl': '2rem',     // 32px
        '2xl': '3rem',    // 48px
        '3xl': '4rem',    // 64px
      },
    },
  },
  darkMode: "class",
  plugins: [
    heroui({
      // Aplicando configuração do tema Dr. Rafael Braz
      layout: drRafaelBrazTheme.layout,
      themes: drRafaelBrazTheme.themes,
      // Configurações adicionais para componentes médicos
      defaultTheme: "light",
      defaultExtendTheme: "light",
    })
  ],
}

export default config
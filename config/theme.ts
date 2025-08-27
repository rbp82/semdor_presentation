// config/theme.ts
// Configuração do tema HeroUI para Dr. Rafael Braz
// Baseado no Manual da Marca

/**
 * MANUAL DA MARCA - DR. RAFAEL BRAZ
 * 
 * Paleta de Cores:
 * - Primária: #246C76 (36, 108, 118) - Calma, confiança
 * - Secundária: #118DCD (17, 141, 205) - Tecnologia, profissionalismo  
 * - Destaque: #33C3F2 (51, 195, 242) - Esperança, clareza
 * - Neutros: #333333, #F4F4F4, #FFFFFF
 * 
 * Tipografia:
 * - TEXTO PRINCIPAL: Handel Gothic BT (implementado com Audiowide - Google Fonts)
 * - TEXTO SECUNDÁRIO/LOCUÇÃO: Galano Grotesque (implementado com Space Grotesk - Google Fonts)
 * 
 * Tom de Voz: Acolhedor, Empático, Educacional, Profissional, Positivo
 * 
 * Layout: Clean, moderno, espaçoso para transmitir calma e profissionalismo
 */

export const drRafaelBrazTheme = {
  layout: {
    disabledOpacity: "0.3",
    radius: {
      small: "6px",    // Bordas mais suaves para transmitir cuidado
      medium: "12px",  // Elementos principais mais arredondados
      large: "18px",   // Cards e seções com bordas suaves
    },
    borderWidth: {
      small: "1px",
      medium: "2px", 
      large: "3px",
    },
  },
  themes: {
    light: {
      colors: {
        // Cor Primária - #246C76 (Verde-azulado principal conforme manual)
        primary: {
          50: "#e6f1f2",
          100: "#cce3e6", 
          200: "#99c7cd",
          300: "#66abb4",
          400: "#339099",
          500: "#246C76", // Cor principal da marca - CMYK: C85 M44 Y45 K15
          600: "#1d565c",
          700: "#164044",
          800: "#0f2b2e",
          900: "#081517",
          DEFAULT: "#246C76",
          foreground: "#ffffff",
        },

        // Cor Secundária - #118DCD (Azul médico conforme manual)
        secondary: {
          50: "#e6f4fc",
          100: "#cce9f9",
          200: "#99d3f3", 
          300: "#66bdee",
          400: "#33a7e8",
          500: "#118DCD", // Cor secundária da marca - CMYK: C79 M33 Y0 K0
          600: "#0e71a4",
          700: "#0a557b",
          800: "#073952",
          900: "#041c29",
          DEFAULT: "#118DCD", 
          foreground: "#ffffff",
        },

        // Cor de Destaque - #33C3F2 (Azul claro esperança conforme manual)
        success: {
          50: "#e6f9fe",
          100: "#ccf3fd",
          200: "#99e7fb",
          300: "#66dbf9", 
          400: "#33cff7",
          500: "#33C3F2", // Cor de destaque da marca - CMYK: C63 M1 Y0 K0
          600: "#299cc2",
          700: "#1f7591",
          800: "#144e61",
          900: "#0a2730",
          DEFAULT: "#33C3F2",
          foreground: "#ffffff",
        },

        // Cor adicional do manual - #219DAA
        info: {
          50: "#e6f6f8",
          100: "#ccedf1",
          200: "#99dbe3",
          300: "#66c9d5",
          400: "#33b7c7",
          500: "#219DAA", // Cor adicional da marca - CMYK: C77 M17 Y31 K2
          600: "#1a7e88",
          700: "#145e66",
          800: "#0d3f44",
          900: "#071f22",
          DEFAULT: "#219DAA",
          foreground: "#ffffff",
        },

        // Cores de suporte médico
        warning: {
          DEFAULT: "#f59e0b", // Amarelo suave para alertas
          foreground: "#ffffff",
        },

        danger: {
          DEFAULT: "#ef4444", // Vermelho suave para erros
          foreground: "#ffffff", 
        },

        // Tons neutros da marca
        default: {
          50: "#fafafa",
          100: "#f4f4f4", // Cor neutra clara da marca
          200: "#e4e4e7",
          300: "#d1d5db", 
          400: "#9ca3af",
          500: "#6b7280",
          600: "#4b5563", 
          700: "#374151",
          800: "#333333", // Cor neutra escura da marca
          900: "#1f2937",
          DEFAULT: "#f4f4f4",
          foreground: "#333333",
        },

        // Fundo e conteúdo
        background: "#ffffff",
        foreground: "#333333",
        content1: "#ffffff",
        content2: "#f4f4f4",
        content3: "#e4e4e7",
        content4: "#d1d5db",

        // Elementos de interface
        divider: "rgba(36, 108, 118, 0.15)", // Divisores suaves com cor primária
        overlay: "rgba(36, 108, 118, 0.8)",   // Overlay com cor da marca
        focus: "#33C3F2", // Foco com cor de destaque
      },
    },

    dark: {
      colors: {
        // No modo escuro, inversão suave mantendo a identidade
        primary: {
          50: "#0a2328", 
          100: "#11353c",
          200: "#17474f",
          300: "#1e5a63", 
          400: "#246C76",
          500: "#33c7d5", 
          600: "#66d5df",
          700: "#99e3ea",
          800: "#ccf1f4",
          900: "#e6f3f5",
          DEFAULT: "#33c7d5", // Versão mais clara no dark
          foreground: "#000000",
        },

        secondary: {
          DEFAULT: "#33bfff", // Mais claro no modo escuro
          foreground: "#000000",
        },

        success: {
          DEFAULT: "#66edff", // Destaque mais visível no escuro
          foreground: "#000000", 
        },

        // Fundo escuro suave
        background: "#0a0a0a",
        foreground: "#ffffff",

        // Divisores no modo escuro
        divider: "rgba(51, 195, 242, 0.2)",
        focus: "#33C3F2",
      },
    },
  },
};

// Configuração de fontes conforme manual da marca (Google Fonts equivalentes)
export const brandFonts = {
  sans: ["var(--font-body)", "system-ui", "sans-serif"], // Nunito Sans para textos corridos (similar ao Galano Grotesque)
  heading: ["var(--font-heading)", "system-ui", "sans-serif"], // Space Grotesk para títulos principais (similar ao Handel Gothic BT)
  mono: ["ui-monospace", "monospace"],
};

// Valores de espaçamento que transmitem calma e organização
export const brandSpacing = {
  xs: "0.5rem",   // 8px
  sm: "0.75rem",  // 12px  
  md: "1rem",     // 16px
  lg: "1.5rem",   // 24px
  xl: "2rem",     // 32px
  "2xl": "3rem",  // 48px
  "3xl": "4rem",  // 64px
};

// Configurações de componentes específicos para contexto médico
export const medicalComponentStyles = {
  button: {
    // Botões principais com as cores da marca
    solid: "font-montserrat font-semibold transition-all duration-200",
    ghost: "font-montserrat font-medium transition-all duration-200", 
    light: "font-lato transition-all duration-200",
  },

  card: {
    // Cards com bordas suaves e sombras cuidadosas
    base: "bg-white shadow-sm border border-gray-100 transition-all duration-200 hover:shadow-md",
  },

  input: {
    // Inputs com estilo médico profissional
    base: "font-lato border-gray-200 focus:border-primary-500",
    label: "font-lato font-medium text-gray-700",
  },
};

export default drRafaelBrazTheme;

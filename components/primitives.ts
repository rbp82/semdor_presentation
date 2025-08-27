import { tv } from "tailwind-variants";

// Primitives customizados para Dr. Rafael Braz
// Baseado no Manual da Marca: Montserrat para títulos, Lato para textos

export const title = tv({
  base: "tracking-tight inline font-montserrat font-bold", // Montserrat Bold conforme manual
  variants: {
    color: {
      // Cores da marca médica
      primary: "from-brand-primary to-brand-secondary",
      secondary: "from-brand-secondary to-brand-accent", 
      accent: "from-brand-accent to-brand-secondary",
      medical: "from-brand-primary to-brand-accent", // Gradiente médico específico
      neutral: "text-brand-dark",
      white: "text-white",
      foreground: "dark:from-[#FFFFFF] dark:to-[#4B4B4B]",
    },
    size: {
      sm: "text-2xl lg:text-3xl",      // Títulos menores
      md: "text-3xl lg:text-4xl",      // Títulos padrão
      lg: "text-4xl lg:text-5xl",      // Títulos grandes
      xl: "text-5xl lg:text-6xl",      // Títulos hero
      "2xl": "text-6xl lg:text-7xl",   // Títulos principais
    },
    weight: {
      semibold: "font-semibold", // Montserrat Semibold (600)
      bold: "font-bold",         // Montserrat Bold (700) 
    },
    fullWidth: {
      true: "w-full block",
    },
  },
  defaultVariants: {
    size: "md",
    weight: "bold",
    color: "primary",
  },
  compoundVariants: [
    {
      color: [
        "primary",
        "secondary", 
        "accent",
        "medical",
        "foreground",
      ],
      class: "bg-clip-text text-transparent bg-gradient-to-r",
    },
  ],
});

export const subtitle = tv({
  base: "font-lato font-normal text-brand-dark leading-relaxed", // Lato Regular conforme manual
  variants: {
    size: {
      sm: "text-base lg:text-lg",     // Subtítulos menores
      md: "text-lg lg:text-xl",       // Subtítulos padrão
      lg: "text-xl lg:text-2xl",      // Subtítulos grandes
    },
    weight: {
      light: "font-light",    // Lato Light (300)
      normal: "font-normal",  // Lato Regular (400)
    },
    color: {
      primary: "text-brand-primary",
      secondary: "text-brand-secondary", 
      accent: "text-brand-accent",
      dark: "text-brand-dark",
      light: "text-gray-600",
      white: "text-white",
      muted: "text-gray-500",
    },
    fullWidth: {
      true: "w-full",
      false: "max-w-2xl", // Largura limitada para melhor legibilidade
    },
    align: {
      left: "text-left",
      center: "text-center", 
      right: "text-right",
    },
  },
  defaultVariants: {
    size: "md",
    weight: "normal",
    color: "dark",
    fullWidth: false,
    align: "left",
  },
});

// Novo primitive para textos de parágrafo
export const bodyText = tv({
  base: "font-lato leading-relaxed", // Lato para textos corridos
  variants: {
    size: {
      sm: "text-sm",
      md: "text-base", 
      lg: "text-lg",
    },
    weight: {
      light: "font-light",   // 300
      normal: "font-normal", // 400
      bold: "font-bold",     // 700
    },
    color: {
      primary: "text-brand-primary",
      secondary: "text-brand-secondary",
      dark: "text-brand-dark", 
      muted: "text-gray-600",
      light: "text-gray-400",
      white: "text-white",
    },
  },
  defaultVariants: {
    size: "md",
    weight: "normal", 
    color: "dark",
  },
});

// Primitive para destacar informações médicas importantes
export const medicalHighlight = tv({
  base: "font-montserrat font-semibold px-3 py-1 rounded-lg", 
  variants: {
    type: {
      info: "bg-brand-accent/10 text-brand-accent border border-brand-accent/20",
      success: "bg-green-50 text-green-600 border border-green-200", 
      warning: "bg-amber-50 text-amber-600 border border-amber-200",
      primary: "bg-brand-primary/10 text-brand-primary border border-brand-primary/20",
    },
    size: {
      sm: "text-xs px-2 py-1",
      md: "text-sm px-3 py-1", 
      lg: "text-base px-4 py-2",
    },
  },
  defaultVariants: {
    type: "info",
    size: "md",
  },
});

import { 
  Fira_Code as FontMono, 
  Inter as FontSans,
  Space_Grotesk as FontHeading,
  Nunito_Sans as FontBody
} from "next/font/google";

// Fonte principal para títulos (similar ao Handel Gothic BT conforme manual)
export const fontHeading = FontHeading({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-heading",
  display: 'swap',
});

// Fonte para textos corridos (similar ao Galano Grotesque conforme manual) 
export const fontBody = FontBody({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: 'swap',
});

export const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const fontMono = FontMono({
  subsets: ["latin"],
  variable: "--font-mono",
});

// Exports para compatibilidade
export const fontPrincipal = fontHeading; // Space Grotesk para títulos principais
export const fontSecundario = fontBody;   // Nunito Sans para textos corridos
export const fontMontserrat = fontHeading; // Compatibilidade
export const fontLato = fontBody;          // Compatibilidade

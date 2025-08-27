# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Quick commands

- Install dependencies
  - npm install
- Start development server (Turbopack)
  - npm run dev
- Production build
  - npm run build
- Start production server (after build)
  - npm run start
- Lint (auto-fix on save)
  - npm run lint
- Tests
  - No test runner is configured (there is no test script or testing deps). If you need tests, add your preferred runner (e.g., Vitest/Jest) and update this file.

Notes
- Node/Package manager: This repo uses npm with a package-lock.json. Stick to npm unless you explicitly migrate.
- Lint command runs eslint with --fix. It will modify files.

## Stack and versions (from package.json)
- Next.js 15.x (app directory)
- React 18.3
- Tailwind CSS v4.x (CSS-first)
- PostCSS with @tailwindcss/postcss only
- HeroUI v2.8.x (via @heroui/react + @heroui/theme)
- TypeScript 5.6
- ESLint 9.x (extends next/core-web-vitals)

## Architecture overview

High level
- App Router with global providers and an authentication wrapper
  - app/layout.tsx wraps the entire app with Providers, AuthProvider, and AuthWrapper
  - Default theme is dark; theming comes from HeroUI + Tailwind v4 tokens
- Design system: Tailwind v4 + HeroUI
  - Tailwind is configured in CSS (globals.css) and via tailwind.config.js for content paths and plugin wiring
  - HeroUI is enabled via hero.ts and configured with a brand theme in config/theme.ts
- Brand identity
  - Brand colors and component tokens are defined in config/theme.ts (drRafaelBrazTheme)
  - Tailwind theme extension adds brand-* colors and font families in tailwind.config.js
  - Fonts (Montserrat, Lato, Inter, Fira Code) are loaded via next/font in config/fonts.ts and injected via CSS variables used in the layout’s body class
- App composition
  - Layout and pages
    - app/layout.tsx sets metadata, viewport, global fonts/classes, and mounts Providers/Auth
    - Feature pages live under app/* (e.g., about/, blog/, docs/, dashboard/, login/)
  - Global providers
    - app/providers (imported in layout) centralizes UI theme providers (HeroUI/NextThemes, etc.)
    - contexts/auth-context provides application auth state; components/auth-wrapper gates routes/content based on auth
  - UI components (components/*)
    - Navigation: components/navbar.tsx, components/basic-navbar.tsx
    - Sidebars: components/sidebar.tsx (+ responsive variants)
    - Theming and UX: components/theme-switch.tsx, components/primitives.ts
    - Brand assets: components/dr-rafael-logo.tsx, components/fade-in-image.tsx
    - Auth UX: components/login.tsx, components/auth-wrapper.tsx

Key configuration files
- styles/globals.css
  - Tailwind v4 CSS-first entry: `@import "tailwindcss";` and `@config "../tailwind.config.js"`
- tailwind.config.js
  - content globs for app, components, and @heroui/theme
  - theme.extend for fonts/colors/spacing; darkMode via class
  - plugins: heroui({ layout, themes, defaultTheme: "light", defaultExtendTheme: "light" }) synced with config/theme.ts
- postcss.config.cjs
  - Only @tailwindcss/postcss (Tailwind v4 standard)
- hero.ts
  - Exposes heroui() plugin function used by Next.js build
- config/theme.ts
  - Central brand theming (colors, radii, borders) for HeroUI light/dark themes
  - Exposes brand fonts/spacing helpers
- config/fonts.ts
  - next/font/google-managed fonts (Inter, Montserrat, Lato, Fira Code) -> CSS variables consumed in layout
- config/site.ts
  - Site metadata and nav structure (links, menu items)
- next.config.js
  - Minimal Next config; includes allowedDevOrigins array used in development
- .eslintrc.json
  - Extends next/core-web-vitals

Styling and theming model
- Tailwind v4
  - CSS-first: All Tailwind injection begins in styles/globals.css; do not re-introduce @tailwind directives
  - PostCSS pipeline contains only @tailwindcss/postcss (no autoprefixer, no postcss-import)
  - Explicit content paths remain in tailwind.config.js to ensure class detection for app/components and @heroui/theme
- HeroUI
  - The heroui plugin is configured in tailwind.config.js using the brand theme (config/theme.ts)
  - Dark mode is class-based and controlled at the html/body level; theme switcher is in components/theme-switch.tsx

Routing and auth
- Routing uses the App Router (app/*)
- The app/layout.tsx composes Providers -> AuthProvider -> AuthWrapper -> children
  - AuthProvider: central auth state container (contexts/auth-context)
  - AuthWrapper: view gating and redirect logic around protected areas

## Operational tips for future agents
- When adding UI components, prefer HeroUI primitives styled via Tailwind tokens and the brand theme from config/theme.ts
- When adjusting colors or typography, update both config/theme.ts (HeroUI tokens) and tailwind.config.js (Tailwind theme.extend) to keep tokens consistent
- If you add new component or app directories, include them in tailwind.config.js content globs to keep class detection accurate
- The README currently mentions Next.js 14 template. This repo runs Next.js 15.x; consider aligning the README to reflect the current stack and local usage instructions

## What’s intentionally not here
- A file-by-file component inventory (discoverable under app/ and components/)
- Generic coding best practices
- Testing commands (not configured yet)


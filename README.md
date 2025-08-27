# 🏥 SEMDOR Base - Template Next.js 15 Médico

> Template Next.js 15 otimizado para aplicações médicas com autenticação multitenancy, HeroUI v2.8, Tailwind CSS v4 e tema Dr. Rafael Braz pré-configurado.

[![Next.js](https://img.shields.io/badge/Next.js-15.5.0-black?logo=next.js)](https://nextjs.org/)
[![HeroUI](https://img.shields.io/badge/HeroUI-2.8.2-blue?logo=react)](https://heroui.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.1.11-06B6D4?logo=tailwindcss)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Supabase-2.56.0-3ECF8E?logo=supabase)](https://supabase.com/)

## ✨ Características

- 🏥 **Tema Médico**: Identidade visual Dr. Rafael Braz profissional
- 🔐 **Multitenancy**: Autenticação Supabase com Row Level Security
- ⚡ **Performance**: Next.js 15 com Turbopack
- 🎨 **UI Moderna**: HeroUI v2.8 + Tailwind CSS v4 (CSS-first)
- 📱 **Responsivo**: Design adaptável para todos dispositivos
- ♿ **Acessível**: Componentes seguem padrões WCAG
- 🔧 **TypeScript**: Type safety em 100% do código
- 📚 **Documentado**: Guias completos para desenvolvimento

## 🚀 Stack Tecnológico

- **Framework**: [Next.js 15](https://nextjs.org/) com App Router
- **UI Library**: [HeroUI v2.8](https://heroui.io/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) (CSS-first approach)
- **Language**: [TypeScript 5.6](https://www.typescriptlang.org/)
- **Authentication**: [Supabase Auth](https://supabase.com/auth)
- **Database**: [Supabase PostgreSQL](https://supabase.com/database)
- **Animations**: [Framer Motion 12](https://www.framer.com/motion/)
- **Notifications**: [React Hot Toast](https://react-hot-toast.com/)
- **Icons**: [Iconify React](https://iconify.design/)

## 📋 Pré-requisitos

- **Node.js**: 18.17 ou superior
- **npm**: 9.0 ou superior
- **Conta Supabase**: Para autenticação e banco de dados

## ⚡ Quick Start

### 1. Clone e Instale

```bash
# Clone o template
git clone https://github.com/semdor/semdor-base-template.git meu-projeto
cd meu-projeto

# Instale dependências (sempre use npm)
npm install
```

### 2. Configure o Supabase

```bash
# Copie o arquivo de exemplo
cp .env.local.example .env.local

# Configure as variáveis no .env.local
NEXT_PUBLIC_SUPABASE_URL=sua_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=sua_supabase_service_role_key
```

### 3. Execute o projeto

```bash
# Desenvolvimento (com Turbopack)
npm run dev

# Acesse http://localhost:3000
```

## 📁 Estrutura do Projeto

```
semdor-base/
├── 📁 app/                    # Next.js 15 App Router
│   ├── 📄 layout.tsx         # Layout principal
│   ├── 📄 page.tsx          # Homepage
│   ├── 📄 providers.tsx     # Providers globais
│   ├── 📁 login/           # Autenticação
│   ├── 📁 register/        # Registro
│   └── 📁 dashboard/       # Dashboard
├── 📁 components/           # Componentes reutilizáveis
│   ├── 📁 auth/            # Componentes de auth
│   ├── 📁 examples/        # Exemplos de componentes
│   └── 📄 auth-wrapper.tsx # Proteção de rotas
├── 📁 config/              # Configurações
│   ├── 📄 fonts.ts        # Google Fonts
│   ├── 📄 site.ts         # Metadata
│   └── 📄 theme.ts        # Tema Dr. Rafael Braz
├── 📁 contexts/           # Context API
├── 📁 hooks/             # Custom Hooks
├── 📁 lib/              # Utilitários
├── 📁 styles/          # CSS global
├── 📁 types/           # Tipos TypeScript
├── 📄 PLATFORM_GUIDE.md # 📚 Guia completo da plataforma
├── 📄 DEVELOPMENT_GUIDE.md # 🚀 Guia rápido de desenvolvimento
└── 📄 WARP.md          # ⚡ Comandos e arquitetura
```

## 📚 Documentação

### 📖 Guias Essenciais

1. **[PLATFORM_GUIDE.md](./PLATFORM_GUIDE.md)** - Guia completo da plataforma (LEIA PRIMEIRO)
2. **[DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md)** - Guia rápido de desenvolvimento
3. **[WARP.md](./WARP.md)** - Comandos e arquitetura resumida

### 🤖 Para IAs

> **IMPORTANTE**: Sempre consulte `PLATFORM_GUIDE.md` antes de modificar código. Este documento contém:
> - Arquitetura detalhada
> - Configurações críticas
> - Padrões de desenvolvimento
> - Soluções para erros comuns
> - Como criar novos módulos

## 🛠️ Scripts Disponíveis

```bash
# Desenvolvimento com Turbopack
npm run dev

# Build de produção
npm run build

# Servidor de produção
npm run start

# Linter com auto-fix
npm run lint
```

## 🎨 Personalização

### Tema Dr. Rafael Braz

O template inclui um tema médico personalizado em `config/theme.ts`:

```typescript
// Cores principais
const colors = {
  primary: "#246C76",    // Verde médico
  secondary: "#118DCD",  // Azul complementar
  accent: "#33C3F2",     // Azul claro destaques
  success: "#10B981",    // Verde sucesso
  warning: "#F59E0B",    // Amarelo avisos
  danger: "#EF4444"      // Vermelho erros
};
```

### Tipografia

- **Títulos**: Montserrat (Bold, Semibold)
- **Textos**: Lato (Regular, Light)
- **Classes**: `font-heading`, `font-body`

## 🔐 Autenticação Multitenancy

O template inclui sistema completo de multitenancy com:

- ✅ Supabase Auth integrado
- ✅ Row Level Security (RLS)
- ✅ Isolamento entre organizações
- ✅ Contexto de autenticação
- ✅ Proteção de rotas
- ✅ Hooks utilitários (`useTenant`, `useSupabaseQuery`)

## 📦 Componentes de Exemplo

Veja `/components/examples/` para:

- `ExampleCard.tsx` - Card seguindo padrões
- `ExampleForm.tsx` - Formulário completo com validação
- Templates prontos para usar

## 🚀 Deploy

### Vercel (Recomendado)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Configure as variáveis de ambiente na dashboard
```

### Outras Plataformas

- **Netlify**: Funciona out-of-the-box
- **Railway**: Configure variáveis de ambiente
- **Docker**: Use o Dockerfile incluído

## ⚠️ Considerações Importantes

### Para Aplicações Médicas

- 🔒 **LGPD**: Privacidade de dados garantida
- 🏥 **Multitenancy**: Isolamento total entre organizações
- ♿ **Acessibilidade**: Componentes WCAG compliant
- 📱 **Performance**: Otimizado para conexões lentas

### Breaking Changes

- **Tailwind CSS v4**: CSS-first approach (não use `@tailwind` directives)
- **Next.js 15**: Server Components por padrão
- **HeroUI v2.8**: Mudanças na API de alguns componentes

## 🤝 Contribuição

Contribuições são bem-vindas! Por favor:

1. Fork o projeto
2. Crie uma branch: `git checkout -b feature/nova-feature`
3. Commit: `git commit -m 'Adiciona nova feature'`
4. Push: `git push origin feature/nova-feature`
5. Abra um Pull Request

## 🆘 Suporte

- **Issues**: [GitHub Issues](https://github.com/semdor/semdor-base-template/issues)
- **Email**: [dr.rafael@semdor.life](mailto:dr.rafael@semdor.life)
- **Documentação**: Consulte os guias incluídos

## 📄 Licença

Este projeto está sob a licença MIT. Veja [LICENSE](./LICENSE) para mais detalhes.

---

**Desenvolvido com ❤️ por [SEMDOR](https://semdor.life) - Soluções digitais que transformam a medicina**

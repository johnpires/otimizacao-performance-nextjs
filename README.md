# Otimização de Performance Next.js: De 4s para menos de 500ms

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://typescriptlang.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwind-css)](https://tailwindcss.com)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel)](https://vercel.com)

Projeto prático do curso **Otimização de Performance Next.js** da [DestinoDev](https://destinodev.com/cursos/otimizacao-performance-nextjs).

## Resultado final

| Métrica       | Antes  | Depois    | Melhoria |
|---------------|--------|-----------|----------|
| Lighthouse    | 38     | **96**    | +153% ✅ |
| LCP           | 3.8s   | **0.9s**  | -76%  ✅ |
| INP           | 320ms  | **45ms**  | -86%  ✅ |
| CLS           | 0.28   | **0.02**  | -93%  ✅ |
| TTFB          | 890ms  | **20ms**  | -98%  ✅ |
| Bundle (home) | 1.4MB  | **180KB** | -87%  ✅ |

## Tecnologias

- **Framework:** Next.js 14 (App Router)
- **Linguagem:** TypeScript 5
- **Estilização:** Tailwind CSS 3
- **Banco de dados:** Prisma + PostgreSQL
- **Cache cliente:** SWR + React Query
- **Imagens:** next/image + Sharp
- **Fontes:** next/font/google
- **Analytics:** Vercel Speed Insights + Sentry
- **Deploy:** Vercel (região São Paulo - gru1)
- **CI/CD:** GitHub Actions + Lighthouse CI

## Pré-requisitos

- Node.js 18.17+ (recomendado: 20 LTS)
- npm 9+ ou pnpm 8+
- Git 2.40+
- PostgreSQL 15+ (local ou via Docker)

## Instalação

```bash
# 1. Clone o repositório
git clone https://github.com/SEU_USUARIO/otimizacao-performance-nextjs
cd otimizacao-performance-nextjs/frontend

# 2. Instale as dependências
npm install
# ou
pnpm install

# 3. Configure as variáveis de ambiente
cp .env.example .env.local
# Edite o .env.local com suas configurações

# 4. Execute as migrations do banco
npx prisma migrate dev

# 5. Popule o banco com dados de exemplo
npm run db:seed

# 6. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse `http://localhost:3000`

## Como executar

```bash
# Desenvolvimento
npm run dev

# Build de produção
npm run build
npm start

# Analisar bundle (gera relatório visual)
npm run analyze

# Lint e type check
npm run lint
npm run type-check

# Testes
npm test
npm run test:e2e

# Lighthouse CI local
npm run lighthouse
```

## Variáveis de ambiente

Veja o arquivo `.env.example` para todas as variáveis necessárias.

| Variável                       | Descrição                        |
|-------------------------------|----------------------------------|
| `DATABASE_URL`                | URL de conexão PostgreSQL        |
| `NEXT_PUBLIC_APP_URL`         | URL pública da aplicação         |
| `NEXT_PUBLIC_STRIPE_KEY`      | Chave pública Stripe             |
| `STRIPE_SECRET_KEY`           | Chave secreta Stripe             |
| `REVALIDATE_SECRET`           | Secret para revalidação on-demand|
| `DRAFT_SECRET`                | Secret para draft mode           |
| `NEXT_PUBLIC_SENTRY_DSN`      | DSN do Sentry (opcional)         |

## Estrutura do projeto

```
frontend/
├── src/
│   ├── app/                    # App Router (Next.js 14)
│   │   ├── layout.tsx          # Layout raiz com next/font
│   │   ├── page.tsx            # Home (Server Component + ISR)
│   │   ├── loading.tsx         # Skeleton da home
│   │   ├── products/
│   │   │   ├── page.tsx        # Lista com paginação (ISR)
│   │   │   ├── loading.tsx     # Skeleton da lista
│   │   │   └── [id]/
│   │   │       ├── page.tsx    # Detalhe (ISR + Streaming)
│   │   │       └── loading.tsx
│   │   ├── cart/
│   │   │   └── page.tsx        # Carrinho (no-store)
│   │   ├── checkout/
│   │   │   └── page.tsx        # Checkout (dynamic imports)
│   │   └── api/
│   │       ├── products/       # API com cache headers
│   │       ├── cart/           # API sem cache
│   │       ├── revalidate/     # On-demand ISR
│   │       └── webhook/        # Webhooks de produto
│   ├── components/
│   │   ├── HeroSection.tsx     # next/image com priority
│   │   ├── ProductCard.tsx     # Server Component
│   │   ├── ProductGrid.tsx     # Server Component
│   │   ├── ProductFilters.tsx  # Client Component
│   │   ├── AddToCartButton.tsx # Client + Server Action
│   │   ├── CartDrawer.tsx      # Client + SWR
│   │   └── skeletons/          # Loading skeletons
│   ├── lib/
│   │   ├── api.ts              # Fetch helpers com cache
│   │   ├── db.ts               # Prisma client
│   │   └── imageLoader.ts      # Custom image loader
│   ├── hooks/
│   │   ├── useCart.ts          # React Query + Server Actions
│   │   └── useProducts.ts      # SWR
│   └── app/actions/
│       └── cart.ts             # Server Actions
├── scripts/
│   └── optimize-images.ts      # Script de otimização de imagens
├── next.config.js
├── .lighthouserc.json
├── prisma/
│   └── schema.prisma
├── .env.example
└── .gitignore
```

## Técnicas implementadas

### Code Splitting e Bundle
- Dynamic imports para RichTextEditor, Stripe, Analytics
- Tree shaking com `optimizePackageImports`
- Substituição: moment → date-fns, axios → fetch nativo
- next/font para fontes sem FOUT/CLS
- next/script com `strategy="afterInteractive"` para analytics

### Imagens
- next/image com `priority` no elemento LCP
- Formatos modernos: AVIF e WebP automático
- Blur placeholder com plaiceholder
- Paginação com Intersection Observer

### Cache
- ISR (`revalidate=3600`) nas páginas de produto
- Cache tags para revalidação on-demand via webhook
- SWR para dados do cliente (staleTime=30s)
- Cache-Control headers otimizados nas API routes

### React Server Components
- 90% dos componentes como Server Components
- Streaming com Suspense para conteúdo secundário
- Server Actions para mutações do carrinho
- Parallel routes para o dashboard

### Deploy
- Vercel Edge Network (região gru1 — São Paulo)
- Edge Runtime nas API routes críticas
- Lighthouse CI: bloqueia PR se score < 90
- RUM com Vercel Speed Insights + Sentry

## Link do curso

[https://destinodev.com/cursos/otimizacao-performance-nextjs](https://destinodev.com/cursos/otimizacao-performance-nextjs)

## Licença

MIT — use à vontade para projetos pessoais e comerciais.

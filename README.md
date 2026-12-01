# Imóveis — Plataforma imobiliária

Plataforma de aluguer, compra e venda de imóveis para a empresa **Imóveis** (Matola, Maputo, Moçambique): site institucional, catálogo com pesquisa avançada, página de imóvel, favoritos e comparador (guardados no navegador do visitante), agendamento de visitas, submissão de imóveis, propostas, painel administrativo e CRM.

**O site não tem contas de clientes nem blog.** Os visitantes enviam pedidos sem registo; toda a gestão (imóveis, clientes, visitas, propostas, submissões, conteúdos, utilizadores da equipa) é feita no painel `/admin`, onde só a equipa entra.

## Tecnologias
Next.js 16 (App Router, Server Components, Server Actions) · TypeScript · Tailwind CSS v4 · Prisma 6 (SQLite em desenvolvimento, PostgreSQL em produção) · Zod · Framer Motion · Lucide · Recharts · Leaflet/OpenStreetMap · autenticação própria com JWT em cookie httpOnly (jose + bcrypt).

> Nota: foram usados componentes próprios em vez de shadcn/ui, e Server Actions com `useActionState` em vez de React Hook Form, para reduzir JavaScript no cliente. Ambas as bibliotecas podem ser adicionadas sem alterar a arquitectura.

## Requisitos
- Node.js 20+ (testado com 26.14 LTS). Nesta máquina o Node foi instalado localmente em `~/.local/node/current/bin` — adicione ao PATH:
  `export PATH="$HOME/.local/node/current/bin:$PATH"`

## Instalação
```bash
npm install
cp .env.example .env          # preencha AUTH_SECRET (openssl rand -hex 32) e SEED_ADMIN_PASSWORD
npx prisma migrate dev        # cria a base de dados e executa o seed
```
O seed cria funções/permissões, o superadministrador (`SEED_ADMIN_EMAIL`), categorias, localizações, comodidades e **40 imóveis demonstrativos** (`isDemo = true`).

## Execução
```bash
npm run dev                   # desenvolvimento em http://localhost:3000
npm run build && npm start    # produção
```
Painel: `/admin` (entrar em `/login` com o superadministrador; só contas da equipa conseguem entrar).

## Scripts
| Comando | Descrição |
|---|---|
| `npm run db:migrate` | Nova migração (desenvolvimento) |
| `npm run db:seed` | Executa o seed |
| `npm run demo:clear` | Remove apenas os imóveis demonstrativos |
| `npm run typecheck` / `npm run lint` | Verificações |
| `npm run images` | Regenera os placeholders ilustrativos |

## Publicação (produção)
1. Crie uma base PostgreSQL (ex.: Neon, Supabase, RDS).
2. Em `prisma/schema.prisma` mude `provider = "sqlite"` para `"postgresql"`; apague `prisma/migrations` e gere novas migrações com `npx prisma migrate dev --name init` contra uma base PostgreSQL de desenvolvimento.
3. Variáveis: `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL` (domínio final, usado em sitemap/canonical/Open Graph).
4. `npx prisma migrate deploy` e depois `npx prisma db seed` — em produção o seed **não** cria imóveis demonstrativos (salvo `SEED_DEMO=1`).
5. `npm run build && npm start` (Node) — ou Vercel/Render/Railway.
6. Uploads: `public/uploads` (fotografias de anúncios, públicas) e `storage/` (submissões privadas). Em plataformas sem disco persistente, substitua por armazenamento de objectos (S3/R2) — ver `docs/TECNICO.md`.
7. Backups: `pg_dump` diário da base + cópia de `storage/` e `public/uploads/`.

## Antes de publicar
- Configure telefone, WhatsApp, e-mail, horário e redes sociais em **Admin › Configurações** (os botões de WhatsApp ficam ocultos até existir um número).
- Remova os dados de demonstração (Admin › Configurações, ou `npm run demo:clear`).
- Substitua os placeholders por fotografias reais ou licenciadas (`IMAGE_CREDITS.md`).
- Reveja juridicamente as páginas legais.

Ver também: `docs/TECNICO.md`, `docs/RELATORIO_TESTES.md`, `docs/INTEGRACOES_PENDENTES.md`, `IMAGE_CREDITS.md`.

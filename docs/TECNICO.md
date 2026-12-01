# Documentação técnica

## Estrutura
```
prisma/            schema.prisma, migrations/, seed.ts, blog-content.ts, clear-demo.ts
scripts/           placeholders.mjs
src/proxy.ts       redirecciona /admin sem sessão (Next 16 "proxy", ex-middleware)
src/app/(site)/    site público (sem contas de clientes)
src/app/admin/     painel administrativo e CRM
src/app/api/       /api/properties (cartões por ids) · /api/private/[...path] (ficheiros privados)
src/app/actions.ts Server Actions públicas (contacto, pedidos, visitas, propostas, submissões, auth)
src/lib/           db, auth, search, validation (Zod), settings, whatsapp, ratelimit, audit, admin-actions
src/components/    site/, property/, forms/, admin/
```

## Modelo de dados
Todos os modelos pedidos existem em `prisma/schema.prisma` (User, Role, Permission, Property, PropertyImage, PropertyCategory, PropertyFeature, PropertyLocation, PropertyOwner, PropertyPriceHistory, PropertySubmission, PropertyInquiry, PropertyOffer, Visit, Lead, LeadActivity, LeadNote, Task, Transaction, Agent, Testimonial, ContactMessage, NewsletterSubscriber, Notification, SiteSetting, Media, AuditLog).
- Valores monetários: `Decimal`. Referências únicas `IMO-000001`. Índices em transacção/estado/categoria/localização/preço.
- Estados guardados como texto (compatível com SQLite); rótulos em `src/lib/constants.ts`. Em PostgreSQL podem passar a `enum`.

## Autenticação e permissões
- Sessão: JWT HS256 (7 dias) em cookie `httpOnly`, `sameSite=lax`, `secure` em produção. Palavras-passe com bcrypt (12 rondas).
- Funções (apenas equipa): SUPERADMIN, ADMIN, AGENT (consultor), EDITOR. Os clientes não têm conta: os seus dados vivem no CRM (`Lead`), criados a partir dos formulários do site. Favoritos e comparador ficam no `localStorage` do visitante. Permissões em tabela (`Permission`), atribuídas no seed.
- **Toda** a autorização é validada no servidor: `requireRole`/`requirePermission` nas páginas e `guard`/`guardProperty`/`guardLead` em cada Server Action. Consultores só vêem/alteram imóveis, clientes e visitas atribuídos.

## Pesquisa
`src/lib/search.ts` converte parâmetros do URL (`tipo, categoria, provincia, localizacao, bairro, precoMin, precoMax, areaMin, areaMax, quartos, wc, estado, disponibilidade, furnished, parking, pool, garden, balcony, security, condominio, destaque, q, ordem, pagina, vista`) em filtros Prisma. Todo o estado vive no URL.

## Segurança
- Validação Zod em todas as entradas; campo "honeypot" anti-spam; rate limiting em memória por IP (`src/lib/ratelimit.ts` — usar Redis com várias instâncias).
- Uploads: tipo MIME + assinatura binária, limites de tamanho e quantidade, nomes aleatórios. Submissões em `storage/` (fora de `/public`), servidas por `/api/private` só a utilizadores autorizados.
- Coordenadas exactas apenas com `exactLocation` (autorização do proprietário); caso contrário mostra-se um círculo aproximado.
- Cabeçalhos de segurança em `next.config.ts`; `/admin` com `X-Robots-Tag: noindex`.
- Registo de auditoria (`AuditLog`) das acções administrativas.
- Sem pagamentos: a plataforma não recolhe pagamentos nem depósitos.

## SEO
Metadata dinâmica e Open Graph, `sitemap.xml` (exclui anúncios demonstrativos), `robots.txt` (bloqueia admin/conta/api), canonical, breadcrumbs com JSON-LD, `RealEstateAgent`, `RealEstateListing`. Anúncios demonstrativos têm `noindex`.

## Fuso horário
Datas guardadas em UTC e apresentadas em `Africa/Maputo` (UTC+2, sem horário de verão). Disponibilidade de visitas configurável (dias/horas) em Admin › Configurações.

## Armazenamento em produção
`saveUploads` (admin) e `savePrivateFiles` (submissões) escrevem em disco. Para Vercel ou contentores efémeros, substitua estas duas funções por um cliente S3/R2 (bucket público para anúncios, bucket privado + URLs assinados para submissões).

# Relatório de testes — 1 de Dezembro de 2026

Ambiente: macOS (x86_64), Node 26.14.0, Next.js 16.4.6, SQLite, build de produção (`next start`).

## Verificações automáticas
| Verificação | Resultado |
|---|---|
| `tsc --noEmit` | Sem erros |
| `eslint src` | Sem erros nem avisos |
| `next build` | Compilado sem avisos; 55 rotas |
| Migração + seed | OK (40 imóveis demonstrativos, 8 artigos, 5 funções) |

## Testes funcionais no browser (manuais, assistidos)
| Teste | Resultado |
|---|---|
| Homepage desktop 1440 px: hero, pesquisa sobreposta, serviços, sobre, destaques, categorias, localizações, porquê, como funciona, submissão, blog, rodapé | OK |
| Testemunhos ocultos sem testemunhos aprovados | OK |
| Catálogo: `tipo=venda&categoria=moradias&quartos=4&ordem=preco-desc` → 6 resultados por preço decrescente | OK |
| Vista mapa (Leaflet): 20 tiles, 12 marcadores | OK |
| Página de imóvel: galeria, ficha, aviso demonstrativo, caixa de contacto fixa | OK |
| Pedido de visita → «pendente até confirmação», cria Visit + Lead (etapa «Visita agendada») + notificação | OK |
| Login superadministrador → dashboard com contagens reais | OK |
| CRM Kanban mostra o lead criado pelo site | OK |
| Edição e gravação de imóvel no admin | OK |
| 49 rotas públicas, cliente e admin com sessão de admin → HTTP 200; rota inexistente → 404 | OK |
| Sem sessão: `/admin`, `/admin/crm`, `/conta` → 307 para `/login?next=…` | OK |
| `/api/private/*` sem sessão → 403 | OK |
| `sitemap.xml` exclui anúncios demonstrativos (0 de 36 URLs) | OK |
| Mobile 375 px: homepage, página de imóvel com barra fixa «Agendar visita / Pedir informações» | OK |

## Não testado / limitações
- Não existem testes automatizados (unitários/Playwright) no repositório; os testes acima foram feitos manualmente no browser integrado.
- Resoluções 390, 768, 1024 e 1920 px não foram revistas uma a uma (layout responsivo por breakpoints Tailwind).
- Funções Consultor e Editor não foram testadas com contas reais (lógica de permissões revista no código).
- Upload de fotografias, submissão em várias etapas, propostas, registo de cliente e sincronização de favoritos não foram exercitados no browser.
- Desempenho (Lighthouse/Core Web Vitals) não medido.
- Envio de e-mail não configurado.

## Actualização — remoção do blog e das contas de clientes
Pedido da empresa: o site não tem blog nem área de utilizadores; o painel de administração gere tudo.
- Removidos: `/blog`, `/conta/*`, `/registo`, `/admin/blog`, pesquisas guardadas, sincronização de favoritos, função CLIENT e tabelas `BlogPost`, `BlogCategory`, `Favorite`, `SavedSearch` (migração `remove_blog_and_client_accounts`).
- `/admin/clientes` passa a listar os clientes do CRM; testemunhos em `/admin/testemunhos`.
- `/login` aceita apenas contas da equipa.

| Teste | Resultado |
|---|---|
| Favoritos como visitante (localStorage) | OK |
| Submissão em 5 etapas com fotografia JPEG → estado «Recebido», ficheiro em `storage/`, lead no CRM | OK |
| Consultor: vê só o imóvel atribuído; imóvel não atribuído, Clientes, Configurações, Testemunhos, Auditoria, Utilizadores → bloqueados; menu reduzido | OK |
| Consultor deixou de ver notificações de contactos de clientes (corrigido) | OK |
| `/blog`, `/conta`, `/registo` → 404; 17 rotas públicas → 200; `/admin` sem sessão → 307 | OK |

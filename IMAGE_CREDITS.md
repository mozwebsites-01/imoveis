# Créditos de imagens

## Logótipo
- `public/images/branding/logo.svg` — logótipo oficial fornecido pela empresa (ficheiro `Imoveis.svg`), preservado sem alterações.
- `public/images/branding/logo-light.svg` — variante para fundos escuros: idêntica ao original, apenas o subtítulo «aluguer · compra & venda» passa de #202020 para branco. **Confirmar com a empresa.**
- `public/images/branding/icon.svg` — favicon com o símbolo da casa extraído do logótipo oficial.

## Fotografias
**Ainda não foram descarregadas fotografias de bancos de imagens.** O acesso automatizado ao Unsplash foi bloqueado neste ambiente, e o Freepik exige conta/licença. Todas as imagens actuais são **placeholders ilustrativos gerados localmente** (`scripts/placeholders.mjs`), com a inscrição «IMAGEM ILUSTRATIVA — PLACEHOLDER»:

| Pasta | Ficheiros | Origem |
|---|---|---|
| `public/images/hero/` | hero.svg | Gerado (placeholder) |
| `public/images/properties/` | p1–p12.svg, placeholder.svg | Gerado (placeholder) |
| `public/images/categories/` | 8 ficheiros | Gerado (placeholder) |
| `public/images/locations/` | 11 ficheiros | Gerado (placeholder) |
| `public/images/about/` | about.svg, about-2.svg | Gerado (placeholder) |

## Como substituir
1. Obtenha imagens com licença adequada (Unsplash License, Pexels License ou licença Freepik válida) ou fotografias próprias.
2. Converta para WebP/AVIF (≤ 2400 px de largura).
3. Carregue em **Admin › Media** e use o URL nos imóveis, categorias, localizações, artigos e hero (Admin › Configurações).
4. Registe aqui: ficheiro · autor · fonte (URL) · licença · data.

Não apresente fotografias de bancos de imagens como imóveis reais localizados em Maputo ou na Matola.

| Ficheiro | Autor | Fonte | Licença | Data |
|---|---|---|---|---|
| — | — | — | — | — |

## Fotografias Freepik (licença gratuita, com atribuição) — `public/images/fotos/`

Descarregadas com a conta Premium Freepik do projecto (1 de Dezembro de 2026). São imagens ilustrativas de exemplo,
repetidas pelo site (hero, secções, categorias, localizações e imóveis de demonstração). Substituir por fotografias reais antes do lançamento.

| Ficheiro | Título no Freepik |
|---|---|
| moradia-moderna.jpg | Wide shot of the beautiful architecture of a modern house |
| entrega-chaves.jpg | Real estate agent handing the house key to a client |
| casal-casa-nova.jpg | Young couple moving in to new home together |
| vivenda-piscina.jpg | Modern villa with multiple lights and sun loungers |
| predio-residencial.jpg | Exterior of modern residential building |
| cidade.jpg | High angle shot of the buildings under the cloudy sky (Nairobi) |
| sala.jpg | Beautiful contemporary modern design apartment with natural light |
| cozinha.jpg | Kitchen and the dining room of a modern apartment |
| quarto.jpg | Cozy bedroom with comfortable furniture in a modern apartment |
| piscina.jpg | Swimming Pool |

Atribuição exigida pela licença: "Imagens: Freepik" (ver rodapé). O mapeamento está em `scripts/fotos-map.ts`;
para aplicar a uma base de dados existente: `npx tsx scripts/apply-fotos.ts`.

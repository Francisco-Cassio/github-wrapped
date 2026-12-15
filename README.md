# GitHub Wrapped 2026 — Next.js 16 + Supabase

Aplicação web desenvolvida para a atividade prática de **Programação para Internet II (IFPI · Prof. Rogério Silva)** que transforma a atividade pública de qualquer perfil do GitHub em uma retrospectiva interativa em telas, persistida no **Supabase** e com link público compartilhável.

**App publicado:** [https://github-wrapped-orpin.vercel.app](https://github-wrapped-orpin.vercel.app)

---

## Stack

- **Framework:** Next.js 16 (App Router, Cache Components + Partial Prefetching) + TypeScript
- **Estilização:** Tailwind CSS v4 + `next/font` (`Unbounded`, `Space Grotesk` e `JetBrains Mono`)
- **Banco de dados:** Supabase (PostgreSQL acessado exclusivamente no servidor via `@supabase/supabase-js`)
- **Dados externos:** API REST pública do GitHub (`/users/{u}`, `/repos`, `/events/public`)
- **Bônus incluído:** Avatares otimizados com `next/image` (`avatars.githubusercontent.com` em `remotePatterns`)
- **Hospedagem:** Vercel (Hobby)

---

## Como rodar localmente

### 1. Clonar e instalar dependências

```bash
git clone https://github.com/Francisco-Cassio/github-wrapped.git
cd github-wrapped
npm install
```

### 2. Criar o banco no Supabase

1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. Abra o **SQL Editor** do projeto e execute todo o script em [`supabase/schema.sql`](./supabase/schema.sql).
   - Cria as tabelas `wrapped` e `reactions`, políticas RLS (leitura pública, escrita somente pelo servidor com chave secreta), `GRANT`s para os papéis do Supabase, índices e a função RPC `increment_views`.

### 3. Configurar variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha os valores do servidor:

```bash
cp .env.example .env.local
```

| Variável | Obrigatória | Onde é usada | Descrição |
| --- | --- | --- | --- |
| `SUPABASE_URL` | Sim (para persistência) | Servidor (`lib/supabase.ts`) | URL do projeto no Supabase (`https://...supabase.co`) |
| `SUPABASE_SECRET_KEY` | Sim (para persistência) | Servidor (`lib/supabase.ts`) | Chave secreta (`sb_secret_...` / `service_role`) usada apenas no servidor |
| `GITHUB_TOKEN` | Opcional (recomendada) | Servidor (`lib/github.ts`) | Personal Access Token do GitHub; eleva o limite de 60 para 5.000 requisições/hora |

> **Segurança:** Nenhuma dessas variáveis usa o prefixo `NEXT_PUBLIC_`. Os módulos `lib/github.ts`, `lib/supabase.ts` e `lib/wrapped.ts` importam `server-only`, impedindo em tempo de compilação que segredos ou clientes do servidor cheguem ao navegador.

### 4. Iniciar em modo de desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

---

## Mapa dos 10 Recursos do Next.js 16 (Requisito → Arquivo)

| # | Recurso | Como foi atendido | Arquivo(s) |
| --- | --- | --- | --- |
| 1 | **Sistema de Roteamento** | Rotas estáticas (`/`, `/ranking`), dinâmicas (`/[usuario]`, `/[usuario]/[tela]`), route groups `(site)` e `(player)`, e intercepting route abrindo "Compartilhar" como modal com fallback de página cheia | `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(player)/[tela]/page.tsx`, `app/(site)/[usuario]/compartilhar/page.tsx`, `app/(site)/[usuario]/@modal/default.tsx`, `app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx` |
| 2 | **Sistema de Layouts** | Layout raiz com `metadata` e `next/font`; `generateMetadata` dinâmico em `/[usuario]`; layout do usuário com slot `{modal}`; layout persistente do player que não remonta a barra de progresso entre telas | `app/layout.tsx`, `app/(site)/layout.tsx`, `app/(site)/[usuario]/layout.tsx`, `app/(site)/[usuario]/page.tsx`, `app/(site)/[usuario]/(player)/layout.tsx` |
| 3 | **Sistema de Navegação** | `<Link>` entre capa, telas, pontinhos de capítulo e compartilhamento; `useRouter` para avanço automático, toques/gestos e atalhos de teclado (`←`, `→`, `↓`, `↑`, `Espaço`) | `components/StoryPlayer.tsx`, `app/(site)/[usuario]/page.tsx` |
| 4 | **Loading e Streaming** | `loading.tsx` nas telas da retrospectiva e dois `<Suspense>` independentes na Home (estatísticas + mais vistos) e no Ranking (mais vistos + mais reagidos) | `app/(site)/[usuario]/(player)/[tela]/loading.tsx`, `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `components/WrappedLists.tsx` |
| 5 | **Tratamento de Erros** | `notFound()` com `not-found.tsx` dedicado para usuário inexistente (404 do GitHub ou tela inválida); `error.tsx` com botão "Tentar de novo" para falhas e rate limit (403/429) | `app/(site)/[usuario]/not-found.tsx`, `app/(site)/[usuario]/error.tsx`, `app/(site)/[usuario]/(player)/[tela]/error.tsx`, `lib/wrapped.ts` |
| 6 | **Server Components** | Toda busca de dados e as **5 telas da retrospectiva** são Server Components puros; `'use client'` restrito ao player (barra contínua, navegação e revelação interativa), às reações, aos formulários e ao shell do modal | **Server:** `components/WrappedSlides.tsx`, `components/WrappedLists.tsx`, `components/ShareCard.tsx`; **Client:** `components/StoryPlayer.tsx`, `components/ReactionBar.tsx`, `components/GenerateForm.tsx`, `components/ShareModalShell.tsx` |
| 7 | **Busca de Dados** | Funções `server-only` em `lib/` consultando a API REST do GitHub (com `Authorization: Bearer GITHUB_TOKEN`) e o Supabase exclusivamente no servidor | `lib/github.ts`, `lib/metrics.ts`, `lib/supabase.ts`, `lib/wrapped.ts` |
| 8 | **Sistema de Cache** | `'use cache'` + `cacheLife` + `cacheTag` (`wrapped-<usuario>`, `github-<usuario>`, `ranking`) nas chamadas ao GitHub, leitura do Wrapped e listas do ranking (sem `cookies()`/`headers()`) | `next.config.ts`, `lib/github.ts`, `lib/supabase.ts` |
| 9 | **Server Actions** | `gerarWrapped` (valida, salva e redireciona), `atualizarWrapped` (rebusca dados frescos e regrava) e `reagir` (com `useActionState` e estado pendente), invalidando cache com `updateTag` | `lib/actions.ts`, `components/GenerateForm.tsx`, `components/ReactionBar.tsx` |
| 10 | **API Routes** | `GET /api/wrapped/[usuario]` devolve o JSON salvo (ou `404`); `POST /api/wrapped/[usuario]/view` incrementa visualizações via `increment_views` e revalida tags | `app/api/wrapped/[usuario]/route.ts`, `app/api/wrapped/[usuario]/view/route.ts` |

### Adaptação documentada na estrutura de pastas

Em relação à estrutura sugerida no enunciado, o layout do player foi posicionado em `app/(site)/[usuario]/(player)/layout.tsx` (usando o route group `(player)` um nível acima de `[tela]/page.tsx`). A URL pública permanece exatamente `/[usuario]/[tela]`, mas essa organização garante que o componente `StoryPlayer` e sua barra de progresso contínua **nunca remontem** quando o segmento dinâmico `[tela]` alterna entre `numeros`, `linguagens`, `destaque`, `ritmo` e `resumo`.

---

## Endpoints da API

- `GET /api/wrapped/[usuario]` — Retorna `200` com o JSON completo salvo no Supabase (métricas, visualizações e reações) ou `404` se ainda não existir.
- `POST /api/wrapped/[usuario]/view` — Chama a função SQL `increment_views` no Supabase, revalida o cache e retorna `{ ok: true, username, views }` (ou `404` se não existir).

---

## Plano e registros de aprendizado

O plano por etapas e as anotações de aprendizado sobre cada recurso do Next.js 16 estão documentados em [`PLANO.md`](./PLANO.md).

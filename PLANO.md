# Plano de Implementação — GitHub Wrapped (Next.js 16 + Supabase)

Este plano organiza o desenvolvimento do **GitHub Wrapped** em etapas alinhadas aos **10 recursos macro do Next.js 16** exigidos na atividade prática de Programação para Internet II (IFPI).

Cada etapa foi estruturada em uma branch própria, validada e integrada na `main`, registrando abaixo os aprendizados técnicos de cada entrega.

---

## Visão das Etapas e Branches

| Etapa | Recurso(s) do Next.js 16 | Branch | Status |
| --- | --- | --- | --- |
| 0 | Setup inicial (Next.js 16, Cache Components, `next/image`, `schema.sql`) | `main` | Concluída |
| 1 | Busca de Dados + Sistema de Cache (`'use cache'`, `cacheLife`, `cacheTag`) | `feat/data-and-cache` | Concluída |
| 2 | Sistema de Layouts + Sistema de Roteamento (route group, dinâmicas, modal interceptado) | `feat/layouts-and-routing` | Concluída |
| 3 | Sistema de Navegação + Player Persistente + 5 Telas em Server Components | `feat/stories-player` | Concluída |
| 4 | Server Actions (`gerarWrapped`, `atualizarWrapped`, `reagir`, `updateTag`) | `feat/actions-and-reactions` | Concluída |
| 5 | Loading e Streaming (`loading.tsx`, `<Suspense>`) + Tratamento de Erros (`not-found.tsx`, `error.tsx`) | `feat/streaming-and-errors` | Concluída |
| 6 | API Routes (`GET /api/wrapped/[usuario]`, `POST /api/wrapped/[usuario]/view`) + Documentação | `feat/api-routes-and-docs` | Concluída |

---

## Detalhamento das Etapas e Aprendizados

### Etapa 0 — Setup do Projeto, Banco e Imagens Otimizadas
- **Escopo:** inicialização com `create-next-app@latest --yes` (Next.js 16 com `cacheComponents: true` e `partialPrefetching: true`), configuração de `images.remotePatterns` para `avatars.githubusercontent.com` (bônus `next/image`), criação de `.env.example` (sem `NEXT_PUBLIC_` para segredos) e `supabase/schema.sql` (com RLS, `GRANT`s explícitos e função RPC `increment_views`).
- **Aprendizado:** No Next.js 16, o modelo de *Cache Components* já vem habilitado no `next.config.ts` e unifica PPR e `'use cache'`. No Supabase, além de criar políticas RLS, declarar `GRANT`s explícitos para `service_role` e `anon` evita erros `permission denied` em tabelas criadas pelo SQL Editor.

### Etapa 1 — Busca de Dados (Recurso 7) e Sistema de Cache (Recurso 8)
- **Escopo:** `lib/types.ts`, `lib/metrics.ts`, `lib/github.ts` e `lib/supabase.ts` executando exclusivamente no servidor (`server-only`), com paginação de repositórios/eventos e `'use cache'`, `cacheLife` e `cacheTag` (`wrapped-<usuario>`, `ranking`, `github-<usuario>`).
- **Aprendizado:** A diretiva `'use cache'` exige que nenhuma função cacheada acesse `cookies()` ou `headers()`; por isso o cliente do Supabase foi instanciado com `@supabase/supabase-js` usando a chave secreta sem sessão de cookies. Marcar os módulos com `import 'server-only'` garante em tempo de compilação que `GITHUB_TOKEN` e `SUPABASE_SECRET_KEY` nunca vazem para o bundle do navegador.

### Etapa 2 — Sistema de Layouts (Recurso 2) e Sistema de Roteamento (Recurso 1)
- **Escopo:** layout raiz com `metadata` e `next/font` (`Unbounded`, `Space Grotesk`, `JetBrains Mono`), `generateMetadata` dinâmico em `/[usuario]`, route group `(site)`, rotas estáticas (`/`, `/ranking`), dinâmicas (`/[usuario]`, `/[usuario]/[tela]`), capa do usuário e rota interceptada `@modal/(.)compartilhar` com fallback em `/[usuario]/compartilhar`.
- **Aprendizado:** O route group `(site)` permite compartilhar cabeçalho e rodapé sem afetar a URL pública. Já a combinação de Parallel Route (`@modal`) com Intercepting Route (`(.)compartilhar`) abre o card como modal durante a navegação interna e renderiza a página completa quando o link é acessado diretamente, enquanto `generateMetadata` personaliza o título e OpenGraph do link público de cada usuário.

### Etapa 3 — Sistema de Navegação (Recurso 3) e Server Components (Recurso 6)
- **Escopo:** layout persistente em `app/(site)/[usuario]/(player)/layout.tsx` (barra de progresso contínua que não remonta entre telas), `StoryPlayer` (`'use client'`) com animações de suspense/abertura do pacote holográfico, avanço automático e setas do teclado via `useRouter`, `<Link>` entre telas, e as 5 telas puras em Server Components (`WrappedSlides.tsx`).
- **Aprendizado:** Colocar o layout do player no route group `(player)` logo acima do segmento dinâmico `[tela]` impede que o Next.js remonte a barra de progresso ao trocar de tela. Além disso, passar as 5 telas como `{children}` para o `StoryPlayer` permite criar animações interativas de suspense e abertura do pacote no cliente mantendo 100% da renderização de dados das telas em Server Components puros.

### Etapa 4 — Server Actions (Recurso 9)
- **Escopo:** `lib/actions.ts` com `gerarWrapped`, `atualizarWrapped` e `reagir`, validação de entrada no servidor, uso de `updateTag` após persistir no Supabase e integração com `useActionState` e estado pendente em `GenerateForm.tsx` e `ReactionBar.tsx`.
- **Aprendizado:** Combinar Server Actions com `useActionState` do React 19 entrega estado `isPending` e mensagens de validação sem precisar criar endpoints REST manuais para formulários. Chamar `updateTag('wrapped-' + username)` e `updateTag('ranking')` garante consistência imediata (*read-your-own-writes*), e o `redirect()` em `gerarWrapped` deve ficar fora do `try/catch` para não interceptar a exceção interna de redirecionamento do Next.js.

### Etapa 5 — Loading e Streaming (Recurso 4) e Tratamento de Erros (Recurso 5)
- **Escopo:** `loading.tsx` nas telas da retrospectiva, dois `<Suspense>` independentes na Home e dois no Ranking, `notFound()` com `not-found.tsx` dedicado para usuário inexistente e `error.tsx` com botão "Tentar de novo" para falhas ou estouro de rate limit (403/429) da API do GitHub.
- **Aprendizado:** Com `cacheComponents: true` (PPR ativo), envolver leituras dinâmicas e `params` em `<Suspense>` permite entregar o shell HTML estático imediatamente enquanto cada seção faz streaming independente. Separar respostas 404 (`notFound()` → `not-found.tsx`) de falhas/rate limit 403/429 (`error.tsx` com `reset()`) torna o tratamento de erros previsível.

### Etapa 6 — API Routes (Recurso 10) e Documentação Final
- **Escopo:** `GET /api/wrapped/[usuario]` retornando o JSON salvo (ou 404), `POST /api/wrapped/[usuario]/view` incrementando visualizações via RPC `increment_views` no Supabase, disparo único de visualização por sessão no player e `README.md` completo com mapa requisito → arquivo(s).
- **Aprendizado:** No Next.js 16, `updateTag` é exclusivo de Server Actions, enquanto em Route Handlers (`POST /api/wrapped/[usuario]/view`) a invalidação de cache deve usar `revalidateTag(tag, 'max')`. Validar com `npm run build` confirmou a geração correta das rotas estáticas (`○`), parcialmente pré-renderizadas (`◐`) e dinâmicas (`ƒ`).

import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Disc3, Eye, Flame, Share2, Sparkles, Star } from "lucide-react";
import { RefreshWrappedButton } from "@/components/GenerateForm";
import { getWrappedByUsername } from "@/lib/supabase";
import { isValidGitHubUsername, normalizeUsername, WRAPPED_YEAR } from "@/lib/types";
import { resolveWrappedRecord } from "@/lib/wrapped";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ usuario: string }>;
}): Promise<Metadata> {
  const { usuario } = await params;
  const username = normalizeUsername(decodeURIComponent(usuario));

  if (!isValidGitHubUsername(username)) {
    return { title: "Usuário não encontrado" };
  }

  const saved = await getWrappedByUsername(username, WRAPPED_YEAR).catch(
    () => null,
  );
  const displayName = saved?.data.name ?? `@${username}`;

  return {
    title: `${displayName} (@${username})`,
    description: `Confira a retrospectiva pública de @${username} no GitHub Wrapped ${WRAPPED_YEAR}.`,
    openGraph: {
      title: `${displayName} · GitHub Wrapped ${WRAPPED_YEAR}`,
      description: `Números do ano, Top 5 linguagens, repositório destaque e ritmo de código de @${username}.`,
      images: saved?.data.avatarUrl ? [saved.data.avatarUrl] : undefined,
    },
  };
}

async function CoverContent({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  const record = await resolveWrappedRecord(usuario);
  const { data, views, reactions } = record;
  const topLanguage = data.languages[0]?.name ?? "Código aberto";

  return (
    <section className="mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center justify-center py-2">
      {/* Capa inspirada no Print 1: fundo grafite granulado + auras térmicas vibrantes + card sobreposto */}
      <div className="relative flex min-h-[600px] w-full flex-col justify-between overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#121215] p-4 shadow-2xl sm:min-h-[670px] sm:rounded-[2.25rem] sm:p-6">
        {/* Auras térmicas diagonais estilo Print 1 */}
        <div className="pointer-events-none absolute -left-24 top-8 h-72 w-80 -rotate-45 rounded-full thermal-aura-lime opacity-85" />
        <div className="pointer-events-none absolute -right-24 bottom-24 h-72 w-80 -rotate-45 rounded-full thermal-aura-coral opacity-85" />
        <div className="pointer-events-none absolute left-1/2 top-16 h-40 w-40 -translate-x-1/2 rounded-full thermal-aura-lime opacity-70" />
        <div className="pointer-events-none absolute inset-0 wrapped-grain opacity-80" />

        {/* Barra superior limpa */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-full bg-black/45 px-4 font-mono text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-black/70"
          >
            ← Início
          </Link>

          <div className="flex items-center gap-2 rounded-full bg-black/45 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md">
            <Disc3 className="h-3.5 w-3.5 text-[#D4FA78]" />
            <span>Retrospectiva {data.year}</span>
          </div>

          <RefreshWrappedButton username={data.username} compact />
        </div>

        {/* Composição central sobreposta estilo Print 1 */}
        <div className="relative z-10 my-6 flex flex-col items-center text-center">
          <div className="relative flex items-center justify-center py-2">
            {/* Cartão vertical de fundo translúcido */}
            <div className="h-56 w-36 -translate-x-5 rounded-2xl border border-white/15 bg-gradient-to-b from-[#3d319c]/80 via-[#1b1636]/90 to-black/90 p-3 text-left shadow-2xl backdrop-blur-md">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 font-mono text-[9px] font-bold text-[#D4FA78]">
                <Sparkles className="h-2.5 w-2.5" />
                {data.year}
              </span>
              <div className="mt-24 space-y-1">
                <p className="font-mono text-[10px] text-white/60">TOP #1</p>
                <p className="truncate font-display text-xs font-extrabold text-white">
                  {topLanguage}
                </p>
                <p className="font-mono text-[10px] text-[#F5A497]">
                  {data.publicRepos} repos
                </p>
              </div>
            </div>

            {/* Avatar em destaque sobreposto à direita (como a capa do álbum no Print 1) */}
            <div className="-ml-10 translate-y-2 overflow-hidden rounded-2xl border-2 border-white/25 bg-[#111116] p-1.5 shadow-2xl">
              <Image
                src={data.avatarUrl}
                alt={`Avatar de ${data.name}`}
                width={156}
                height={156}
                priority
                className="h-36 w-36 rounded-xl object-cover"
              />
            </div>
          </div>

          <p className="mt-6 font-mono text-xs font-bold uppercase tracking-widest text-[#F5A497]">
            @{data.username} · Edição {data.year}
          </p>

          <p className="mt-2 text-sm text-[#F5A497]/90">
            Sua retrospectiva de código está pronta
          </p>

          <h1 className="mt-1.5 max-w-full break-words font-display text-xl font-extrabold leading-tight text-[#F5A497] sm:text-3xl">
            {data.name}
          </h1>

          {data.bio && (
            <p className="mt-3 max-w-xs line-clamp-2 text-xs leading-relaxed text-zinc-300">
              {data.bio}
            </p>
          )}
        </div>

        {/* Rodapé com botão branco principal e estatísticas rápidas */}
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-3">
            <Link
              href={`/${data.username}/numeros`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-6 py-4 text-sm font-bold text-black shadow-xl transition-transform hover:scale-[1.02] hover:bg-[#D4FA78] active:scale-[0.98]"
            >
              Começar retrospectiva
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href={`/${data.username}/compartilhar`}
              aria-label="Compartilhar"
              title="Compartilhar"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-white hover:text-black"
            >
              <Share2 className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex items-center justify-center gap-5 font-mono text-[11px] text-zinc-400">
            {data.totalStars > 0 ? (
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 text-[#D4FA78]" />
                {data.totalStars.toLocaleString("pt-BR")} estrelas
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-[#D4FA78]" />
                {data.publicRepos.toLocaleString("pt-BR")} repos públicos
              </span>
            )}
            {views > 0 && (
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5 text-[#A8A6FF]" />
                {views.toLocaleString("pt-BR")} views
              </span>
            )}
            {reactions.total > 0 && (
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-[#F5A497]" />
                {reactions.total} reações
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function UsuarioCoverPage({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto my-6 h-[670px] w-full max-w-[480px] animate-pulse rounded-[2.25rem] border border-white/10 bg-white/5" />
      }
    >
      <CoverContent params={params} />
    </Suspense>
  );
}

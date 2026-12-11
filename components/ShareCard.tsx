import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Disc3, ExternalLink } from "lucide-react";
import type { WrappedRecord } from "@/lib/types";
import { CopyShareUrlButton } from "./ShareModalShell";

interface ShareCardProps {
  record: WrappedRecord;
  isModal?: boolean;
}

export function ShareCard({ record, isModal = false }: ShareCardProps) {
  const { data, reactions, views } = record;
  const topLanguage = data.languages[0]?.name ?? "Poliglota";

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#141418] p-6 shadow-2xl">
      <div className="pointer-events-none absolute inset-0 wrapped-grain opacity-75" />

      <div className="relative">
        <div className="mb-4 flex items-center justify-between pr-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1 font-mono text-[11px] font-semibold text-[#D4FA78]">
            <Disc3 className="h-3.5 w-3.5" />
            Compartilhar · {data.year}
          </span>
          {isModal && (
            <span className="font-mono text-[10px] text-zinc-500">
              Intercepting Route
            </span>
          )}
        </div>

        {/* Preview colecionável holográfico */}
        <div className="mb-5 overflow-hidden rounded-[1.5rem] holo-collectible-card p-5 text-white">
          <div className="flex gap-3">
            <div className="min-w-0 flex-1 space-y-4">
              <div className="flex items-center gap-3">
                <Image
                  src={data.avatarUrl}
                  alt={`Avatar de ${data.name}`}
                  width={56}
                  height={56}
                  className="h-14 w-14 rounded-full border-2 border-white/75 object-cover"
                />
                <div className="min-w-0">
                  <h2 className="truncate font-display text-lg font-extrabold text-white">
                    {data.name}
                  </h2>
                  <p className="truncate font-mono text-xs text-white/80">
                    @{data.username}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-white/25 pt-3 text-left">
                <div>
                  <p className="font-mono text-[9px] font-bold uppercase text-white/75">
                    {data.totalStars > 0 ? "ESTRELAS" : "REPOS"}
                  </p>
                  <p className="font-display text-sm font-extrabold">
                    {(data.totalStars > 0
                      ? data.totalStars
                      : data.publicRepos
                    ).toLocaleString("pt-BR")}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9px] font-bold uppercase text-white/75">
                    TOP #1
                  </p>
                  <p className="truncate font-display text-sm font-extrabold">
                    {topLanguage}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9px] font-bold uppercase text-white/75">
                    {reactions.total > 0 ? "REAÇÕES" : "SEGUIDORES"}
                  </p>
                  <p className="font-display text-sm font-extrabold">
                    {(reactions.total > 0
                      ? reactions.total
                      : data.followers
                    ).toLocaleString("pt-BR")}
                  </p>
                </div>
              </div>

              <p className="font-mono text-[10px] text-white/75">
                {views.toLocaleString("pt-BR")} visualizações · /{data.username}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-center justify-between border-l border-white/25 pl-2">
              <span
                className="font-display text-[10px] font-black uppercase tracking-tight text-black/80"
                style={{ writingMode: "vertical-rl" }}
              >
                RETROSPECTIVA{data.year}
              </span>
              <span className="font-mono text-[9px] font-black text-black/70">
                N.° 1
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <CopyShareUrlButton username={data.username} />

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href={`/${data.username}/resumo`}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/15"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Ver resumo
            </Link>
            <a
              href={data.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:bg-white/15"
            >
              Perfil GitHub
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

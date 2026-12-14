import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Eye, Flame, Plus, Trophy } from "lucide-react";
import {
  MostReactedRanking,
  MostViewedRanking,
  RankingListSkeleton,
} from "@/components/WrappedLists";

export const metadata: Metadata = {
  title: "Ranking",
  description: "Os GitHub Wrappeds mais vistos e mais reagidos da comunidade.",
};

export default function RankingPage() {
  return (
    <div className="space-y-8 py-2">
      <div className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#141416] p-5 shadow-2xl sm:rounded-[2rem] sm:p-9">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-80 rounded-full thermal-aura-coral opacity-65" />
        <div className="pointer-events-none absolute -bottom-24 -left-20 h-56 w-72 rounded-full thermal-aura-lime opacity-50" />
        <div className="pointer-events-none absolute inset-0 wrapped-grain opacity-75" />

        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3.5 py-1 font-mono text-xs font-semibold text-[#A8A6FF]">
              <Trophy className="h-3.5 w-3.5" />
              Top 20 · Retrospectiva 2026
            </span>
            <h1 className="mt-3 font-display text-xl font-extrabold text-white sm:text-4xl">
              Ranking da Comunidade
            </h1>
            <p className="mt-2 max-w-xl text-sm text-zinc-300">
              Duas listas independentes carregadas em streaming com{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-[#D4FA78]">
                &lt;Suspense&gt;
              </code>{" "}
              e cacheadas via{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-[#F5A497]">
                &apos;use cache&apos;
              </code>
              .
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-3 text-xs font-bold text-black transition-transform hover:scale-105 hover:bg-[#D4FA78]"
          >
            <Plus className="h-4 w-4" />
            Gerar meu Wrapped
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Suspense independente #1: Mais vistos */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D4FA78]/15 text-[#D4FA78]">
              <Eye className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[#D4FA78]">
                Mais vistos
              </h2>
              <p className="text-xs text-zinc-400">
                Retrospectivas com mais visualizações registradas
              </p>
            </div>
          </div>

          <Suspense fallback={<RankingListSkeleton />}>
            <MostViewedRanking limit={10} />
          </Suspense>
        </section>

        {/* Suspense independente #2: Mais reagidos */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5A497]/15 text-[#F5A497]">
              <Flame className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[#F5A497]">
                Mais reagidos
              </h2>
              <p className="text-xs text-zinc-400">
                Soma de 🔥 fogo, 👏 palmas e 🤯 uau
              </p>
            </div>
          </div>

          <Suspense fallback={<RankingListSkeleton />}>
            <MostReactedRanking limit={10} />
          </Suspense>
        </section>
      </div>
    </div>
  );
}

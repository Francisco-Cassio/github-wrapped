import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { GenerateForm } from "@/components/GenerateForm";
import {
  GlobalStatsBar,
  GridSkeleton,
  MostViewedGrid,
  StatsSkeleton,
} from "@/components/WrappedLists";

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col gap-12 py-2">
      {/* Hero estilo Retrospectiva 2026: grafite granulado + auras térmicas prismáticas */}
      <section className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#141416] px-4 py-9 text-center shadow-2xl sm:rounded-[2.25rem] sm:px-12 sm:py-16">
        <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-80 rounded-full thermal-aura-lime opacity-70" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-96 rounded-full thermal-aura-coral opacity-70" />
        <div className="pointer-events-none absolute inset-0 wrapped-grain opacity-75" />

        <div className="relative mx-auto flex w-full max-w-3xl flex-col items-center">
          <span className="inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#D4FA78] backdrop-blur-md sm:px-4 sm:text-xs">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Retrospectiva 2026 · Cards N.° 1–5</span>
          </span>

          <h1 className="mt-5 w-full font-display text-[1.45rem] font-extrabold leading-[1.15] tracking-tight text-white sm:mt-6 sm:text-4xl md:text-5xl">
            Sua{" "}
            <span className="text-[#D4FA78]">Retrospectiva</span>{" "}
            <span className="text-[#A8A6FF]">2026</span> do GitHub
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            Digite seu usuário do GitHub para abrir seu pacote holográfico de
            cards com números do ano, top 5 linguagens, repositório N.° 1 e seu
            status de código.
          </p>

          <div className="mt-7 flex w-full justify-center sm:mt-8">
            <GenerateForm />
          </div>
        </div>
      </section>

      {/* Suspense #1 independente: estatísticas globais da comunidade */}
      <section aria-label="Estatísticas da comunidade">
        <Suspense fallback={<StatsSkeleton />}>
          <GlobalStatsBar />
        </Suspense>
      </section>

      {/* Suspense #2 independente: Wrappeds mais vistos */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#F5A497]">
              Comunidade 2026
            </span>
            <h2 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
              Wrappeds mais vistos
            </h2>
          </div>
          <Link
            href="/ranking"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white transition-colors hover:border-[#A8A6FF]/60 hover:bg-[#A8A6FF]/15 hover:text-[#A8A6FF]"
          >
            Ver ranking completo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense fallback={<GridSkeleton />}>
          <MostViewedGrid limit={6} />
        </Suspense>
      </section>
    </div>
  );
}

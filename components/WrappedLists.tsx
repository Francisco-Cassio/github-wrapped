import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Database, Eye, Flame, Play, Sparkles, Star } from "lucide-react";
import {
  getGlobalStats,
  getMostReactedWrappeds,
  getMostViewedWrappeds,
  isSupabaseConfigured,
} from "@/lib/supabase";
import type { RankingEntry } from "@/lib/types";

const CARD_TINTS = [
  "hover:border-[#D4FA78]/50",
  "hover:border-[#F5A497]/50",
  "hover:border-[#A8A6FF]/50",
];

function EmptyRankingState({ message }: { message: string }) {
  const configured = isSupabaseConfigured();

  return (
    <div className="rounded-3xl border border-dashed border-white/15 bg-white/[0.02] p-8 text-center">
      <Database className="mx-auto h-6 w-6 text-zinc-500" />
      <p className="mt-3 text-sm font-semibold text-zinc-200">{message}</p>
      <p className="mt-1 text-xs text-zinc-500">
        {configured
          ? "Gere o primeiro Wrapped acima para aparecer no ranking."
          : "Configure SUPABASE_URL e SUPABASE_SECRET_KEY em .env.local e execute supabase/schema.sql."}
      </p>
    </div>
  );
}

function RankingCard({
  entry,
  position,
  highlightMetric,
}: {
  entry: RankingEntry;
  position: number;
  highlightMetric: "views" | "reactions";
}) {
  const numColor =
    position === 1
      ? "text-white"
      : highlightMetric === "views"
        ? "text-[#D4FA78]"
        : "text-[#F5A497]";

  return (
    <Link
      href={`/${entry.username}`}
      className="group flex items-center gap-4 border-b border-white/15 px-2 py-4 transition-colors hover:bg-white/[0.04]"
    >
      <span
        className={`w-7 shrink-0 font-display text-lg font-bold ${numColor}`}
      >
        {position}
      </span>

      <Image
        src={entry.avatarUrl}
        alt={`Avatar de ${entry.name}`}
        width={48}
        height={48}
        className="h-12 w-12 shrink-0 rounded-xl border border-white/15 object-cover"
      />

      <div className="min-w-0 flex-1">
        <p
          className={`truncate font-display text-sm font-bold sm:text-base ${
            position === 1
              ? "text-white"
              : highlightMetric === "views"
                ? "text-[#D4FA78] group-hover:text-white"
                : "text-[#F5A497] group-hover:text-white"
          }`}
        >
          {entry.name}
        </p>
        <p className="truncate font-mono text-xs text-zinc-400">
          @{entry.username}
          {entry.topLanguage ? ` · ${entry.topLanguage}` : ""}
        </p>
      </div>

      <div className="shrink-0 text-right font-mono text-xs">
        {highlightMetric === "views" ? (
          <>
            <p className="inline-flex items-center gap-1 font-bold text-[#D4FA78]">
              <Eye className="h-3.5 w-3.5" />
              {entry.views.toLocaleString("pt-BR")}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              🔥 {entry.reactions.total}
            </p>
          </>
        ) : (
          <>
            <p className="inline-flex items-center gap-1 font-bold text-[#F5A497]">
              <Flame className="h-3.5 w-3.5" />
              {entry.reactions.total.toLocaleString("pt-BR")}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              👁 {entry.views}
            </p>
          </>
        )}
      </div>
    </Link>
  );
}

export async function GlobalStatsBar() {
  const stats = await getGlobalStats();

  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#17171b] p-5">
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          <Sparkles className="h-3.5 w-3.5 text-[#D4FA78]" />
          Retrospectivas
        </p>
        <p className="mt-2 font-display text-3xl font-extrabold text-[#D4FA78]">
          {stats.totalWrappeds.toLocaleString("pt-BR")}
        </p>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#17171b] p-5">
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          <Eye className="h-3.5 w-3.5 text-[#A8A6FF]" />
          Visualizações
        </p>
        <p className="mt-2 font-display text-3xl font-extrabold text-[#A8A6FF]">
          {stats.totalViews.toLocaleString("pt-BR")}
        </p>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#17171b] p-5">
        <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
          <Flame className="h-3.5 w-3.5 text-[#F5A497]" />
          Reações
        </p>
        <p className="mt-2 font-display text-3xl font-extrabold text-[#F5A497]">
          {stats.totalReactions.toLocaleString("pt-BR")}
        </p>
      </div>
    </div>
  );
}

export async function MostViewedGrid({ limit = 6 }: { limit?: number }) {
  const entries = await getMostViewedWrappeds(limit);

  if (entries.length === 0) {
    return (
      <EmptyRankingState message="Ainda não há Wrappeds vistos na comunidade." />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry, idx) => (
        <Link
          key={entry.id}
          href={`/${entry.username}`}
          className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#17171b] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1d1d23] ${CARD_TINTS[idx % CARD_TINTS.length]}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3.5">
              <Image
                src={entry.avatarUrl}
                alt={`Avatar de ${entry.name}`}
                width={54}
                height={54}
                className="h-14 w-14 shrink-0 rounded-full border-2 border-white/15 object-cover"
              />
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-white">
                  {entry.name}
                </p>
                <p className="truncate font-mono text-xs text-zinc-400">
                  @{entry.username}
                </p>
                {entry.topLanguage && (
                  <span className="mt-1.5 inline-block rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#A8A6FF]">
                    {entry.topLanguage}
                  </span>
                )}
              </div>
            </div>

            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform group-hover:scale-110 group-hover:bg-[#D4FA78]">
              <Play className="ml-0.5 h-3.5 w-3.5 fill-black" />
            </span>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1 text-[#D4FA78]">
              <Star className="h-3.5 w-3.5" />
              {entry.totalStars.toLocaleString("pt-BR")}
            </span>
            <span className="inline-flex items-center gap-1 text-[#A8A6FF]">
              <Eye className="h-3.5 w-3.5" />
              {entry.views.toLocaleString("pt-BR")}
            </span>
            <span className="inline-flex items-center gap-1 text-[#F5A497]">
              <Flame className="h-3.5 w-3.5" />
              {entry.reactions.total}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 text-zinc-600 group-hover:text-white" />
          </div>
        </Link>
      ))}
    </div>
  );
}

export async function MostViewedRanking({ limit = 10 }: { limit?: number }) {
  const entries = await getMostViewedWrappeds(limit);

  if (entries.length === 0) {
    return (
      <EmptyRankingState message="Nenhum Wrapped contabilizado por visualizações ainda." />
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#16161a]/90 px-4 py-2">
      {entries.map((entry, idx) => (
        <RankingCard
          key={entry.id}
          entry={entry}
          position={idx + 1}
          highlightMetric="views"
        />
      ))}
    </div>
  );
}

export async function MostReactedRanking({ limit = 10 }: { limit?: number }) {
  const entries = await getMostReactedWrappeds(limit);

  if (entries.length === 0) {
    return <EmptyRankingState message="Nenhuma reação registrada ainda." />;
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#16161a]/90 px-4 py-2">
      {entries.map((entry, idx) => (
        <RankingCard
          key={entry.id}
          entry={entry}
          position={idx + 1}
          highlightMetric="reactions"
        />
      ))}
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3 animate-pulse">
      <div className="h-24 rounded-3xl bg-white/5" />
      <div className="h-24 rounded-3xl bg-white/5" />
      <div className="h-24 rounded-3xl bg-white/5" />
    </div>
  );
}

export function GridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-pulse">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-36 rounded-3xl border border-white/10 bg-white/5"
        />
      ))}
    </div>
  );
}

export function RankingListSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="h-20 rounded-2xl border border-white/10 bg-white/5"
        />
      ))}
    </div>
  );
}

import Image from "next/image";
import {
  Clock,
  Code2,
  Disc3,
  ExternalLink,
  Flame,
  FolderGit2,
  MoonStar,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Users,
} from "lucide-react";
import type { WrappedRecord } from "@/lib/types";

interface SlideProps {
  record: WrappedRecord;
}

function getCodingStatus(topPeriod: string): {
  title: string;
  description: string;
  icon: "night" | "morning" | "afternoon" | "evening";
} {
  switch (topPeriod) {
    case "Madrugada":
      return {
        title: "Coruja do terminal",
        description:
          "Enquanto o mundo dorme, seus commits brilham no silêncio da madrugada.",
        icon: "night",
      };
    case "Manhã":
      return {
        title: "Arquiteto matinal",
        description:
          "Café na mão e código limpo antes mesmo do meio-dia chegar.",
        icon: "morning",
      };
    case "Tarde":
      return {
        title: "Construtor do sol",
        description:
          "Sua energia criativa atinge o auge bem no coração da tarde.",
        icon: "afternoon",
      };
    case "Noite":
      return {
        title: "Guardião noturno",
        description:
          "Quando o sol se põe, seu foco entra em modo turbo no teclado.",
        icon: "evening",
      };
    default:
      return {
        title: "Em pausa criativa",
        description:
          "Recarregando as energias para a próxima temporada de código.",
        icon: "night",
      };
  }
}

function PrismaticSparkle({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`pointer-events-none animate-sparkle ${className}`}
    >
      <defs>
        <linearGradient id="sparkle-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#6cf5ff" />
          <stop offset="100%" stopColor="#8b7dff" />
        </linearGradient>
      </defs>
      <path
        fill="url(#sparkle-grad)"
        d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
      />
    </svg>
  );
}

/**
 * Tela 1 (Server Component): Números do ano
 */
export function NumbersSlide({ record }: SlideProps) {
  const { data } = record;

  const hero =
    data.totalStars > 0
      ? {
          value: data.totalStars,
          intro: "Se contar, ninguém acredita!",
          label:
            data.totalStars === 1 ? "estrela recebida" : "estrelas recebidas",
        }
      : data.publicRepos > 0
        ? {
            value: data.publicRepos,
            intro: "Ideia boa não ficou só na cabeça!",
            label:
              data.publicRepos === 1
                ? "repositório público"
                : "repositórios públicos",
          }
        : {
            value: data.followers,
            intro: "Sua jornada pública no GitHub!",
            label:
              data.followers === 1
                ? "seguidor no GitHub"
                : "seguidores no GitHub",
          };

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-7 text-center">
      <div className="space-y-3">
        <p className="font-display text-base font-bold leading-snug text-[#D4FA78] sm:text-lg">
          {hero.intro}
        </p>

        <p
          className="break-all font-display text-4xl font-black tracking-tight text-[#D4FA78] sm:text-6xl"
          style={{ textShadow: "0 0 36px rgba(212, 250, 120, 0.35)" }}
        >
          {hero.value.toLocaleString("pt-BR")}
        </p>

        <p className="font-display text-base font-bold text-[#D4FA78] sm:text-lg">
          {hero.label}
        </p>
      </div>

      {/* Os 3 indicadores obrigatórios */}
      <div className="grid w-full grid-cols-3 gap-2.5 pt-1">
        <div className="rounded-2xl border border-[#D4FA78]/25 bg-black/45 px-2.5 py-3.5 text-center backdrop-blur-md">
          <FolderGit2 className="mx-auto h-4 w-4 text-[#D4FA78]" />
          <p className="mt-1.5 font-display text-lg font-extrabold text-white">
            {data.publicRepos.toLocaleString("pt-BR")}
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-[#D4FA78]/90">
            Repos públicos
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4FA78]/25 bg-black/45 px-2.5 py-3.5 text-center backdrop-blur-md">
          <Users className="mx-auto h-4 w-4 text-[#D4FA78]" />
          <p className="mt-1.5 font-display text-lg font-extrabold text-white">
            {data.followers.toLocaleString("pt-BR")}
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-[#D4FA78]/90">
            Seguidores
          </p>
        </div>

        <div className="rounded-2xl border border-[#D4FA78]/25 bg-black/45 px-2.5 py-3.5 text-center backdrop-blur-md">
          <Star className="mx-auto h-4 w-4 text-[#D4FA78]" />
          <p className="mt-1.5 font-display text-lg font-extrabold text-white">
            {data.totalStars.toLocaleString("pt-BR")}
          </p>
          <p className="mt-0.5 text-[10px] font-medium text-[#D4FA78]/90">
            Estrelas
          </p>
        </div>
      </div>

      <p className="font-mono text-[11px] text-zinc-400">
        GitHub Wrapped {data.year}
        {data.totalForks > 0
          ? ` · +${data.totalForks.toLocaleString("pt-BR")} forks acumulados`
          : ""}
      </p>
    </div>
  );
}

/**
 * Tela 2 (Server Component): Top 5 Linguagens
 */
export function LanguagesSlide({ record }: SlideProps) {
  const { data } = record;

  return (
    <div className="flex flex-1 flex-col justify-center gap-5">
      <div className="text-center">
        <h1 className="font-display text-xl font-extrabold leading-tight text-[#F5A497] sm:text-2xl">
          Suas linguagens
          <br />
          mais usadas
        </h1>
      </div>

      {data.languages.length > 0 ? (
        <ol className="divide-y divide-white/25 border-y border-white/25">
          {data.languages.map((lang, index) => {
            const isFirst = index === 0;
            return (
              <li
                key={lang.name}
                className="animate-stagger-in flex items-center justify-between gap-3 py-3.5"
                style={{ animationDelay: `${index * 110}ms` }}
              >
                <div className="flex min-w-0 items-baseline gap-4">
                  <span
                    className={`w-5 shrink-0 font-mono text-base font-medium ${
                      isFirst ? "text-white" : "text-[#F5A497]/80"
                    }`}
                  >
                    {index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p
                      className={`truncate font-display font-extrabold tracking-tight ${
                        isFirst
                          ? "text-lg text-white sm:text-2xl"
                          : "text-sm text-[#F5A497] sm:text-lg"
                      }`}
                    >
                      {lang.name}
                    </p>
                    {isFirst && (
                      <div className="mt-1.5 space-y-1.5">
                        <p className="text-xs text-white/80">
                          {lang.count}{" "}
                          {lang.count === 1
                            ? "repositório principal"
                            : "repositórios principais"}{" "}
                          · <strong>{lang.percentage}%</strong> do total
                        </p>
                        <div className="h-1.5 w-44 overflow-hidden rounded-full bg-white/20">
                          <div
                            className="h-full rounded-full bg-white"
                            style={{
                              width: `${Math.max(lang.percentage, 10)}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  {!isFirst && (
                    <span className="font-mono text-xs text-[#F5A497]/80">
                      {lang.percentage}%
                    </span>
                  )}

                  {isFirst ? (
                    <span
                      className="flex h-4 items-end gap-[3px]"
                      aria-hidden="true"
                    >
                      <span className="h-4 w-[3px] rounded-full bg-white animate-eq-1" />
                      <span className="h-4 w-[3px] rounded-full bg-white animate-eq-2" />
                      <span className="h-4 w-[3px] rounded-full bg-white animate-eq-3" />
                    </span>
                  ) : (
                    <span className="text-xs text-[#F5A497]" aria-hidden="true">
                      ▶
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="rounded-2xl border border-white/15 bg-black/40 p-6 text-center text-sm text-zinc-300">
          Nenhum repositório público com linguagem principal identificada foi
          encontrado para @{data.username}.
        </div>
      )}
    </div>
  );
}

/**
 * Tela 3 (Server Component): Repositório destaque — Card Colecionável N.º 1
 */
export function HighlightRepoSlide({ record }: SlideProps) {
  const { data } = record;
  const repo = data.topRepo;

  if (!repo) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-white/15 bg-black/45 p-6 text-center text-sm text-zinc-300">
        Nenhum repositório público encontrado para destacar.
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center gap-3.5">
      <PrismaticSparkle className="absolute left-2 top-0 h-6 w-6" />
      <PrismaticSparkle className="absolute right-3 top-4 h-5 w-5" />
      <PrismaticSparkle className="absolute bottom-8 left-1 h-7 w-7" />
      <PrismaticSparkle className="absolute bottom-1 right-4 h-8 w-8" />

      <p className="font-display text-xl font-extrabold tracking-wide text-[#A8A6FF]">
        N.° 1
      </p>

      <div className="relative w-full max-w-[355px] overflow-hidden rounded-[1.85rem] holo-collectible-card p-5 text-white">
        <div className="flex gap-3">
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
            <div className="mx-auto flex h-36 w-36 flex-col items-center justify-center rounded-full border-2 border-white/55 bg-[#121126]/80 p-4 text-center shadow-inner backdrop-blur-md">
              {repo.stars > 0 ? (
                <>
                  <Star className="h-8 w-8 fill-[#FFE600] text-[#FFE600]" />
                  <p className="mt-1.5 font-display text-2xl font-black text-white">
                    {repo.stars.toLocaleString("pt-BR")}
                  </p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-indigo-200">
                    {repo.stars === 1 ? "estrela" : "estrelas"}
                  </p>
                </>
              ) : (
                <>
                  <Code2 className="h-8 w-8 text-[#D4FA78]" />
                  <p className="mt-2 max-w-[105px] truncate font-display text-sm font-black text-white">
                    {repo.language ?? "Projeto"}
                  </p>
                  <p className="mt-0.5 font-mono text-[9px] uppercase tracking-widest text-indigo-200">
                    Destaque #{data.year}
                  </p>
                </>
              )}
            </div>

            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-white/75">
                Repositório destaque
              </p>
              <h1 className="mt-0.5 truncate font-display text-base font-extrabold leading-tight text-white sm:text-xl">
                {repo.name}
              </h1>
              {repo.description?.trim() && (
                <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-white/85">
                  {repo.description.trim()}
                </p>
              )}
            </div>

            {(repo.language || repo.forks > 0 || repo.stars > 0) && (
              <div className="grid grid-cols-2 gap-3 border-t border-white/30 pt-3">
                {repo.language && (
                  <div>
                    <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-white/75">
                      LINGUAGEM
                    </p>
                    <p className="mt-0.5 truncate font-display text-sm font-extrabold text-white">
                      {repo.language}
                    </p>
                  </div>
                )}
                {repo.forks > 0 ? (
                  <div>
                    <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-white/75">
                      FORKS #
                    </p>
                    <p className="mt-0.5 font-display text-sm font-extrabold text-white">
                      {repo.forks.toLocaleString("pt-BR")}
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="font-mono text-[9px] font-bold uppercase tracking-wider text-white/75">
                      EDIÇÃO
                    </p>
                    <p className="mt-0.5 font-display text-sm font-extrabold text-white">
                      {data.year}
                    </p>
                  </div>
                )}
              </div>
            )}

            <a
              href={repo.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-black/45 px-4 py-2 text-xs font-bold text-white backdrop-blur-md transition-colors hover:bg-black/75"
            >
              Abrir no GitHub
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="flex shrink-0 flex-col items-center justify-between border-l border-white/25 pl-2.5">
            <div className="flex flex-col items-center gap-1.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black text-white">
                <Disc3 className="h-3 w-3" />
              </span>
              <span
                className="font-display text-[11px] font-black uppercase tracking-tight text-black/85"
                style={{ writingMode: "vertical-rl" }}
              >
                RETROSPECTIVA{data.year}
              </span>
            </div>

            <span
              className="font-mono text-[9px] font-bold uppercase tracking-widest text-black/65"
              style={{ writingMode: "vertical-rl" }}
            >
              REPOSITÓRIO N.° 1
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Tela 4 (Server Component): Ritmo e Status de Código (últimos 30 dias / até 300 eventos)
 */
export function RhythmSlide({ record }: SlideProps) {
  const { rhythm } = record.data;
  const status = getCodingStatus(rhythm.topPeriod);
  const maxDayCount = Math.max(
    1,
    ...rhythm.dayCounts.map((item) => item.count),
  );

  const StatusIcon =
    status.icon === "morning"
      ? Sunrise
      : status.icon === "afternoon"
        ? Sun
        : status.icon === "evening"
          ? Sunset
          : MoonStar;

  return (
    <div className="flex flex-1 flex-col items-center justify-between gap-4 text-center">
      <div>
        <p className="text-sm font-semibold text-[#A8A6FF]">
          Seu status de código
        </p>
        <h1 className="mt-1 font-display text-xl font-extrabold leading-tight text-[#A8A6FF] sm:text-3xl">
          {status.title}
        </h1>
      </div>

      <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-[#c3bfff] via-[#5d62e8] to-[#ff7d95] p-[2px] shadow-2xl shadow-[#5d62e8]/45">
        <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#151427] text-white">
          <StatusIcon className="h-9 w-9 text-[#A8A6FF]" />
          <span className="mt-1 font-mono text-[10px] font-bold text-indigo-200">
            {rhythm.topHourRange}
          </span>
        </div>
      </div>

      <p className="max-w-sm text-xs leading-relaxed text-[#d3d2ff] sm:text-sm">
        {status.description} Seu pico foi{" "}
        <strong className="text-white">{rhythm.topDay}</strong> no período da{" "}
        <strong className="text-white">
          {rhythm.topPeriod.toLowerCase()} ({rhythm.topHourRange})
        </strong>
        .
      </p>

      <div className="w-full space-y-3 rounded-2xl border border-white/10 bg-black/40 p-3.5 backdrop-blur-md">
        <div className="grid h-16 grid-cols-7 items-end gap-1.5">
          {rhythm.dayCounts.map((day) => {
            const heightPct =
              day.count === 0
                ? 14
                : Math.max(24, Math.round((day.count / maxDayCount) * 100));
            const isTop = day.label === rhythm.topDay && day.count > 0;
            return (
              <div
                key={day.shortLabel}
                title={`${day.label}: ${day.count} eventos`}
                className="flex h-full flex-col items-center justify-end gap-1"
              >
                <div
                  className={`w-full rounded-t-md ${
                    isTop
                      ? "bg-gradient-to-t from-[#5d62e8] to-[#D4FA78]"
                      : "bg-white/20"
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
                <span className="font-mono text-[9px] text-zinc-400">
                  {day.shortLabel}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
          {rhythm.periodCounts.map((period) => {
            const isTop =
              period.label === rhythm.topPeriod && period.count > 0;
            return (
              <span
                key={period.label}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[10px] font-bold ${
                  isTop
                    ? "bg-[#A8A6FF] text-black shadow"
                    : "bg-white/5 text-zinc-300"
                }`}
              >
                <Clock className="h-2.5 w-2.5" />
                {period.label}
                {period.count > 0 ? ` · ${period.count}` : ""}
              </span>
            );
          })}
        </div>
      </div>

      {/* Nota discreta exigida pelo enunciado (últimos 30 dias / até 300 eventos) */}
      <p className="text-center font-mono text-[10px] text-zinc-400">
        Últimos 30 dias · {rhythm.analyzedEvents} de até 300 eventos públicos
      </p>
    </div>
  );
}

/**
 * Tela 5 (Server Component): Card de Resumo Final + slots de Reações e Atualização
 */
export function SummarySlide({
  record,
  reactionsSlot,
  refreshSlot,
}: SlideProps & {
  reactionsSlot?: React.ReactNode;
  refreshSlot?: React.ReactNode;
}) {
  const { data, reactions, views } = record;
  const status = getCodingStatus(data.rhythm.topPeriod);

  return (
    <div className="animate-story-enter flex flex-1 flex-col justify-between gap-4">
      <div className="relative overflow-hidden rounded-[1.75rem] border border-[#A8A6FF]/35 bg-gradient-to-b from-[#3d349e]/80 via-[#221d4f]/85 to-[#141418]/95 p-5 shadow-xl">
        <div className="flex items-center gap-3.5">
          <Image
            src={data.avatarUrl}
            alt={`Avatar de ${data.name}`}
            width={64}
            height={64}
            className="h-16 w-16 shrink-0 rounded-full border-2 border-white/60 object-cover shadow-lg"
          />
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#D4FA78]">
              <Sparkles className="h-3 w-3" />
              Retrospectiva {data.year}
            </span>
            <h1 className="truncate font-display text-lg font-extrabold text-white">
              {data.name}
            </h1>
            <p className="truncate font-mono text-xs text-[#A8A6FF]">
              @{data.username} · {status.title}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/15 pt-4">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Top Linguagens
            </p>
            <ol className="mt-1.5 space-y-1 text-xs font-bold text-white/85">
              {data.languages.length > 0 ? (
                data.languages.slice(0, 5).map((lang, index) => (
                  <li key={lang.name} className="truncate">
                    <span className="mr-1.5 font-mono text-white/45">
                      {index + 1}
                    </span>
                    <span className={index === 0 ? "text-white" : ""}>
                      {lang.name}
                    </span>
                  </li>
                ))
              ) : (
                <li className="text-zinc-400">Sem linguagens</li>
              )}
            </ol>
          </div>

          <div className="flex flex-col justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Números
              </p>
              {data.totalStars > 0 ? (
                <>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#D4FA78]">
                    ★ {data.totalStars.toLocaleString("pt-BR")}
                  </p>
                  <p className="font-mono text-[11px] text-zinc-300">
                    {data.publicRepos} repos · {data.followers} seg.
                  </p>
                </>
              ) : (
                <>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#D4FA78]">
                    {data.publicRepos.toLocaleString("pt-BR")} repos
                  </p>
                  <p className="font-mono text-[11px] text-zinc-300">
                    {data.followers} seguidores
                  </p>
                </>
              )}
            </div>

            {data.topRepo && (
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Destaque N.° 1
                </p>
                <p className="mt-0.5 truncate text-xs font-bold text-[#F5A497]">
                  {data.topRepo.name}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 text-[11px] text-zinc-300">
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Flame className="h-3.5 w-3.5 text-[#F5A497]" />
            🔥 {reactions.fogo} · 👏 {reactions.palmas} · 🤯 {reactions.uau}
          </span>
          <span className="font-mono text-zinc-400">
            {views.toLocaleString("pt-BR")} views
          </span>
        </div>
      </div>

      {reactionsSlot}

      {refreshSlot && <div className="flex justify-center">{refreshSlot}</div>}
    </div>
  );
}

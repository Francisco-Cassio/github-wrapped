import {
  WRAPPED_YEAR,
  type GitHubEvent,
  type GitHubRepo,
  type GitHubUser,
  type LanguageMetric,
  type RhythmMetric,
  type TopRepoMetric,
  type WrappedMetrics,
} from "./types";

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Java: "#b07219",
  "C#": "#178600",
  "C++": "#f34b7d",
  C: "#555555",
  Go: "#00add8",
  Rust: "#dea584",
  PHP: "#4f5d95",
  Ruby: "#701516",
  Swift: "#f05138",
  Kotlin: "#a97bff",
  Dart: "#00b4ab",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Vue: "#41b883",
  Svelte: "#ff3e00",
  Astro: "#ff5a03",
};

const FALLBACK_COLORS = [
  "#10b981",
  "#38bdf8",
  "#f472b6",
  "#fbbf24",
  "#a78bfa",
];

const WEEKDAYS = [
  { label: "Domingo", shortLabel: "Dom" },
  { label: "Segunda-feira", shortLabel: "Seg" },
  { label: "Terça-feira", shortLabel: "Ter" },
  { label: "Quarta-feira", shortLabel: "Qua" },
  { label: "Quinta-feira", shortLabel: "Qui" },
  { label: "Sexta-feira", shortLabel: "Sex" },
  { label: "Sábado", shortLabel: "Sáb" },
] as const;

const TIME_PERIODS = [
  { label: "Madrugada", range: "00h–06h" },
  { label: "Manhã", range: "06h–12h" },
  { label: "Tarde", range: "12h–18h" },
  { label: "Noite", range: "18h–00h" },
] as const;

function computeLanguages(repos: GitHubRepo[]): LanguageMetric[] {
  const counts = new Map<string, number>();

  for (const repo of repos) {
    if (!repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }

  const totalWithLanguage = Array.from(counts.values()).reduce(
    (sum, n) => sum + n,
    0,
  );

  if (totalWithLanguage === 0) return [];

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count], idx) => ({
      name,
      count,
      percentage: Math.round((count / totalWithLanguage) * 100),
      color:
        LANGUAGE_COLORS[name] ??
        FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
    }));
}

function computeTopRepo(repos: GitHubRepo[]): TopRepoMetric | null {
  if (repos.length === 0) return null;

  const sorted = [...repos].sort((a, b) => {
    if (b.stargazers_count !== a.stargazers_count) {
      return b.stargazers_count - a.stargazers_count;
    }
    if (b.forks_count !== a.forks_count) {
      return b.forks_count - a.forks_count;
    }
    // Em empate (ex.: 0 estrelas), prioriza repositórios autorais com linguagem e descrição
    const scoreA =
      (a.fork ? 0 : 4) + (a.language ? 2 : 0) + (a.description?.trim() ? 1 : 0);
    const scoreB =
      (b.fork ? 0 : 4) + (b.language ? 2 : 0) + (b.description?.trim() ? 1 : 0);
    if (scoreB !== scoreA) {
      return scoreB - scoreA;
    }
    return (
      new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
  });

  const best = sorted[0];
  return {
    name: best.name,
    fullName: best.full_name,
    description: best.description,
    stars: best.stargazers_count,
    forks: best.forks_count,
    language: best.language,
    htmlUrl: best.html_url,
  };
}

function computeRhythm(events: GitHubEvent[]): RhythmMetric {
  const dayTotals = Array.from({ length: 7 }, () => 0);
  const periodTotals = Array.from({ length: 4 }, () => 0);

  for (const event of events) {
    const parsed = new Date(event.created_at);
    if (Number.isNaN(parsed.getTime())) continue;

    // Ajusta para o fuso de Brasília (UTC-3) de forma determinística no servidor
    const brtDate = new Date(parsed.getTime() - 3 * 60 * 60 * 1000);
    const dayIdx = brtDate.getUTCDay();
    const hour = brtDate.getUTCHours();

    dayTotals[dayIdx] += 1;

    const periodIdx = Math.min(3, Math.floor(hour / 6));
    periodTotals[periodIdx] += 1;
  }

  const dayCounts = WEEKDAYS.map((day, index) => ({
    label: day.label,
    shortLabel: day.shortLabel,
    count: dayTotals[index],
  }));

  const periodCounts = TIME_PERIODS.map((period, index) => ({
    label: period.label,
    range: period.range,
    count: periodTotals[index],
  }));

  const topDayEntry = dayCounts.reduce((best, curr) =>
    curr.count > best.count ? curr : best,
  );

  const topPeriodEntry = periodCounts.reduce((best, curr) =>
    curr.count > best.count ? curr : best,
  );

  return {
    topDay: events.length > 0 ? topDayEntry.label : "Sem eventos recentes",
    topPeriod:
      events.length > 0 ? topPeriodEntry.label : "Sem atividade registrada",
    topHourRange: events.length > 0 ? topPeriodEntry.range : "--",
    analyzedEvents: events.length,
    dayCounts,
    periodCounts,
    note: "A API pública de eventos do GitHub retorna apenas os últimos 30 dias (limite máximo de 300 eventos).",
  };
}

export function calculateWrappedMetrics(
  user: GitHubUser,
  repos: GitHubRepo[],
  events: GitHubEvent[],
  year = WRAPPED_YEAR,
): WrappedMetrics {
  const totalStars = repos.reduce(
    (sum, repo) => sum + (repo.stargazers_count ?? 0),
    0,
  );
  const totalForks = repos.reduce(
    (sum, repo) => sum + (repo.forks_count ?? 0),
    0,
  );

  return {
    username: user.login.toLowerCase(),
    name: user.name?.trim() || user.login,
    avatarUrl: user.avatar_url,
    bio: user.bio,
    profileUrl: user.html_url,
    year,
    publicRepos: user.public_repos,
    followers: user.followers,
    following: user.following,
    totalStars,
    totalForks,
    languages: computeLanguages(repos),
    topRepo: computeTopRepo(repos),
    rhythm: computeRhythm(events),
    generatedAt: new Date().toISOString(),
  };
}

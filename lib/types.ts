export const WRAPPED_YEAR = 2026;

export const SLIDE_KEYS = [
  "numeros",
  "linguagens",
  "destaque",
  "ritmo",
  "resumo",
] as const;

export type SlideKey = (typeof SLIDE_KEYS)[number];

export const SLIDE_LABELS: Record<SlideKey, string> = {
  numeros: "Números do ano",
  linguagens: "Linguagens",
  destaque: "Repositório destaque",
  ritmo: "Ritmo",
  resumo: "Resumo",
};

export const REACTION_KINDS = ["fogo", "palmas", "uau"] as const;

export type ReactionKind = (typeof REACTION_KINDS)[number];

export interface ReactionCounts {
  fogo: number;
  palmas: number;
  uau: number;
  total: number;
}

export interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  fork: boolean;
  updated_at: string;
}

export interface GitHubEvent {
  id: string;
  type: string;
  created_at: string;
}

export interface LanguageMetric {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export interface TopRepoMetric {
  name: string;
  fullName: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  htmlUrl: string;
}

export interface RhythmDayCount {
  label: string;
  shortLabel: string;
  count: number;
}

export interface RhythmPeriodCount {
  label: string;
  range: string;
  count: number;
}

export interface RhythmMetric {
  topDay: string;
  topPeriod: string;
  topHourRange: string;
  analyzedEvents: number;
  dayCounts: RhythmDayCount[];
  periodCounts: RhythmPeriodCount[];
  note: string;
}

export interface WrappedMetrics {
  username: string;
  name: string;
  avatarUrl: string;
  bio: string | null;
  profileUrl: string;
  year: number;
  publicRepos: number;
  followers: number;
  following: number;
  totalStars: number;
  totalForks: number;
  languages: LanguageMetric[];
  topRepo: TopRepoMetric | null;
  rhythm: RhythmMetric;
  generatedAt: string;
}

export interface WrappedRecord {
  id: string;
  username: string;
  year: number;
  data: WrappedMetrics;
  views: number;
  created_at: string;
  updated_at: string;
  reactions: ReactionCounts;
}

export interface RankingEntry {
  id: string;
  username: string;
  name: string;
  avatarUrl: string;
  year: number;
  views: number;
  totalStars: number;
  topLanguage: string | null;
  reactions: ReactionCounts;
  updatedAt: string;
}

export interface GlobalStats {
  totalWrappeds: number;
  totalViews: number;
  totalReactions: number;
}

export function isValidSlideKey(value: string): value is SlideKey {
  return (SLIDE_KEYS as readonly string[]).includes(value);
}

export function isValidReactionKind(value: string): value is ReactionKind {
  return (REACTION_KINDS as readonly string[]).includes(value);
}

export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@+/, "").toLowerCase();
}

export function isValidGitHubUsername(username: string): boolean {
  return /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i.test(username);
}

import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import {
  normalizeUsername,
  type GitHubEvent,
  type GitHubRepo,
  type GitHubUser,
} from "./types";

const GITHUB_API_BASE = "https://api.github.com";

export class GitHubNotFoundError extends Error {
  readonly status = 404;

  constructor(username: string) {
    super(`Usuário "${username}" não encontrado no GitHub.`);
    this.name = "GitHubNotFoundError";
  }
}

export class GitHubRateLimitError extends Error {
  readonly status: number;
  readonly resetAt: string | null;

  constructor(status: number, resetEpoch: string | null) {
    const resetAt = resetEpoch
      ? new Date(Number(resetEpoch) * 1000).toISOString()
      : null;
    super(
      "Limite de requisições da API do GitHub atingido (403/429). Configure GITHUB_TOKEN no servidor ou tente novamente em alguns minutos.",
    );
    this.name = "GitHubRateLimitError";
    this.status = status;
    this.resetAt = resetAt;
  }
}

export class GitHubApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
  }
}

function buildGitHubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "github-wrapped-nextjs16",
  };

  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
}

async function githubFetchJson<T>(
  path: string,
  username: string,
  options?: { allowUnprocessableEmpty?: boolean; bypassNextCache?: boolean },
): Promise<T> {
  const res = await fetch(`${GITHUB_API_BASE}${path}`, {
    headers: buildGitHubHeaders(),
    cache: options?.bypassNextCache ? "no-store" : undefined,
  });

  if (res.status === 404) {
    throw new GitHubNotFoundError(username);
  }

  if (res.status === 403 || res.status === 429) {
    const remaining = res.headers.get("x-ratelimit-remaining");
    if (res.status === 429 || remaining === "0") {
      throw new GitHubRateLimitError(
        res.status,
        res.headers.get("x-ratelimit-reset"),
      );
    }
    throw new GitHubRateLimitError(
      res.status,
      res.headers.get("x-ratelimit-reset"),
    );
  }

  if (res.status === 422 && options?.allowUnprocessableEmpty) {
    return [] as unknown as T;
  }

  if (!res.ok) {
    throw new GitHubApiError(
      res.status,
      `Falha ao consultar a API do GitHub (HTTP ${res.status}).`,
    );
  }

  return (await res.json()) as T;
}

async function fetchReposPages(
  username: string,
  bypassNextCache = false,
): Promise<GitHubRepo[]> {
  const collected: GitHubRepo[] = [];

  // Pagina até 300 repositórios (3 páginas de 100) para soma fiel de estrelas e destaque
  for (let page = 1; page <= 3; page += 1) {
    const batch = await githubFetchJson<GitHubRepo[]>(
      `/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated&page=${page}`,
      username,
      { bypassNextCache },
    );

    collected.push(...batch);
    if (batch.length < 100) {
      break;
    }
  }

  return collected;
}

async function fetchEventsPages(
  username: string,
  bypassNextCache = false,
): Promise<GitHubEvent[]> {
  const collected: GitHubEvent[] = [];

  // A API pública de eventos retorna no máximo 300 eventos (3 páginas de 100) dos últimos 30 dias
  for (let page = 1; page <= 3; page += 1) {
    const batch = await githubFetchJson<GitHubEvent[]>(
      `/users/${encodeURIComponent(username)}/events/public?per_page=100&page=${page}`,
      username,
      { allowUnprocessableEmpty: true, bypassNextCache },
    );

    collected.push(...batch);
    if (batch.length < 100) {
      break;
    }
  }

  return collected;
}

export async function fetchGitHubUser(rawUsername: string): Promise<GitHubUser> {
  "use cache";

  const username = normalizeUsername(rawUsername);
  cacheLife("hours");
  cacheTag(`github-${username}`, `wrapped-${username}`);

  return githubFetchJson<GitHubUser>(
    `/users/${encodeURIComponent(username)}`,
    username,
  );
}

export async function fetchGitHubRepos(
  rawUsername: string,
): Promise<GitHubRepo[]> {
  "use cache";

  const username = normalizeUsername(rawUsername);
  cacheLife("hours");
  cacheTag(`github-${username}`, `wrapped-${username}`);

  return fetchReposPages(username, false);
}

export async function fetchGitHubEvents(
  rawUsername: string,
): Promise<GitHubEvent[]> {
  "use cache";

  const username = normalizeUsername(rawUsername);
  cacheLife("hours");
  cacheTag(`github-${username}`, `wrapped-${username}`);

  return fetchEventsPages(username, false);
}

export async function fetchGitHubProfileBundle(rawUsername: string): Promise<{
  user: GitHubUser;
  repos: GitHubRepo[];
  events: GitHubEvent[];
}> {
  "use cache";

  const username = normalizeUsername(rawUsername);
  cacheLife("hours");
  cacheTag(`github-${username}`, `wrapped-${username}`);

  const [user, repos, events] = await Promise.all([
    fetchGitHubUser(username),
    fetchGitHubRepos(username),
    fetchGitHubEvents(username),
  ]);

  return { user, repos, events };
}

/**
 * Busca dados frescos diretamente do GitHub sem cache, usada pela Server Action
 * de atualização explícita (botão "Atualizar").
 */
export async function fetchGitHubProfileFresh(rawUsername: string): Promise<{
  user: GitHubUser;
  repos: GitHubRepo[];
  events: GitHubEvent[];
}> {
  const username = normalizeUsername(rawUsername);

  const [user, repos, events] = await Promise.all([
    githubFetchJson<GitHubUser>(
      `/users/${encodeURIComponent(username)}`,
      username,
      { bypassNextCache: true },
    ),
    fetchReposPages(username, true),
    fetchEventsPages(username, true),
  ]);

  return { user, repos, events };
}

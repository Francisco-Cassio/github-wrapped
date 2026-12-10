import "server-only";

import { notFound } from "next/navigation";
import {
  fetchGitHubProfileBundle,
  GitHubNotFoundError,
} from "./github";
import { calculateWrappedMetrics } from "./metrics";
import {
  getWrappedByUsername,
  isSupabaseConfigured,
  upsertWrapped,
} from "./supabase";
import {
  isValidGitHubUsername,
  normalizeUsername,
  WRAPPED_YEAR,
  type WrappedRecord,
} from "./types";

/**
 * Resolve o Wrapped de um usuário a partir do banco (cacheado).
 * Caso ainda não esteja salvo no Supabase, busca da API do GitHub:
 * - 404 do GitHub aciona notFound()
 * - 403/429 ou falhas de rede sobem para error.tsx
 */
export async function resolveWrappedRecord(
  rawUsername: string,
  year = WRAPPED_YEAR,
): Promise<WrappedRecord> {
  const username = normalizeUsername(decodeURIComponent(rawUsername));

  if (!isValidGitHubUsername(username)) {
    notFound();
  }

  const cached = await getWrappedByUsername(username, year);
  if (cached) {
    return cached;
  }

  let bundle;
  try {
    bundle = await fetchGitHubProfileBundle(username);
  } catch (error) {
    if (error instanceof GitHubNotFoundError) {
      notFound();
    }
    throw error;
  }

  const metrics = calculateWrappedMetrics(
    bundle.user,
    bundle.repos,
    bundle.events,
    year,
  );

  if (isSupabaseConfigured()) {
    return upsertWrapped(username, year, metrics);
  }

  const now = new Date().toISOString();
  return {
    id: `local-${username}-${year}`,
    username,
    year,
    data: metrics,
    views: 0,
    created_at: now,
    updated_at: now,
    reactions: { fogo: 0, palmas: 0, uau: 0, total: 0 },
  };
}

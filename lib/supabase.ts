import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import {
  WRAPPED_YEAR,
  normalizeUsername,
  type GlobalStats,
  type RankingEntry,
  type ReactionCounts,
  type ReactionKind,
  type WrappedMetrics,
  type WrappedRecord,
} from "./types";

interface WrappedRow {
  id: string;
  username: string;
  year: number;
  data: WrappedMetrics;
  views: number;
  created_at: string;
  updated_at: string;
}

interface ReactionRow {
  wrapped_id: string;
  kind: ReactionKind;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SECRET_KEY?.trim(),
  );
}

/**
 * Cliente Supabase exclusivamente de servidor, sem cookies() ou headers().
 * Seguro para uso dentro de funções com 'use cache'.
 */
export function getSupabaseServerClient(): SupabaseClient {
  const url = process.env.SUPABASE_URL?.trim();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();

  if (!url || !secretKey) {
    throw new Error(
      "Configuração do Supabase ausente. Defina SUPABASE_URL e SUPABASE_SECRET_KEY em .env.local.",
    );
  }

  return createClient(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function emptyReactions(): ReactionCounts {
  return { fogo: 0, palmas: 0, uau: 0, total: 0 };
}

function aggregateReactions(
  rows: ReactionRow[],
): Map<string, ReactionCounts> {
  const map = new Map<string, ReactionCounts>();

  for (const row of rows) {
    const current = map.get(row.wrapped_id) ?? emptyReactions();
    if (row.kind === "fogo" || row.kind === "palmas" || row.kind === "uau") {
      current[row.kind] += 1;
      current.total += 1;
    }
    map.set(row.wrapped_id, current);
  }

  return map;
}

function toRankingEntry(
  row: WrappedRow,
  reactions: ReactionCounts,
): RankingEntry {
  return {
    id: row.id,
    username: row.username,
    name: row.data?.name ?? row.username,
    avatarUrl:
      row.data?.avatarUrl ?? `https://avatars.githubusercontent.com/${row.username}`,
    year: row.year,
    views: row.views ?? 0,
    totalStars: row.data?.totalStars ?? 0,
    topLanguage: row.data?.languages?.[0]?.name ?? null,
    reactions,
    updatedAt: row.updated_at,
  };
}

export async function getWrappedByUsername(
  rawUsername: string,
  year = WRAPPED_YEAR,
): Promise<WrappedRecord | null> {
  "use cache";

  const username = normalizeUsername(rawUsername);
  cacheLife("hours");
  cacheTag(`wrapped-${username}`, "ranking");

  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = getSupabaseServerClient();

  const { data: wrappedRow, error } = await supabase
    .from("wrapped")
    .select("id, username, year, data, views, created_at, updated_at")
    .eq("username", username)
    .eq("year", year)
    .maybeSingle<WrappedRow>();

  if (error) {
    throw new Error(`Erro ao consultar Wrapped no Supabase: ${error.message}`);
  }

  if (!wrappedRow) {
    return null;
  }

  const { data: reactionRows, error: reactionsError } = await supabase
    .from("reactions")
    .select("wrapped_id, kind")
    .eq("wrapped_id", wrappedRow.id)
    .returns<ReactionRow[]>();

  if (reactionsError) {
    throw new Error(
      `Erro ao consultar reações no Supabase: ${reactionsError.message}`,
    );
  }

  const counts = aggregateReactions(reactionRows ?? []).get(wrappedRow.id) ?? emptyReactions();

  return {
    ...wrappedRow,
    reactions: counts,
  };
}

export async function getMostViewedWrappeds(
  limit = 8,
): Promise<RankingEntry[]> {
  "use cache";

  cacheLife("minutes");
  cacheTag("ranking");

  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = getSupabaseServerClient();

  const { data: rows, error } = await supabase
    .from("wrapped")
    .select("id, username, year, data, views, created_at, updated_at")
    .order("views", { ascending: false })
    .order("updated_at", { ascending: false })
    .limit(limit)
    .returns<WrappedRow[]>();

  if (error) {
    throw new Error(`Erro ao buscar ranking por visualizações: ${error.message}`);
  }

  if (!rows || rows.length === 0) {
    return [];
  }

  const ids = rows.map((row) => row.id);
  const { data: reactionRows, error: reactionsError } = await supabase
    .from("reactions")
    .select("wrapped_id, kind")
    .in("wrapped_id", ids)
    .returns<ReactionRow[]>();

  if (reactionsError) {
    throw new Error(
      `Erro ao buscar reações do ranking: ${reactionsError.message}`,
    );
  }

  const reactionsByWrapped = aggregateReactions(reactionRows ?? []);

  return rows.map((row) =>
    toRankingEntry(row, reactionsByWrapped.get(row.id) ?? emptyReactions()),
  );
}

export async function getMostReactedWrappeds(
  limit = 8,
): Promise<RankingEntry[]> {
  "use cache";

  cacheLife("minutes");
  cacheTag("ranking");

  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = getSupabaseServerClient();

  const { data: rows, error } = await supabase
    .from("wrapped")
    .select("id, username, year, data, views, created_at, updated_at")
    .order("updated_at", { ascending: false })
    .limit(100)
    .returns<WrappedRow[]>();

  if (error) {
    throw new Error(`Erro ao buscar Wrappeds para ranking: ${error.message}`);
  }

  if (!rows || rows.length === 0) {
    return [];
  }

  const ids = rows.map((row) => row.id);
  const { data: reactionRows, error: reactionsError } = await supabase
    .from("reactions")
    .select("wrapped_id, kind")
    .in("wrapped_id", ids)
    .returns<ReactionRow[]>();

  if (reactionsError) {
    throw new Error(`Erro ao agregar reações do ranking: ${reactionsError.message}`);
  }

  const reactionsByWrapped = aggregateReactions(reactionRows ?? []);

  return rows
    .map((row) =>
      toRankingEntry(row, reactionsByWrapped.get(row.id) ?? emptyReactions()),
    )
    .sort((a, b) => {
      if (b.reactions.total !== a.reactions.total) {
        return b.reactions.total - a.reactions.total;
      }
      return b.views - a.views;
    })
    .slice(0, limit);
}

export async function getGlobalStats(): Promise<GlobalStats> {
  "use cache";

  cacheLife("minutes");
  cacheTag("ranking");

  if (!isSupabaseConfigured()) {
    return { totalWrappeds: 0, totalViews: 0, totalReactions: 0 };
  }

  const supabase = getSupabaseServerClient();

  const [{ data: wrappedRows, error: wrappedError }, { count: reactionsCount, error: reactionsError }] =
    await Promise.all([
      supabase.from("wrapped").select("views").returns<{ views: number }[]>(),
      supabase.from("reactions").select("id", { count: "exact", head: true }),
    ]);

  if (wrappedError) {
    throw new Error(`Erro ao carregar estatísticas globais: ${wrappedError.message}`);
  }

  if (reactionsError) {
    throw new Error(`Erro ao contar reações globais: ${reactionsError.message}`);
  }

  const totalWrappeds = wrappedRows?.length ?? 0;
  const totalViews = (wrappedRows ?? []).reduce(
    (sum, item) => sum + (item.views ?? 0),
    0,
  );

  return {
    totalWrappeds,
    totalViews,
    totalReactions: reactionsCount ?? 0,
  };
}

export async function upsertWrapped(
  rawUsername: string,
  year: number,
  metrics: WrappedMetrics,
): Promise<WrappedRecord> {
  const username = normalizeUsername(rawUsername);
  const supabase = getSupabaseServerClient();

  const now = new Date().toISOString();

  const { data: row, error } = await supabase
    .from("wrapped")
    .upsert(
      {
        username,
        year,
        data: metrics,
        updated_at: now,
      },
      { onConflict: "username,year" },
    )
    .select("id, username, year, data, views, created_at, updated_at")
    .single<WrappedRow>();

  if (error || !row) {
    throw new Error(
      `Erro ao salvar Wrapped no Supabase: ${error?.message ?? "sem retorno"}`,
    );
  }

  const { data: reactionRows } = await supabase
    .from("reactions")
    .select("wrapped_id, kind")
    .eq("wrapped_id", row.id)
    .returns<ReactionRow[]>();

  return {
    ...row,
    reactions: aggregateReactions(reactionRows ?? []).get(row.id) ?? emptyReactions(),
  };
}

export async function addReaction(
  wrappedId: string,
  kind: ReactionKind,
): Promise<void> {
  const supabase = getSupabaseServerClient();

  const { error } = await supabase.from("reactions").insert({
    wrapped_id: wrappedId,
    kind,
  });

  if (error) {
    throw new Error(`Erro ao registrar reação no Supabase: ${error.message}`);
  }
}

export async function incrementWrappedViews(
  rawUsername: string,
  year = WRAPPED_YEAR,
): Promise<{ id: string; views: number } | null> {
  const username = normalizeUsername(rawUsername);
  const supabase = getSupabaseServerClient();

  const { data: existing, error: selectError } = await supabase
    .from("wrapped")
    .select("id, views")
    .eq("username", username)
    .eq("year", year)
    .maybeSingle<{ id: string; views: number }>();

  if (selectError) {
    throw new Error(
      `Erro ao localizar Wrapped para contabilizar visualização: ${selectError.message}`,
    );
  }

  if (!existing) {
    return null;
  }

  const { error: rpcError } = await supabase.rpc("increment_views", {
    w: existing.id,
  });

  if (rpcError) {
    throw new Error(
      `Erro ao incrementar visualizações (increment_views): ${rpcError.message}`,
    );
  }

  return {
    id: existing.id,
    views: existing.views + 1,
  };
}

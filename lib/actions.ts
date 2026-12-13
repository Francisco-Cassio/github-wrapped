"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  fetchGitHubProfileBundle,
  fetchGitHubProfileFresh,
  GitHubNotFoundError,
  GitHubRateLimitError,
} from "./github";
import { calculateWrappedMetrics } from "./metrics";
import {
  addReaction,
  isSupabaseConfigured,
  upsertWrapped,
} from "./supabase";
import {
  isValidGitHubUsername,
  isValidReactionKind,
  normalizeUsername,
  WRAPPED_YEAR,
  type ReactionKind,
} from "./types";

export interface GenerateActionState {
  error: string | null;
}

export interface ReactionActionState {
  ok: boolean;
  error: string | null;
  lastKind: ReactionKind | null;
}

export interface RefreshActionState {
  ok: boolean;
  message: string | null;
  error: string | null;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function gerarWrapped(
  _prevState: GenerateActionState,
  formData: FormData,
): Promise<GenerateActionState> {
  const rawInput = formData.get("username");

  if (typeof rawInput !== "string" || !rawInput.trim()) {
    return { error: "Informe um nome de usuário do GitHub." };
  }

  const username = normalizeUsername(rawInput);

  if (!isValidGitHubUsername(username)) {
    return {
      error:
        "Nome de usuário inválido. Use apenas letras, números e hífens (sem espaços).",
    };
  }

  try {
    const bundle = await fetchGitHubProfileBundle(username);
    const metrics = calculateWrappedMetrics(
      bundle.user,
      bundle.repos,
      bundle.events,
      WRAPPED_YEAR,
    );

    if (isSupabaseConfigured()) {
      await upsertWrapped(username, WRAPPED_YEAR, metrics);
      updateTag(`wrapped-${username}`);
      updateTag("ranking");
    }
  } catch (error) {
    if (error instanceof GitHubNotFoundError) {
      return { error: `Usuário "@${username}" não foi encontrado no GitHub.` };
    }
    if (error instanceof GitHubRateLimitError) {
      return {
        error:
          "Limite de requisições da API do GitHub atingido. Aguarde alguns minutos ou configure GITHUB_TOKEN no servidor.",
      };
    }
    return {
      error:
        error instanceof Error
          ? error.message
          : "Não foi possível gerar o Wrapped agora. Tente novamente.",
    };
  }

  redirect(`/${username}`);
}

export async function atualizarWrapped(
  _prevState: RefreshActionState,
  formData: FormData,
): Promise<RefreshActionState> {
  const rawInput = formData.get("username");

  if (typeof rawInput !== "string" || !rawInput.trim()) {
    return {
      ok: false,
      message: null,
      error: "Usuário não informado para atualização.",
    };
  }

  const username = normalizeUsername(rawInput);

  if (!isValidGitHubUsername(username)) {
    return {
      ok: false,
      message: null,
      error: "Nome de usuário inválido.",
    };
  }

  try {
    const bundle = await fetchGitHubProfileFresh(username);
    const metrics = calculateWrappedMetrics(
      bundle.user,
      bundle.repos,
      bundle.events,
      WRAPPED_YEAR,
    );

    if (isSupabaseConfigured()) {
      await upsertWrapped(username, WRAPPED_YEAR, metrics);
    }

    updateTag(`github-${username}`);
    updateTag(`wrapped-${username}`);
    updateTag("ranking");

    return {
      ok: true,
      message: "Wrapped atualizado com dados frescos do GitHub!",
      error: null,
    };
  } catch (error) {
    if (error instanceof GitHubRateLimitError) {
      return {
        ok: false,
        message: null,
        error:
          "Limite da API do GitHub atingido (403/429). Tente novamente mais tarde.",
      };
    }
    return {
      ok: false,
      message: null,
      error:
        error instanceof Error
          ? error.message
          : "Erro ao atualizar dados do GitHub.",
    };
  }
}

export async function reagir(
  _prevState: ReactionActionState,
  formData: FormData,
): Promise<ReactionActionState> {
  const wrappedId = formData.get("wrappedId");
  const rawUsername = formData.get("username");
  const rawKind = formData.get("kind");

  if (
    typeof wrappedId !== "string" ||
    typeof rawUsername !== "string" ||
    typeof rawKind !== "string"
  ) {
    return {
      ok: false,
      error: "Dados da reação incompletos.",
      lastKind: null,
    };
  }

  const username = normalizeUsername(rawUsername);

  if (!isValidGitHubUsername(username) || !isValidReactionKind(rawKind)) {
    return {
      ok: false,
      error: "Reação inválida. Escolha fogo, palmas ou uau.",
      lastKind: null,
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      error:
        "Configure SUPABASE_URL e SUPABASE_SECRET_KEY em .env.local para salvar reações no banco.",
      lastKind: null,
    };
  }

  if (!UUID_REGEX.test(wrappedId)) {
    return {
      ok: false,
      error: "Gere o Wrapped com o banco conectado antes de reagir.",
      lastKind: null,
    };
  }

  try {
    await addReaction(wrappedId, rawKind);
    updateTag(`wrapped-${username}`);
    updateTag("ranking");

    return {
      ok: true,
      error: null,
      lastKind: rawKind,
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Erro ao registrar reação no banco.",
      lastKind: null,
    };
  }
}

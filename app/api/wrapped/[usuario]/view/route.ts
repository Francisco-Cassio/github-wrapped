import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { incrementWrappedViews, isSupabaseConfigured } from "@/lib/supabase";
import {
  isValidGitHubUsername,
  normalizeUsername,
  WRAPPED_YEAR,
} from "@/lib/types";

export async function POST(
  _request: Request,
  context: { params: Promise<{ usuario: string }> },
) {
  const { usuario } = await context.params;
  const username = normalizeUsername(decodeURIComponent(usuario));

  if (!isValidGitHubUsername(username)) {
    return NextResponse.json(
      { error: "Nome de usuário inválido." },
      { status: 400 },
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Supabase não configurado no servidor. Defina SUPABASE_URL e SUPABASE_SECRET_KEY.",
      },
      { status: 503 },
    );
  }

  try {
    const updated = await incrementWrappedViews(username, WRAPPED_YEAR);

    if (!updated) {
      return NextResponse.json(
        { error: `Wrapped de "@${username}" não encontrado.` },
        { status: 404 },
      );
    }

    revalidateTag(`wrapped-${username}`, "max");
    revalidateTag("ranking", "max");

    return NextResponse.json(
      {
        ok: true,
        username,
        views: updated.views,
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Erro interno ao registrar visualização.",
      },
      { status: 500 },
    );
  }
}

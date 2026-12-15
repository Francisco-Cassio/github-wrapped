import { NextResponse } from "next/server";
import { getWrappedByUsername, isSupabaseConfigured } from "@/lib/supabase";
import {
  isValidGitHubUsername,
  normalizeUsername,
  WRAPPED_YEAR,
} from "@/lib/types";

export async function GET(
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
    const record = await getWrappedByUsername(username, WRAPPED_YEAR);

    if (!record) {
      return NextResponse.json(
        { error: `Wrapped de "@${username}" não encontrado.` },
        { status: 404 },
      );
    }

    return NextResponse.json(record, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Erro interno ao consultar o Wrapped.",
      },
      { status: 500 },
    );
  }
}

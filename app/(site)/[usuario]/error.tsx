"use client";

import Link from "next/link";
import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";

export default function UsuarioError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isRateLimit =
    error.message.includes("403") ||
    error.message.includes("429") ||
    error.message.toLowerCase().includes("limite");

  return (
    <section className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center py-12 text-center">
      <div className="w-full rounded-[2rem] border border-amber-400/25 bg-gradient-to-b from-zinc-900/95 to-zinc-950 p-8 shadow-2xl">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
          <AlertTriangle className="h-7 w-7" />
        </span>

        <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
          {isRateLimit ? "Rate Limit · HTTP 403 / 429" : "Falha ao carregar"}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">
          {isRateLimit
            ? "Limite da API do GitHub atingido"
            : "Não foi possível carregar este Wrapped"}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          {error.message ||
            "Ocorreu um erro temporário ao consultar a API do GitHub ou o banco de dados."}
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-300"
          >
            <RefreshCw className="h-4 w-4" />
            Tentar de novo
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-zinc-200 transition-colors hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para a Home
          </Link>
        </div>
      </div>
    </section>
  );
}

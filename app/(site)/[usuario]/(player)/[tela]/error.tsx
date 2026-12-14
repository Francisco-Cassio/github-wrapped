"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function SlideError({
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
    <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
        <AlertTriangle className="h-6 w-6" />
      </span>

      <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-wider text-amber-300">
        {isRateLimit ? "Limite de requisições atingido" : "Erro na tela"}
      </p>
      <h2 className="mt-1.5 text-xl font-bold text-white">
        Ops! Falha ao carregar os dados
      </h2>
      <p className="mt-2 max-w-md text-sm text-zinc-400">
        {error.message ||
          "A API do GitHub ou o banco não respondeu a tempo. Tente novamente."}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-300"
        >
          <RefreshCw className="h-4 w-4" />
          Tentar de novo
        </button>
        <Link
          href="/"
          className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition-colors hover:bg-white/10"
        >
          Ir para a Home
        </Link>
      </div>
    </div>
  );
}

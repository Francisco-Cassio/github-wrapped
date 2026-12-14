import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function UsuarioNotFound() {
  return (
    <section className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center py-12 text-center">
      <div className="w-full rounded-[2rem] border border-white/15 bg-gradient-to-b from-zinc-900/90 to-zinc-950 p-8 shadow-2xl">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-400/30 bg-rose-400/10 text-rose-300">
          <SearchX className="h-7 w-7" />
        </span>

        <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-rose-300">
          404 · Perfil não encontrado
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
          Usuário inexistente no GitHub
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          Não encontramos este perfil público no GitHub (ou a tela solicitada
          não existe). Verifique se o nome de usuário foi digitado corretamente
          e tente novamente.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-zinc-950 transition-colors hover:bg-emerald-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para a Home
          </Link>
          <Link
            href="/ranking"
            className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-zinc-200 transition-colors hover:bg-white/10"
          >
            Ver Ranking
          </Link>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useActionState, useState } from "react";
import { ArrowRight, AtSign, Check, Loader2, RefreshCw } from "lucide-react";
import {
  atualizarWrapped,
  gerarWrapped,
  type GenerateActionState,
  type RefreshActionState,
} from "@/lib/actions";

const INITIAL_GENERATE_STATE: GenerateActionState = { error: null };
const INITIAL_REFRESH_STATE: RefreshActionState = {
  ok: false,
  message: null,
  error: null,
};

const SUGGESTED_USERS = [
  { handle: "vercel", accent: "hover:border-[#D4FA78]/60 hover:text-[#D4FA78]" },
  { handle: "torvalds", accent: "hover:border-[#F5A497]/60 hover:text-[#F5A497]" },
  { handle: "gaearon", accent: "hover:border-[#A8A6FF]/60 hover:text-[#A8A6FF]" },
  { handle: "shadcn", accent: "hover:border-white/50 hover:text-white" },
];

export function GenerateForm() {
  const [state, formAction, isPending] = useActionState(
    gerarWrapped,
    INITIAL_GENERATE_STATE,
  );
  const [username, setUsername] = useState("");

  return (
    <div className="w-full max-w-xl min-w-0">
      <form action={formAction} className="space-y-3">
        <div className="flex w-full min-w-0 flex-col gap-2 rounded-[1.5rem] border border-white/15 bg-black/60 p-2 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center sm:rounded-full">
          <div className="relative min-w-0 flex-1">
            <AtSign className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D4FA78]" />
            <input
              type="text"
              name="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Usuário do GitHub (ex.: torvalds)"
              autoComplete="off"
              spellCheck={false}
              required
              disabled={isPending}
              aria-label="Usuário do GitHub"
              className="h-12 w-full rounded-full bg-transparent pl-10 pr-4 font-mono text-sm font-medium text-white placeholder:font-sans placeholder:text-zinc-500 focus:outline-none disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-7 text-sm font-bold text-black shadow-lg transition-all hover:scale-[1.02] hover:bg-[#D4FA78] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                Gerar Wrapped
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>

        {state.error && (
          <p
            role="alert"
            className="rounded-2xl border border-[#F5A497]/40 bg-[#F5A497]/15 px-4 py-3 text-left text-xs font-medium text-[#ffd8d1]"
          >
            {state.error}
          </p>
        )}
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-400">
        <span>Testar com:</span>
        {SUGGESTED_USERS.map((item) => (
          <button
            key={item.handle}
            type="button"
            disabled={isPending}
            onClick={() => setUsername(item.handle)}
            className={`rounded-full border border-white/10 bg-white/5 px-3.5 py-1 font-mono text-zinc-300 transition-colors disabled:opacity-50 ${item.accent}`}
          >
            @{item.handle}
          </button>
        ))}
      </div>
    </div>
  );
}

export function RefreshWrappedButton({
  username,
  compact = false,
}: {
  username: string;
  compact?: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    atualizarWrapped,
    INITIAL_REFRESH_STATE,
  );

  return (
    <div className="flex flex-col items-center gap-1">
      <form action={formAction}>
        <input type="hidden" name="username" value={username} />
        <button
          type="submit"
          disabled={isPending}
          className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/10 font-mono font-semibold text-zinc-100 backdrop-blur-md transition-colors hover:border-[#D4FA78]/60 hover:bg-[#D4FA78]/15 hover:text-[#D4FA78] disabled:cursor-not-allowed disabled:opacity-60 ${
            compact ? "px-3.5 py-2 text-[11px]" : "px-4 py-2.5 text-xs"
          }`}
        >
          {state.ok && !isPending ? (
            <Check className="h-3.5 w-3.5 text-[#D4FA78]" />
          ) : (
            <RefreshCw
              className={`h-3.5 w-3.5 ${isPending ? "animate-spin text-[#D4FA78]" : ""}`}
            />
          )}
          {isPending ? "Atualizando..." : "Atualizar"}
        </button>
      </form>

      {state.message && !isPending && (
        <p className="font-mono text-[10px] text-[#D4FA78]">{state.message}</p>
      )}
      {state.error && (
        <p role="alert" className="text-[10px] text-[#F5A497]">
          {state.error}
        </p>
      )}
    </div>
  );
}

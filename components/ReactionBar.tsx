"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { reagir, type ReactionActionState } from "@/lib/actions";
import type { ReactionCounts, ReactionKind } from "@/lib/types";

interface ReactionBarProps {
  wrappedId: string;
  username: string;
  counts: ReactionCounts;
}

const INITIAL_STATE: ReactionActionState = {
  ok: false,
  error: null,
  lastKind: null,
};

const OPTIONS: {
  kind: ReactionKind;
  emoji: string;
  label: string;
}[] = [
  { kind: "fogo", emoji: "🔥", label: "Fogo" },
  { kind: "palmas", emoji: "👏", label: "Palmas" },
  { kind: "uau", emoji: "🤯", label: "Uau" },
];

export function ReactionBar({
  wrappedId,
  username,
  counts,
}: ReactionBarProps) {
  const [state, formAction, isPending] = useActionState(reagir, INITIAL_STATE);

  return (
    <div className="rounded-2xl border border-white/15 bg-black/45 p-3.5 backdrop-blur-md">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-400">
          Reaja a esta retrospectiva
        </p>
        {isPending ? (
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#D4FA78]">
            <Loader2 className="h-3 w-3 animate-spin" />
            Salvando...
          </span>
        ) : state.ok && state.lastKind ? (
          <span className="font-mono text-[10px] font-bold text-[#D4FA78]">
            Salvo!
          </span>
        ) : null}
      </div>

      <form action={formAction} className="grid grid-cols-3 gap-2">
        <input type="hidden" name="wrappedId" value={wrappedId} />
        <input type="hidden" name="username" value={username} />

        {OPTIONS.map((option) => (
          <button
            key={option.kind}
            type="submit"
            name="kind"
            value={option.kind}
            disabled={isPending}
            className="group flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-white transition-all hover:border-[#A8A6FF] hover:bg-[#A8A6FF]/20 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="text-sm transition-transform group-hover:scale-125">
              {option.emoji}
            </span>
            <span className="hidden text-[11px] text-zinc-200 sm:inline">
              {option.label}
            </span>
            <span className="rounded-full bg-white/15 px-1.5 py-0.5 font-mono text-[11px] text-[#D4FA78]">
              {counts[option.kind]}
            </span>
          </button>
        ))}
      </form>

      {state.error && (
        <p role="alert" className="mt-2 text-[11px] text-[#F5A497]">
          {state.error}
        </p>
      )}
    </div>
  );
}

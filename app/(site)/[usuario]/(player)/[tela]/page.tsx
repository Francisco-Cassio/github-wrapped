import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ReactionBar } from "@/components/ReactionBar";
import { RefreshWrappedButton } from "@/components/GenerateForm";
import {
  HighlightRepoSlide,
  LanguagesSlide,
  NumbersSlide,
  RhythmSlide,
  SummarySlide,
} from "@/components/WrappedSlides";
import { isValidSlideKey } from "@/lib/types";
import { resolveWrappedRecord } from "@/lib/wrapped";

async function SlideContent({
  params,
}: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  const { usuario, tela } = await params;

  if (!isValidSlideKey(tela)) {
    notFound();
  }

  const record = await resolveWrappedRecord(usuario);

  switch (tela) {
    case "numeros":
      return <NumbersSlide record={record} />;
    case "linguagens":
      return <LanguagesSlide record={record} />;
    case "destaque":
      return <HighlightRepoSlide record={record} />;
    case "ritmo":
      return <RhythmSlide record={record} />;
    case "resumo":
      return (
        <SummarySlide
          record={record}
          reactionsSlot={
            <ReactionBar
              wrappedId={record.id}
              username={record.username}
              counts={record.reactions}
            />
          }
          refreshSlot={<RefreshWrappedButton username={record.username} compact />}
        />
      );
  }
}

export default function WrappedSlidePage({
  params,
}: {
  params: Promise<{ usuario: string; tela: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-1 flex-col justify-between gap-5 animate-pulse">
          <div className="space-y-3">
            <div className="h-6 w-36 rounded-full bg-white/10" />
            <div className="h-9 w-3/4 rounded-xl bg-white/10" />
            <div className="h-4 w-2/3 rounded-lg bg-white/5" />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="h-32 rounded-2xl bg-white/10" />
            <div className="h-32 rounded-2xl bg-white/10" />
            <div className="h-32 rounded-2xl bg-white/10" />
          </div>
          <div className="h-12 rounded-2xl bg-white/5" />
        </div>
      }
    >
      <SlideContent params={params} />
    </Suspense>
  );
}

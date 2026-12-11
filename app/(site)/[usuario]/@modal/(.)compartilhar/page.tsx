import { Suspense } from "react";
import { ShareCard } from "@/components/ShareCard";
import { ShareModalShell } from "@/components/ShareModalShell";
import { resolveWrappedRecord } from "@/lib/wrapped";

async function ShareModalContent({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  const record = await resolveWrappedRecord(usuario);

  return <ShareCard record={record} isModal />;
}

export default function ShareModalPage({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <ShareModalShell>
      <Suspense
        fallback={
          <div className="h-80 animate-pulse rounded-3xl border border-white/15 bg-zinc-900/90 p-6" />
        }
      >
        <ShareModalContent params={params} />
      </Suspense>
    </ShareModalShell>
  );
}

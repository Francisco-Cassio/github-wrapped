import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ShareCard } from "@/components/ShareCard";
import { resolveWrappedRecord } from "@/lib/wrapped";

async function ShareFullContent({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  const { usuario } = await params;
  const record = await resolveWrappedRecord(usuario);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center py-6">
      <Link
        href={`/${record.username}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-400 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para a capa de @{record.username}
      </Link>
      <ShareCard record={record} />
    </div>
  );
}

export default function ShareFullPage({
  params,
}: {
  params: Promise<{ usuario: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto my-12 h-96 w-full max-w-lg animate-pulse rounded-3xl border border-white/10 bg-white/5" />
      }
    >
      <ShareFullContent params={params} />
    </Suspense>
  );
}

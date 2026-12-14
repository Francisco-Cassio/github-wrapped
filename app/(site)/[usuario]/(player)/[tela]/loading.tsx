export default function SlideLoading() {
  return (
    <div
      className="flex flex-1 flex-col justify-between gap-6 animate-pulse"
      aria-busy="true"
      aria-label="Carregando tela da retrospectiva"
    >
      <div className="space-y-3">
        <div className="h-6 w-40 rounded-full bg-emerald-400/15" />
        <div className="h-10 w-3/4 rounded-xl bg-white/10" />
        <div className="h-4 w-2/3 rounded-lg bg-white/5" />
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="h-36 rounded-2xl border border-white/10 bg-white/[0.04]" />
        <div className="h-36 rounded-2xl border border-white/10 bg-white/[0.04]" />
        <div className="h-36 rounded-2xl border border-white/10 bg-white/[0.04]" />
      </div>

      <div className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.03]" />
    </div>
  );
}

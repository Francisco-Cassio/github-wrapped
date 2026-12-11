import Link from "next/link";
import { Disc3, Sparkles, Trophy } from "lucide-react";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#111113]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-6">
          <Link
            href="/"
            className="group flex min-w-0 items-center gap-2 text-xs font-bold tracking-tight text-white sm:gap-2.5 sm:text-sm"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-black shadow-lg transition-transform duration-300 group-hover:scale-105 sm:h-9 sm:w-9">
              <Disc3 className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <span className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <span className="truncate font-display text-xs font-bold tracking-tight text-white sm:text-sm">
                GitHub Wrapped
              </span>
              <span className="hidden rounded-full bg-[#D4FA78] px-2 py-0.5 font-mono text-[10px] font-extrabold text-black xs:inline-block sm:inline-block">
                2026
              </span>
            </span>
          </Link>

          <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:bg-white/10 hover:text-white sm:gap-1.5 sm:px-3.5 sm:text-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#D4FA78]" />
              Gerar
            </Link>
            <Link
              href="/ranking"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white transition-all hover:border-[#A8A6FF]/60 hover:bg-[#A8A6FF]/15 hover:text-[#A8A6FF] sm:gap-1.5 sm:px-3.5 sm:text-sm"
            >
              <Trophy className="h-3.5 w-3.5 text-[#F5A497]" />
              Ranking
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-3 py-5 sm:px-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-white/10 py-5 text-xs text-zinc-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <p className="text-zinc-400">
            GitHub Wrapped · Retrospectiva 2026 em Next.js 16 + Supabase
          </p>
          <p className="font-mono text-zinc-600">
            Programação para Internet II · IFPI
          </p>
        </div>
      </footer>
    </div>
  );
}

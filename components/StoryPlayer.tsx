"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Disc3,
  MoonStar,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";
import {
  SLIDE_KEYS,
  SLIDE_LABELS,
  WRAPPED_YEAR,
  isValidSlideKey,
  type SlideKey,
} from "@/lib/types";

const AUTO_ADVANCE_MS = 10000;
const TICK_MS = 100;

function StageBackdrop({ slide }: { slide: SlideKey }) {
  switch (slide) {
    case "numeros":
      return (
        <>
          <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-80 -rotate-12 rounded-full thermal-aura-lime opacity-90" />
          <div className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-96 -rotate-12 rounded-full thermal-aura-lime opacity-90" />
        </>
      );
    case "linguagens":
      return (
        <>
          <div className="pointer-events-none absolute -top-28 left-1/2 h-60 w-[130%] -translate-x-1/2 rounded-full thermal-aura-coral opacity-85" />
          <div className="pointer-events-none absolute -bottom-24 left-1/2 h-44 w-[135%] -translate-x-1/2 -rotate-3 rounded-full thermal-aura-rainbow opacity-85" />
        </>
      );
    case "destaque":
      return (
        <>
          <div className="pointer-events-none absolute -left-20 top-10 h-72 w-72 rounded-full bg-[#4b3bd4]/45 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-16 h-72 w-72 rounded-full bg-[#3628a8]/55 blur-3xl" />
        </>
      );
    case "ritmo":
      return (
        <>
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#5b4ce6]/35 blur-3xl" />
          <div className="pointer-events-none absolute -left-4 top-20 h-44 w-3 rotate-[-32deg] rounded-full prism-streak opacity-80" />
          <div className="pointer-events-none absolute right-6 top-16 h-36 w-2.5 rotate-[28deg] rounded-full prism-streak opacity-70" />
          <div className="pointer-events-none absolute bottom-24 left-10 h-32 w-2.5 rotate-[24deg] rounded-full prism-streak opacity-65" />
          <div className="pointer-events-none absolute bottom-16 right-8 h-40 w-3 rotate-[-25deg] rounded-full prism-streak opacity-75" />
        </>
      );
    case "resumo":
      return (
        <>
          <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-80 -translate-x-1/2 rounded-full bg-[#5643d8]/45 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full thermal-aura-rainbow opacity-45" />
        </>
      );
  }
}

/**
 * Cortina interativa de suspense / abertura do pacote holográfico dentro do Player,
 * preservando o conteúdo das 5 telas como Server Components puros via {children}.
 */
function SlideRevealStage({
  slide,
  usuario,
  phase,
  onStartReveal,
  children,
}: {
  slide: SlideKey;
  usuario: string;
  phase: "intro" | "suspense" | "revealed";
  onStartReveal: () => void;
  children: React.ReactNode;
}) {
  const dragStartX = useRef<number | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (phase !== "suspense") return;
    const interval = window.setInterval(() => {
      setTick((prev) => prev + 1);
    }, 95);
    return () => window.clearInterval(interval);
  }, [phase]);

  if (slide === "resumo" || phase === "revealed") {
    return (
      <div
        className={
          slide === "resumo"
            ? "flex flex-1 flex-col justify-center"
            : "animate-reveal-boom flex flex-1 flex-col justify-center"
        }
      >
        {children}
      </div>
    );
  }

  // Capítulo 3: Pacote de Cards Holográfico que rasga ("Rrrac!") enquanto o Server Component emerge
  if (slide === "destaque") {
    const isTearing = phase === "suspense";

    return (
      <div className="animate-story-enter relative flex flex-1 flex-col items-center justify-center gap-4">
        <div className="relative flex w-full max-w-[345px] items-center justify-center">
          {isTearing && (
            <div className="animate-card-emerge relative z-10 w-full">
              {children}
            </div>
          )}

          <button
            type="button"
            onClick={onStartReveal}
            onPointerDown={(event) => {
              dragStartX.current = event.clientX;
            }}
            onPointerMove={(event) => {
              if (dragStartX.current === null || isTearing) return;
              if (Math.abs(event.clientX - dragStartX.current) > 24) {
                dragStartX.current = null;
                onStartReveal();
              }
            }}
            onPointerUp={() => {
              dragStartX.current = null;
            }}
            onPointerCancel={() => {
              dragStartX.current = null;
            }}
            onTouchStart={(event) => {
              event.stopPropagation();
              if (event.touches.length === 1) {
                dragStartX.current = event.touches[0].clientX;
              }
            }}
            onTouchMove={(event) => {
              event.stopPropagation();
              if (
                dragStartX.current === null ||
                isTearing ||
                event.touches.length !== 1
              ) {
                return;
              }
              if (Math.abs(event.touches[0].clientX - dragStartX.current) > 22) {
                dragStartX.current = null;
                onStartReveal();
              }
            }}
            onTouchEnd={(event) => {
              event.stopPropagation();
              dragStartX.current = null;
            }}
            aria-label="Rasgar pacote de cards para revelar repositório destaque"
            className={`touch-none select-none text-left text-black focus:outline-none ${
              isTearing
                ? "pointer-events-none absolute inset-0 z-20 flex flex-col justify-center"
                : "relative w-full cursor-pointer transition-transform duration-300 hover:scale-[1.02] hover:-rotate-1 active:scale-[0.98]"
            }`}
          >
            <div
              className={`relative overflow-hidden rounded-t-xl holo-foil-pack ${
                isTearing ? "animate-pack-tear-top" : ""
              }`}
            >
              <div className="h-4 w-full holo-crimp border-b border-black/15" />
              <div className="flex items-center justify-between px-5 py-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-black/10 px-2.5 py-0.5 font-mono text-[10px] font-black uppercase text-black">
                  Deslize ou clique →
                </span>
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-white">
                  <Disc3 className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="border-b-2 border-dashed border-black/30" />
            </div>

            {isTearing && (
              <div className="pointer-events-none relative z-30 -my-1.5 flex justify-center">
                <div className="animate-tear-burst h-4 w-[115%] rounded-full bg-gradient-to-r from-[#6cf5ff] via-white to-[#D4FA78] blur-sm" />
              </div>
            )}

            <div
              className={`relative overflow-hidden rounded-b-xl holo-foil-pack ${
                isTearing ? "animate-pack-body-drop" : ""
              }`}
            >
              {!isTearing && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-24 animate-holo-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent"
                />
              )}

              <div className="relative flex min-h-[300px] justify-between px-5 py-6">
                <div className="flex max-w-[215px] flex-col justify-between">
                  <div className="my-auto">
                    <p className="font-display text-[1.45rem] font-extrabold leading-[1.06] tracking-tight text-black sm:text-[1.85rem]">
                      Seu
                      <br />
                      repositório
                      <br />
                      destaque
                    </p>
                  </div>
                  <span className="pt-4 font-mono text-[11px] font-black uppercase tracking-tight text-black">
                    PACOTE DE CARDS
                  </span>
                </div>

                <div className="flex flex-col items-center justify-between pl-2">
                  <span
                    className="font-display text-[14px] font-black uppercase tracking-tight text-black"
                    style={{ writingMode: "vertical-rl" }}
                  >
                    RETROSPECTIVA{WRAPPED_YEAR}
                  </span>
                  <span className="font-mono text-[11px] font-black text-black">
                    N.° 1
                  </span>
                </div>
              </div>

              <div className="h-4 w-full holo-crimp border-t border-black/15" />
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={onStartReveal}
          disabled={isTearing}
          className="text-center text-xs font-semibold text-zinc-300 transition-colors hover:text-white disabled:opacity-70"
        >
          {isTearing ? (
            <span className="font-display text-sm font-extrabold text-[#D4FA78]">
              Rrrac! ✨
            </span>
          ) : (
            <>
              Deslize ou clique pra rasgar ·{" "}
              <span className="font-mono text-[#A8A6FF]">Rrrac!</span>
            </>
          )}
        </button>
      </div>
    );
  }

  // Capítulo 1: Orbe pulsante -> Contagem embaralhada de suspense
  if (slide === "numeros") {
    if (phase === "suspense") {
      const scrambleValue = ((tick * 173 + 29) % 899) + 100;
      const phrases = [
        "Contando cada repositório...",
        "Somando seu impacto...",
        "Preparando a revelação...",
      ];
      const phrase = phrases[Math.min(phrases.length - 1, Math.floor(tick / 4))];

      return (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <div className="relative flex h-44 w-44 items-center justify-center">
            <span className="animate-suspense-ring absolute inset-0 rounded-full border-2 border-[#D4FA78]" />
            <span className="animate-suspense-ring-delayed absolute inset-2 rounded-full border-2 border-[#6cf5ff]" />
            <p className="font-display text-5xl font-black tracking-tight text-[#D4FA78]/85 blur-[1px]">
              {scrambleValue}
            </p>
          </div>
          <p className="animate-pulse font-display text-sm font-bold text-[#D4FA78]">
            {phrase}
          </p>
        </div>
      );
    }

    return (
      <div className="animate-story-enter flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <span className="animate-suspense-ring absolute inset-0 rounded-full border-2 border-[#D4FA78]/60" />
          <span className="animate-suspense-ring-delayed absolute inset-0 rounded-full border border-[#D4FA78]/40" />
          <div className="animate-suspense-breathe relative flex h-16 w-16 items-center justify-center rounded-full bg-[#D4FA78]/15 text-[#D4FA78] ring-1 ring-[#D4FA78]/50 backdrop-blur-md">
            <Sparkles className="h-7 w-7" />
          </div>
        </div>

        <span className="rounded-full border border-[#D4FA78]/35 bg-black/45 px-4 py-1.5 font-mono text-xs font-semibold text-[#D4FA78]">
          Capítulo 01 · Números de {WRAPPED_YEAR}
        </span>

        <h2 className="max-w-xs break-words font-display text-xl font-extrabold leading-snug text-white sm:text-3xl">
          @{usuario}, você tem ideia do quanto produziu?
        </h2>

        <p className="max-w-xs text-sm text-zinc-300">
          Reunimos seus repositórios públicos, estrelas e seguidores em um só
          lugar.
        </p>

        <button
          type="button"
          onClick={onStartReveal}
          className="mt-1 inline-flex items-center gap-2 rounded-full bg-[#D4FA78] px-7 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-black shadow-xl shadow-[#D4FA78]/25 transition-transform hover:scale-105 active:scale-95"
        >
          <Sparkles className="h-4 w-4" />
          Revelar meus números
        </button>
      </div>
    );
  }

  // Capítulo 2: Equalizador colorido -> Sintonização Top 5
  if (slide === "linguagens") {
    if (phase === "suspense") {
      return (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <div className="relative flex h-36 w-36 items-center justify-center">
            <span className="animate-suspense-ring absolute inset-0 rounded-full border-2 border-[#F5A497]" />
            <span className="animate-suspense-ring-delayed absolute inset-3 rounded-full border-2 border-white/70" />
            <div
              className="flex h-16 items-end justify-center gap-2"
              aria-hidden="true"
            >
              <span className="h-12 w-2.5 rounded-full bg-[#F5A497] animate-eq-2" />
              <span className="h-16 w-2.5 rounded-full bg-white animate-eq-1" />
              <span className="h-14 w-2.5 rounded-full bg-[#D4FA78] animate-eq-3" />
              <span className="h-11 w-2.5 rounded-full bg-[#F5A497] animate-eq-1" />
            </div>
          </div>
          <p className="animate-pulse font-display text-sm font-bold text-[#F5A497]">
            Sintonizando seu Top 5...
          </p>
        </div>
      );
    }

    return (
      <div className="animate-story-enter flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div
          className="flex h-16 items-end justify-center gap-2"
          aria-hidden="true"
        >
          <span className="h-10 w-2.5 rounded-full bg-[#F5A497] animate-eq-1" />
          <span className="h-16 w-2.5 rounded-full bg-white animate-eq-2" />
          <span className="h-12 w-2.5 rounded-full bg-[#D4FA78] animate-eq-3" />
          <span className="h-14 w-2.5 rounded-full bg-[#F5A497] animate-eq-2" />
          <span className="h-9 w-2.5 rounded-full bg-[#6cf5ff] animate-eq-1" />
        </div>

        <span className="rounded-full border border-[#F5A497]/40 bg-black/45 px-4 py-1.5 font-mono text-xs font-semibold text-[#F5A497]">
          Capítulo 02 · Linguagens
        </span>

        <h2 className="max-w-xs font-display text-xl font-extrabold leading-snug text-[#F5A497] sm:text-3xl">
          Qual linguagem dominou seu teclado em {WRAPPED_YEAR}?
        </h2>

        <p className="max-w-xs text-sm text-zinc-300">
          Analisamos a linguagem principal de cada repositório público para
          montar seu Top 5.
        </p>

        <button
          type="button"
          onClick={onStartReveal}
          className="mt-1 inline-flex items-center gap-2 rounded-full bg-[#F5A497] px-7 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-black shadow-xl transition-transform hover:scale-105 active:scale-95"
        >
          Descobrir Top 5 ▶
        </button>
      </div>
    );
  }

  // Capítulo 4: Radar orbital -> Varredura de horários
  if (phase === "suspense") {
    const ScanIcons = [MoonStar, Sunrise, Sun, Sunset];
    const ScanLabels = ["Madrugada...", "Manhã...", "Tarde...", "Noite..."];
    const step = Math.floor(tick / 2) % 4;
    const CurrentScanIcon = ScanIcons[step];

    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div className="relative flex h-36 w-36 items-center justify-center">
          <span className="animate-suspense-ring absolute inset-0 rounded-full border-2 border-[#A8A6FF]" />
          <div className="animate-suspense-radar-fast absolute inset-2 rounded-full border-2 border-t-[#D4FA78] border-r-[#A8A6FF] border-b-transparent border-l-transparent" />
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#151427] text-[#A8A6FF] shadow-xl">
            <CurrentScanIcon className="h-9 w-9" />
          </div>
        </div>
        <p className="animate-pulse font-display text-sm font-bold text-[#A8A6FF]">
          Escaneando seu ritmo · {ScanLabels[step]}
        </p>
      </div>
    );
  }

  return (
    <div className="animate-story-enter flex flex-1 flex-col items-center justify-center gap-6 text-center">
      <div className="relative flex h-28 w-28 items-center justify-center">
        <div className="animate-suspense-radar absolute inset-0 rounded-full border border-dashed border-[#A8A6FF]/50">
          <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#A8A6FF] shadow-lg shadow-[#A8A6FF]" />
        </div>
        <div className="animate-suspense-breathe flex h-16 w-16 items-center justify-center rounded-full bg-[#A8A6FF]/15 text-[#A8A6FF] ring-1 ring-[#A8A6FF]/50 backdrop-blur-md">
          <Clock className="h-7 w-7" />
        </div>
      </div>

      <span className="rounded-full border border-[#A8A6FF]/40 bg-black/45 px-4 py-1.5 font-mono text-xs font-semibold text-[#A8A6FF]">
        Capítulo 04 · Seu Ritmo
      </span>

      <h2 className="max-w-xs font-display text-xl font-extrabold leading-snug text-[#A8A6FF] sm:text-3xl">
        Qual é o seu verdadeiro status de código?
      </h2>

      <p className="max-w-xs text-sm text-zinc-300">
        Cruzamos os horários e dias da semana dos seus últimos eventos públicos
        no GitHub.
      </p>

      <button
        type="button"
        onClick={onStartReveal}
        className="mt-1 inline-flex items-center gap-2 rounded-full bg-[#A8A6FF] px-7 py-4 font-display text-xs font-extrabold uppercase tracking-wider text-black shadow-xl transition-transform hover:scale-105 active:scale-95"
      >
        <Sparkles className="h-4 w-4" />
        Descobrir meu status
      </button>
    </div>
  );
}

export function StoryPlayer({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const params = useParams<{ usuario?: string; tela?: string }>();

  const usuario = decodeURIComponent(params.usuario ?? "");
  const currentSlide: SlideKey =
    params.tela && isValidSlideKey(params.tela) ? params.tela : "numeros";

  const currentIndex = SLIDE_KEYS.indexOf(currentSlide);
  const prevSlide = currentIndex > 0 ? SLIDE_KEYS[currentIndex - 1] : null;
  const nextSlide =
    currentIndex < SLIDE_KEYS.length - 1 ? SLIDE_KEYS[currentIndex + 1] : null;

  const [isPaused, setIsPaused] = useState(false);
  const slideId = `${usuario}:${currentSlide}`;

  const [revealMap, setRevealMap] = useState<
    Record<string, "intro" | "suspense" | "revealed">
  >({});
  const revealTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const didSwipeRef = useRef(false);

  const currentPhase: "intro" | "suspense" | "revealed" =
    currentSlide === "resumo" ? "revealed" : (revealMap[slideId] ?? "intro");

  const [progressState, setProgressState] = useState<{
    slideId: string;
    ms: number;
  }>({ slideId, ms: 0 });

  const elapsedMs = progressState.slideId === slideId ? progressState.ms : 0;

  useEffect(() => {
    return () => {
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
    };
  }, []);

  function handleStartReveal() {
    if (currentPhase !== "intro") return;
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
    }

    const suspenseDuration = currentSlide === "destaque" ? 760 : 1100;
    setRevealMap((prev) => ({ ...prev, [slideId]: "suspense" }));

    revealTimerRef.current = window.setTimeout(() => {
      setRevealMap((prev) => ({ ...prev, [slideId]: "revealed" }));
    }, suspenseDuration);
  }

  function handleReplayReveal() {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
    }
    setProgressState({ slideId, ms: 0 });
    setRevealMap((prev) => ({ ...prev, [slideId]: "intro" }));
  }

  // Registra uma visualização via POST /api/wrapped/[usuario]/view uma vez por sessão
  useEffect(() => {
    if (!usuario) return;

    const storageKey = `github-wrapped-viewed:${usuario}`;
    try {
      if (window.sessionStorage.getItem(storageKey)) {
        return;
      }
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // Ignora restrições de sessionStorage em navegação privada
    }

    void fetch(`/api/wrapped/${encodeURIComponent(usuario)}/view`, {
      method: "POST",
    }).catch(() => {
      // Falhas silenciosas de contagem não interrompem a experiência
    });
  }, [usuario]);

  // Avanço automático (useRouter): inicia sempre do zero ao entrar na tela,
  // evitando o bug de pular imediatamente ao voltar para uma tela anterior!
  useEffect(() => {
    if (isPaused || currentPhase !== "revealed" || !nextSlide || !usuario) {
      return;
    }

    let elapsed = 0;
    const timer = window.setInterval(() => {
      elapsed += TICK_MS;
      if (elapsed >= AUTO_ADVANCE_MS) {
        window.clearInterval(timer);
        setProgressState({ slideId: "", ms: 0 });
        router.push(`/${usuario}/${nextSlide}`);
        return;
      }
      setProgressState({ slideId, ms: elapsed });
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [currentPhase, isPaused, nextSlide, router, slideId, usuario]);

  // Navegação por teclado (setas ← → ↓ ↑ e Espaço) via useRouter
  useEffect(() => {
    if (!usuario) return;

    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (
        (event.key === "ArrowRight" || event.key === "ArrowDown") &&
        nextSlide
      ) {
        event.preventDefault();
        router.push(`/${usuario}/${nextSlide}`);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        if (prevSlide) {
          router.push(`/${usuario}/${prevSlide}`);
        } else {
          router.push(`/${usuario}`);
        }
      } else if (event.key === " ") {
        event.preventDefault();
        setIsPaused((paused) => !paused);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSlide, prevSlide, router, usuario]);

  const overallProgressPercent = useMemo(() => {
    const baseSegment = (currentIndex / SLIDE_KEYS.length) * 100;
    const sliceWeight = 100 / SLIDE_KEYS.length;
    const intraSlide = nextSlide
      ? currentPhase === "revealed"
        ? Math.min(1, elapsedMs / AUTO_ADVANCE_MS)
        : 0.15
      : 1;
    return Math.min(100, baseSegment + intraSlide * sliceWeight);
  }, [currentIndex, currentPhase, elapsedMs, nextSlide]);

  const prevHref = prevSlide ? `/${usuario}/${prevSlide}` : `/${usuario}`;

  function isInteractiveTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    return Boolean(
      target.closest("a, button, input, textarea, select, form, [role='button']"),
    );
  }

  // Toque/clique na área livre da tela: lado esquerdo volta, lado direito/centro avança
  function handleStageClick(event: React.MouseEvent<HTMLDivElement>) {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    if (currentPhase !== "revealed" || isInteractiveTarget(event.target)) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const relativeX = (event.clientX - rect.left) / rect.width;

    if (relativeX < 0.3) {
      router.push(prevHref);
    } else if (nextSlide) {
      router.push(`/${usuario}/${nextSlide}`);
    }
  }

  // Gestos de arrastar no celular (arrastar para cima/baixo ou esquerda/direita)
  function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1) return;
    if (currentSlide === "destaque" && currentPhase !== "revealed") {
      // Deixa o gesto horizontal livre para rasgar o pacote holográfico
      touchStartRef.current = null;
      return;
    }
    touchStartRef.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
    didSwipeRef.current = false;
  }

  function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    if (!touchStartRef.current || event.changedTouches.length !== 1) return;

    const dx = event.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = event.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (Math.max(absX, absY) < 52) return;

    didSwipeRef.current = true;

    if (absY >= absX) {
      // Arrastar para cima (rolar para baixo) avança; arrastar para baixo volta
      if (dy < 0 && nextSlide) {
        router.push(`/${usuario}/${nextSlide}`);
      } else if (dy > 0) {
        router.push(prevHref);
      }
    } else {
      // Arrastar para esquerda avança; arrastar para direita volta
      if (dx < 0 && nextSlide) {
        router.push(`/${usuario}/${nextSlide}`);
      } else if (dx > 0) {
        router.push(prevHref);
      }
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col items-center justify-center py-1">
      <div
        onClick={handleStageClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`relative flex min-h-[640px] w-full flex-col justify-between overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#141416] p-4 shadow-2xl shadow-black/70 overscroll-contain sm:min-h-[720px] sm:rounded-[2.25rem] sm:p-6 ${
          currentPhase === "revealed" && nextSlide ? "cursor-pointer" : ""
        }`}
      >
        <StageBackdrop slide={currentSlide} />
        <div className="pointer-events-none absolute inset-0 wrapped-grain opacity-80" />

        {/* Topo limpo */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <Link
            href={prevHref}
            aria-label={prevSlide ? "Tela anterior" : "Voltar para a capa"}
            title={prevSlide ? "Anterior" : "Voltar para a capa"}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-black/70"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <div className="flex min-w-0 items-center gap-2 rounded-full bg-black/45 px-4 py-2 text-xs text-white backdrop-blur-md">
            <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
              <span
                className={`w-[2.5px] rounded-full bg-white ${
                  isPaused ? "h-1.5" : "h-3 animate-eq-1"
                }`}
              />
              <span
                className={`w-[2.5px] rounded-full bg-white ${
                  isPaused ? "h-2.5" : "h-3 animate-eq-2"
                }`}
              />
              <span
                className={`w-[2.5px] rounded-full bg-white ${
                  isPaused ? "h-1" : "h-3 animate-eq-3"
                }`}
              />
            </span>
            <span className="truncate font-semibold">@{usuario}</span>
            <span className="text-white/45">•</span>
            <span className="truncate text-white/75">
              {SLIDE_LABELS[currentSlide]}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {currentSlide !== "resumo" && currentPhase === "revealed" && (
              <button
                type="button"
                onClick={handleReplayReveal}
                title="Rever animação de abertura"
                aria-label="Rever animação de abertura"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-zinc-300 backdrop-blur-md transition-colors hover:bg-black/70 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}

            {nextSlide ? (
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={
                  isPaused
                    ? "Ativar avanço automático"
                    : "Pausar avanço automático"
                }
                title={
                  isPaused
                    ? "Avanço automático pausado (clique para ativar)"
                    : "Avanço automático ativo (clique para pausar)"
                }
                className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold backdrop-blur-md transition-colors ${
                  isPaused
                    ? "bg-white/15 text-zinc-200 hover:bg-white/25"
                    : "bg-black/45 text-white hover:bg-black/70"
                }`}
              >
                {isPaused ? (
                  <Play className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Pause className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">
                  {isPaused ? "Manual" : "Auto"}
                </span>
              </button>
            ) : (
              <Link
                href={`/${usuario}`}
                title="Voltar para a capa"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/45 font-mono text-[10px] font-bold text-white backdrop-blur-md transition-colors hover:bg-black/70"
              >
                CAPA
              </Link>
            )}
          </div>
        </div>

        {/* Palco central: suspense / pacote holográfico -> Server Component {children} */}
        <div className="relative z-10 my-5 flex flex-1 flex-col justify-center">
          <SlideRevealStage
            slide={currentSlide}
            usuario={usuario}
            phase={currentPhase}
            onStartReveal={handleStartReveal}
          >
            {children}
          </SlideRevealStage>
        </div>

        {/* Rodapé limpo (sem botão Avançar): pontinhos + Compartilhar + barra contínua */}
        <div className="relative z-10 space-y-3.5">
          <div className="flex items-center justify-center gap-2">
            {SLIDE_KEYS.map((slideKey) => {
              const isActive = slideKey === currentSlide;
              return (
                <Link
                  key={slideKey}
                  href={`/${usuario}/${slideKey}`}
                  aria-label={`Ir para ${SLIDE_LABELS[slideKey]}`}
                  className={`h-2 rounded-full transition-all ${
                    isActive
                      ? "w-5 bg-white"
                      : "w-2 bg-white/30 hover:bg-white/60"
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3">
            <Link
              href={`/${usuario}/compartilhar`}
              className="inline-flex w-full max-w-[260px] items-center justify-center rounded-full bg-white px-6 py-3.5 text-sm font-bold text-black shadow-xl transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Compartilhar
            </Link>
          </div>

          {/* Barra de progresso única e persistente (não remonta entre telas) */}
          <div
            className="h-1 w-full overflow-hidden rounded-full bg-white/20"
            role="progressbar"
            aria-valuenow={Math.round(overallProgressPercent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progresso da retrospectiva: ${currentIndex + 1} de ${SLIDE_KEYS.length}`}
          >
            <div
              className="h-full rounded-full bg-white transition-[width] duration-150 ease-out"
              style={{ width: `${overallProgressPercent}%` }}
            />
          </div>
        </div>
      </div>

      <p className="mt-3 text-center font-mono text-[11px] text-zinc-500">
        Toque na tela ou deslize para avançar/voltar · Setas ← → · Espaço pausa
      </p>
    </div>
  );
}

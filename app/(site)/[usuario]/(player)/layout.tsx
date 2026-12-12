import { Suspense } from "react";
import { StoryPlayer } from "@/components/StoryPlayer";

/**
 * Layout persistente do player de stories.
 * Fica no route group (player), acima do segmento dinâmico [tela], garantindo
 * que a barra de progresso e o estado do player não remontem entre as telas.
 */
export default function PlayerLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto my-2 h-[720px] w-full max-w-[470px] animate-pulse rounded-[2.25rem] border border-white/10 bg-white/5" />
      }
    >
      <StoryPlayer>{children}</StoryPlayer>
    </Suspense>
  );
}

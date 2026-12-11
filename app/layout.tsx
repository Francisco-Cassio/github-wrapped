import type { Metadata } from "next";
import { JetBrains_Mono, Space_Grotesk, Unbounded } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: ["500", "700", "800", "900"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "GitHub Wrapped 2026 — Sua Retrospectiva",
    template: "%s · GitHub Wrapped 2026",
  },
  description:
    "Transforme sua atividade pública no GitHub em uma retrospectiva interativa em telas, construída com Next.js 16 e Supabase.",
  openGraph: {
    title: "GitHub Wrapped 2026",
    description:
      "Descubra seus números, linguagens, repositório destaque e ritmo de código no GitHub.",
    type: "website",
    locale: "pt_BR",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${unbounded.variable} ${jetbrainsMono.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen overflow-x-hidden bg-[#111113] font-sans text-zinc-100 antialiased selection:bg-[#D4FA78]/30 selection:text-[#D4FA78]"
      >
        {children}
      </body>
    </html>
  );
}

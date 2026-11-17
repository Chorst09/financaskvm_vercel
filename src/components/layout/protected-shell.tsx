"use client";

import { type ReactNode, useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Menu, Sun, Moon } from "lucide-react";

import Sidebar from "@/components/layout/sidebar";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { ClientProviders } from "@/components/layout/client-providers";
import { useUserIsolation } from "@/hooks/useUserIsolation";
import { Button } from "@/components/ui/button";

function getSectionTitle(pathname: string | null): string {
  if (!pathname) return "Painel";
  if (pathname.startsWith("/home")) return "Início";
  if (pathname.startsWith("/dashboard")) return "Dashboard";
  if (pathname.startsWith("/transactions")) return "Transações";
  if (pathname.startsWith("/credit-cards")) return "Cartões";
  if (pathname.startsWith("/bank-accounts")) return "Contas";
  if (pathname.startsWith("/forecasts")) return "Previsões";
  if (pathname.startsWith("/investments")) return "Investimentos";
  if (pathname.startsWith("/financial-goals")) return "Metas";
  if (pathname.startsWith("/planejamento-financeiro")) return "Planejamento";
  if (pathname.startsWith("/renovations")) return "Reformas";
  if (pathname.startsWith("/projetos-3d")) return "Projetos 3D";
  if (pathname.startsWith("/vehicles")) return "Veículos";
  if (pathname.startsWith("/travel")) return "Viagens";
  if (pathname.startsWith("/monthly-analysis")) return "Análise Mensal";
  if (pathname.startsWith("/previsto-vs-realizado")) return "Previsto vs Realizado";
  if (pathname.startsWith("/analytics")) return "Analytics";
  if (pathname.startsWith("/family")) return "Minha Família";
  if (pathname.startsWith("/profile")) return "Meu Perfil";
  if (pathname.startsWith("/settings")) return "Configurações";
  if (pathname.startsWith("/documentation")) return "Documentação";
  if (pathname.startsWith("/interest-calculator")) return "Cálculos de Juros";
  if (pathname.startsWith("/admin")) return "Administração";
  return "Finanças Zen";
}

export function ProtectedShell({ children }: { children: ReactNode }) {
  useUserIsolation();
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Fechar menu mobile ao trocar de página
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const is3DPlanner = pathname?.startsWith('/projetos-3d');

  // Módulo de Projetos 3D / 360 abre em Tela Cheia total (sem sidebar ocupando espaço de trabalho)
  if (is3DPlanner) {
    return (
      <ProtectedRoute>
        <ClientProviders>
          <div className="relative w-screen h-screen overflow-hidden bg-slate-950 text-slate-100">
            {children}
          </div>
        </ClientProviders>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <ClientProviders>
        <div className="relative flex min-h-screen w-full flex-col lg:flex-row overflow-hidden bg-[radial-gradient(circle_at_top_right,#e0f2fe_0%,#f8fafc_45%,#f1f5f9_100%)] dark:bg-[radial-gradient(circle_at_top_right,#0f172a_0%,#020617_45%,#020617_100%)]">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-20 left-[20%] h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl dark:bg-cyan-500/15 animate-float" />
            <div
              className="absolute top-[38%] -right-24 h-80 w-80 rounded-full bg-blue-500/15 blur-3xl dark:bg-blue-600/15 animate-float"
              style={{ animationDelay: "1.2s" }}
            />
            <div
              className="absolute -bottom-16 left-[35%] h-72 w-72 rounded-full bg-indigo-400/15 blur-3xl dark:bg-indigo-500/15 animate-float"
              style={{ animationDelay: "2.4s" }}
            />
          </div>

          {/* Barra de Navegação Mobile & Tablet (visível em telas < 1024px) */}
          <header className="sticky top-0 z-30 flex lg:hidden items-center justify-between h-14 px-3 sm:px-4 border-b border-white/20 bg-white/80 dark:bg-slate-950/85 backdrop-blur-xl dark:border-slate-800/80 shadow-sm shrink-0">
            <div className="flex items-center gap-2 sm:gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(true)}
                className="h-9 w-9 rounded-xl border border-white/40 bg-white/60 text-foreground hover:bg-white/90 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900"
                aria-label="Abrir menu de navegação"
              >
                <Menu className="h-5 w-5" />
              </Button>

              <Link href="/home" className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg overflow-hidden flex items-center justify-center">
                  <img src="/logo.svg" alt="Finanças Zen" className="h-full w-full object-contain" />
                </div>
                <span className="font-bold text-sm sm:text-base tracking-tight text-foreground">
                  Finanças Zen
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-[11px] sm:text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 capitalize hidden xs:inline-block truncate max-w-[130px]">
                {getSectionTitle(pathname)}
              </span>

              {mounted && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
                  className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
                  title="Alternar tema claro/escuro"
                >
                  {resolvedTheme === 'dark' ? (
                    <Sun className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Moon className="h-4 w-4 text-sky-500" />
                  )}
                </Button>
              )}
            </div>
          </header>

          <Sidebar
            mobileOpen={mobileMenuOpen}
            onMobileClose={() => setMobileMenuOpen(false)}
          />

          <main className="relative z-10 flex-1 min-w-0 overflow-auto smooth-scroll custom-scrollbar">
            <div className="relative h-full w-full">
              <div className="pointer-events-none absolute inset-x-4 top-3 h-14 rounded-full bg-gradient-to-r from-cyan-400/20 via-blue-500/15 to-indigo-500/20 blur-2xl dark:from-cyan-500/10 dark:via-blue-500/10 dark:to-indigo-500/10" />
              <div className="relative z-10">{children}</div>
            </div>
          </main>
        </div>
      </ClientProviders>
    </ProtectedRoute>
  );
}

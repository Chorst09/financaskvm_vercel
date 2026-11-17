"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import Sidebar from "@/components/layout/sidebar";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { ClientProviders } from "@/components/layout/client-providers";
import { useUserIsolation } from "@/hooks/useUserIsolation";

export function ProtectedShell({ children }: { children: ReactNode }) {
  useUserIsolation();
  const pathname = usePathname();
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
        <div className="relative flex min-h-screen w-full overflow-hidden bg-[radial-gradient(circle_at_top_right,#e0f2fe_0%,#f8fafc_45%,#f1f5f9_100%)] dark:bg-[radial-gradient(circle_at_top_right,#0f172a_0%,#020617_45%,#020617_100%)]">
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

          <Sidebar />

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

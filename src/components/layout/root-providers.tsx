"use client";

import * as React from "react";

import { ThemeProvider } from "@/components/theme/theme-provider";
import { AuthSessionProvider } from "@/components/providers/session-provider";
import { MigrationProvider } from "@/components/providers/migration-provider";
import { ChunkLoadRecovery } from "@/components/layout/chunk-load-recovery";

export function RootProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <AuthSessionProvider>
        <MigrationProvider>
          <ChunkLoadRecovery />
          {children}
        </MigrationProvider>
      </AuthSessionProvider>
    </ThemeProvider>
  );
}

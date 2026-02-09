"use client";

import * as React from "react";

import { ThemeProvider } from "@/components/theme/theme-provider";
import { AuthSessionProvider } from "@/components/providers/session-provider";
import { MigrationProvider } from "@/components/providers/migration-provider";

export function RootProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <AuthSessionProvider>
        <MigrationProvider>{children}</MigrationProvider>
      </AuthSessionProvider>
    </ThemeProvider>
  );
}


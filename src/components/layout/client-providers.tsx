
"use client";

import { SidebarProvider } from "@/components/ui/sidebar";
import type { PropsWithChildren } from 'react';
import { DataBackupProvider } from "@/hooks/useDataBackup";
import { BackupInitializer } from '@/components/backup/backup-initializer';

export function ClientProviders({ children }: PropsWithChildren) {
  return (
    <DataBackupProvider>
      <SidebarProvider>
        <BackupInitializer />
        {children}
      </SidebarProvider>
    </DataBackupProvider>
  );
}

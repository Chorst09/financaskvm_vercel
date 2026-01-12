"use client";

import { useEffect } from 'react';
import { migrateLocalStorageKeys, checkForOldData } from '@/lib/migrate-localStorage-keys';

export function MigrationProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Executar migração apenas no cliente
    if (typeof window !== 'undefined') {
      // Verificar se há dados antigos para migrar
      if (checkForOldData()) {
        console.log('🔍 Dados antigos detectados, iniciando migração...');
        migrateLocalStorageKeys();
      }
    }
  }, []);

  return <>{children}</>;
}
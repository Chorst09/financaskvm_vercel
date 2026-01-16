'use client';

import Sidebar from '@/components/layout/sidebar';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { ClientProviders } from '@/components/layout/client-providers';
import { useUserIsolation } from '@/hooks/useUserIsolation';
import { TrialAlert } from '@/components/trial-alert';
import { FirstLoginWelcome } from '@/components/first-login-welcome';
import { SharedContextBanner } from '@/components/layout/shared-context-banner';
import { ReactNode } from 'react';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  // Hook para garantir isolamento de dados entre usuários
  useUserIsolation();

  return (
    <ProtectedRoute>
      <ClientProviders>
        <FirstLoginWelcome />
        <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950 w-full overflow-hidden">
          <Sidebar />
          <main className="flex-1 min-w-0 overflow-auto">
            <div className="w-full h-full p-4 sm:p-6 lg:p-8">
              <TrialAlert />
              <SharedContextBanner />
              {children}
            </div>
          </main>
        </div>
      </ClientProviders>
    </ProtectedRoute>
  );
}

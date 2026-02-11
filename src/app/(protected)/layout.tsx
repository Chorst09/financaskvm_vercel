'use client';

import Sidebar from '@/components/layout/sidebar';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { ClientProviders } from '@/components/layout/client-providers';
import { useUserIsolation } from '@/hooks/useUserIsolation';
import { ReactNode } from 'react';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  // Hook para garantir isolamento de dados entre usuários
  useUserIsolation();

  return (
    <ProtectedRoute>
      <ClientProviders>
        <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 dark:from-slate-950 dark:via-blue-950 dark:to-purple-950 w-full overflow-hidden">
          <Sidebar />
          <main className="flex-1 min-w-0 overflow-auto smooth-scroll custom-scrollbar">
            <div className="w-full h-full relative">
              {/* Decorative background elements */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full blur-3xl animate-float"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-pink-400/10 to-orange-400/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
              </div>
              <div className="relative z-10">
                {children}
              </div>
            </div>
          </main>
        </div>
      </ClientProviders>
    </ProtectedRoute>
  );
}

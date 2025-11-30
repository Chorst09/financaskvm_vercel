'use client';

import Sidebar from '@/components/layout/sidebar';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { ClientProviders } from '@/components/layout/client-providers';
import { ReactNode } from 'react';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <ClientProviders>
        <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950" style={{ width: '100vw', overflow: 'hidden' }}>
          <Sidebar />
          <main style={{ flex: '1 1 0%', width: 0, minWidth: 0 }}>
            {children}
          </main>
        </div>
      </ClientProviders>
    </ProtectedRoute>
  );
}

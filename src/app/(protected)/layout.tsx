'use client';

import Sidebar from '@/components/layout/sidebar';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { ClientProviders } from '@/components/layout/client-providers';
import { ReactNode } from 'react';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <ClientProviders>
        <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
          <Sidebar />
          <main className="flex-1 overflow-auto">
            <div className="p-8">
              {children}
            </div>
          </main>
        </div>
      </ClientProviders>
    </ProtectedRoute>
  );
}

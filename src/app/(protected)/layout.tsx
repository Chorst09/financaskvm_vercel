'use client';

import { SessionProvider } from 'next-auth/react';
import Sidebar from '@/components/layout/sidebar';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { ReactNode } from 'react';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ProtectedRoute>
        <div className="flex h-screen bg-gray-50">
          <Sidebar />
          <main className="flex-1 overflow-auto">
            <div className="p-8">
              {children}
            </div>
          </main>
        </div>
      </ProtectedRoute>
    </SessionProvider>
  );
}

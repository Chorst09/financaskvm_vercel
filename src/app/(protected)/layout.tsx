'use client';

import { ProtectedRoute } from '@/components/auth/protected-route';
import { ClientProviders } from '@/components/layout/client-providers';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { ReactNode } from 'react';

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <ClientProviders>
        <SidebarProvider>
          <div className="flex min-h-screen w-full">
            <AppSidebar />
            <main className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-950">
              {children}
            </main>
          </div>
        </SidebarProvider>
      </ClientProviders>
    </ProtectedRoute>
  );
}

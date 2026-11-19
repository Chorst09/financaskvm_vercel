"use client";

import React, { useState } from 'react';
import Sidebar from '@/components/layout/sidebar';
import { ZenV2Dashboard } from '@/components/v2/zen-v2-dashboard';
import { ClientProviders } from '@/components/layout/client-providers';

export default function PreviewPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <ClientProviders>
      <div className="relative flex min-h-screen w-full flex-col lg:flex-row overflow-hidden bg-[#04080D] text-slate-100 selection:bg-emerald-500 selection:text-white">
        {/* Sidebar fixa à esquerda */}
        <Sidebar mobileOpen={mobileMenuOpen} setMobileOpen={setMobileMenuOpen} />

        {/* Conteúdo Principal com o Dashboard V2 completo */}
        <main className="flex-1 min-w-0 overflow-y-auto">
          <ZenV2Dashboard />
        </main>
      </div>
    </ClientProviders>
  );
}

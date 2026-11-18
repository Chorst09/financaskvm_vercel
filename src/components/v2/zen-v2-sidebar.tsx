"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import {
  Home,
  LayoutDashboard,
  BarChart3,
  ClipboardCheck,
  GitCompare,
  ArrowLeftRight,
  Landmark,
  CreditCard,
  Target,
  LineChart,
  TrendingUp,
  Users2,
  Settings,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { ZenLotusLogo } from './zen-lotus-logo';

interface ZenV2SidebarProps {
  onCloseMobile?: () => void;
}

export function ZenV2Sidebar({ onCloseMobile }: ZenV2SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const userName = session?.user?.name || "Carlos Horst";
  const userEmail = session?.user?.email || "chorstconsult@gmail.com";
  const userImage = session?.user?.image;

  const isActive = (href: string) => {
    if (href === '/home' || href === '/') {
      return pathname === '/home' || pathname === '/';
    }
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const navItem = (
    label: string,
    href: string,
    Icon: React.ElementType,
    badge?: string | number,
    exactMatch?: boolean
  ) => {
    const active = exactMatch ? pathname === href : isActive(href);

    return (
      <Link
        href={href}
        onClick={onCloseMobile}
        className={`group relative flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-300 ${
          active
            ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.45)] border border-emerald-400/30'
            : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Icon className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${active ? 'text-white' : 'text-slate-400 group-hover:text-emerald-400'}`} />
          <span className="truncate">{label}</span>
        </div>
        {badge && (
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            {badge}
          </span>
        )}
      </Link>
    );
  };

  return (
    <aside className="relative flex flex-col h-full w-64 bg-[#070D14]/95 backdrop-blur-2xl border-r border-emerald-500/15 text-slate-100 select-none overflow-hidden shadow-[10px_0_30px_rgba(0,0,0,0.5)]">
      {/* Luz orgânica de fundo (efeito do print) */}
      <div className="pointer-events-none absolute -top-10 -left-10 w-44 h-44 rounded-full bg-emerald-500/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-20 -left-10 w-40 h-40 rounded-full bg-emerald-600/10 blur-3xl" />

      {/* Topo: Logo Finanças Zen */}
      <div className="relative pt-6 pb-5 px-4 flex flex-col items-center border-b border-emerald-500/10">
        <ZenLotusLogo size={52} showText={true} subtitle="Sua família no controle" />
      </div>

      {/* Menu com Rolagem Suave */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {/* Seção Principal */}
        <div className="space-y-1">
          {navItem('Página Principal', '/home', Home, undefined, true)}
          {navItem('Dashboard', '/dashboard', LayoutDashboard)}
          {navItem('Analytics', '/analytics', BarChart3)}
          {navItem('Análise Mensal', '/monthly-analysis', ClipboardCheck)}
          {navItem('Previsão vs Realizado', '/previsto-vs-realizado', GitCompare)}
        </div>

        {/* FINANCEIRO */}
        <div className="space-y-1">
          <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            FINANCEIRO
          </span>
          <div className="space-y-0.5 pt-1">
            {navItem('Transações', '/transactions', ArrowLeftRight)}
            {navItem('Contas', '/bank-accounts', Landmark)}
            {navItem('Cartões de Crédito', '/credit-cards', CreditCard)}
          </div>
        </div>

        {/* PLANEJAMENTO */}
        <div className="space-y-1">
          <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            PLANEJAMENTO
          </span>
          <div className="space-y-0.5 pt-1">
            {navItem('Metas', '/financial-goals', Target)}
            {navItem('Orçamentos', '/forecasts', LineChart)}
            {navItem('Planejamento', '/planejamento-financeiro', TrendingUp)}
          </div>
        </div>

        {/* FAMÍLIA */}
        <div className="space-y-1">
          <span className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            FAMÍLIA
          </span>
          <div className="space-y-0.5 pt-1">
            {navItem('Membros & Família', '/family', Users2)}
            {navItem('Configurações', '/settings', Settings)}
          </div>
        </div>
      </div>

      {/* Rodapé: Perfil do Usuário Carlos Horst e Sair */}
      <div className="p-3 border-t border-emerald-500/10 bg-[#060B10]/90">
        <div className="p-2.5 rounded-2xl bg-gradient-to-r from-slate-900/90 to-slate-900/50 border border-slate-800/80 shadow-lg flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative w-8 h-8 rounded-full overflow-hidden border border-emerald-500/40 bg-slate-800 shrink-0 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
              {userImage ? (
                <img src={userImage} alt={userName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-tr from-emerald-600 to-cyan-600 flex items-center justify-center text-white text-xs font-bold">
                  {userName.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <span className="text-xs font-bold text-white block truncate leading-tight">
                {userName}
              </span>
              <span className="text-[10px] text-slate-400 block truncate leading-tight mt-0.5">
                {userEmail}
              </span>
            </div>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: '/auth/signin' })}
            title="Sair do Finanças Zen"
            className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors flex items-center gap-1 text-[11px]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </div>
    </aside>
  );
}

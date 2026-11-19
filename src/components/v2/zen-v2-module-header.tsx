"use client";

import React from 'react';
import { LucideIcon, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ZenV2ModuleHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  iconColor?: 'emerald' | 'cyan' | 'rose' | 'purple' | 'amber';
  badge?: string;
  children?: React.ReactNode;
  className?: string;
}

export function ZenV2ModuleHeader({
  title,
  subtitle,
  icon: Icon = Sparkles,
  iconColor = 'emerald',
  badge,
  children,
  className,
}: ZenV2ModuleHeaderProps) {
  const colorStyles = {
    emerald: {
      glow: 'from-emerald-500/20 via-emerald-500/5 to-transparent',
      border: 'border-emerald-500/20 hover:border-emerald-500/40',
      iconBg: 'bg-gradient-to-br from-emerald-400 to-green-600 shadow-[0_0_20px_rgba(16,185,129,0.4)]',
      iconText: 'text-slate-950',
      badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    },
    cyan: {
      glow: 'from-cyan-500/20 via-cyan-500/5 to-transparent',
      border: 'border-cyan-500/20 hover:border-cyan-500/40',
      iconBg: 'bg-gradient-to-br from-cyan-400 to-blue-600 shadow-[0_0_20px_rgba(6,182,212,0.4)]',
      iconText: 'text-slate-950',
      badge: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400',
    },
    rose: {
      glow: 'from-rose-500/20 via-rose-500/5 to-transparent',
      border: 'border-rose-500/20 hover:border-rose-500/40',
      iconBg: 'bg-gradient-to-br from-rose-400 to-red-600 shadow-[0_0_20px_rgba(244,63,94,0.4)]',
      iconText: 'text-white',
      badge: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
    },
    purple: {
      glow: 'from-purple-500/20 via-purple-500/5 to-transparent',
      border: 'border-purple-500/20 hover:border-purple-500/40',
      iconBg: 'bg-gradient-to-br from-purple-400 to-indigo-600 shadow-[0_0_20px_rgba(168,85,247,0.4)]',
      iconText: 'text-white',
      badge: 'border-purple-500/30 bg-purple-500/10 text-purple-400',
    },
    amber: {
      glow: 'from-amber-500/20 via-amber-500/5 to-transparent',
      border: 'border-amber-500/20 hover:border-amber-500/40',
      iconBg: 'bg-gradient-to-br from-amber-400 to-yellow-600 shadow-[0_0_20px_rgba(245,158,11,0.4)]',
      iconText: 'text-slate-950',
      badge: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
    },
  }[iconColor];

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6',
        'bg-gradient-to-br from-[#07131D]/90 via-[#050D15]/85 to-[#02060A]/95',
        'border border-white/10 shadow-[0_12px_35px_rgba(0,0,0,0.6)] backdrop-blur-xl',
        'transition-all duration-300',
        colorStyles.border,
        className
      )}
    >
      {/* Luz ambiente neon sutil no topo do cabeçalho */}
      <div
        className={cn(
          'pointer-events-none absolute -top-20 -left-20 w-64 h-64 rounded-full blur-3xl opacity-75 bg-gradient-to-br',
          colorStyles.glow
        )}
      />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Lado Esquerdo: Ícone + Título + Subtítulo */}
        <div className="flex items-start sm:items-center gap-3.5">
          <div
            className={cn(
              'p-2.5 sm:p-3 rounded-2xl shrink-0 transition-transform duration-300 hover:scale-105',
              colorStyles.iconBg,
              colorStyles.iconText
            )}
          >
            <Icon className="h-6 w-6 sm:h-7 sm:w-7 stroke-[2.2]" />
          </div>

          <div className="space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight drop-shadow-sm">
                {title}
              </h1>
              {badge && (
                <span
                  className={cn(
                    'text-[10px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full border',
                    colorStyles.badge
                  )}
                >
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-2xl">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Lado Direito: Ações customizadas (seletores, botões, filtros) */}
        {children && (
          <div className="flex items-center gap-2.5 flex-wrap self-stretch md:self-auto justify-end">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}

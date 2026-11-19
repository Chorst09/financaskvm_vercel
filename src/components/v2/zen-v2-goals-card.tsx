"use client";

import React from 'react';
import Link from 'next/link';
import { Trophy, ArrowRight, Plane, Home as HomeIcon, Car } from 'lucide-react';

export interface GoalItem {
  id: string;
  title: string;
  remainingText: string;
  percentage: number;
  color: 'emerald' | 'blue' | 'cyan';
  imageUrl?: string;
  fallbackIcon: React.ElementType;
}

interface ZenV2GoalsCardProps {
  goals?: GoalItem[];
}

const DEFAULT_GOALS: GoalItem[] = [
  {
    id: 'travel',
    title: 'Viagem em Família',
    remainingText: 'Faltam: R$ 2.840,00',
    percentage: 72,
    color: 'emerald',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=160&h=160&fit=crop',
    fallbackIcon: Plane,
  },
  {
    id: 'house',
    title: 'Entrada da Casa',
    remainingText: 'Faltam: R$ 25.000,00',
    percentage: 45,
    color: 'blue',
    imageUrl: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=160&h=160&fit=crop',
    fallbackIcon: HomeIcon,
  },
  {
    id: 'car',
    title: 'Troca do Carro',
    remainingText: 'Faltam: R$ 18.000,00',
    percentage: 30,
    color: 'cyan',
    imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=160&h=160&fit=crop',
    fallbackIcon: Car,
  },
];

export function ZenV2GoalsCard({ goals = DEFAULT_GOALS }: ZenV2GoalsCardProps) {
  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-6 bg-[#08121A]/90 border border-emerald-500/20 shadow-[0_10px_35px_rgba(0,0,0,0.5)] backdrop-blur-xl flex flex-col justify-between">
      {/* Luz ambiente de fundo */}
      <div className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.3)]">
            <Trophy className="h-5 w-5" />
          </div>
          <h3 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
            Minhas Metas
          </h3>
        </div>

        <Link
          href="/financial-goals"
          className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition group"
        >
          <span>Ver todas</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* Lista das 3 Metas */}
      <div className="relative z-10 space-y-4 pt-3.5">
        {goals.map((goal) => {
          const Fallback = goal.fallbackIcon;
          
          const barColorClass =
            goal.color === 'emerald'
              ? 'bg-gradient-to-r from-emerald-500 to-green-400 shadow-[0_0_12px_rgba(16,185,129,0.8)]'
              : goal.color === 'blue'
              ? 'bg-gradient-to-r from-blue-500 to-cyan-400 shadow-[0_0_12px_rgba(59,130,246,0.8)]'
              : 'bg-gradient-to-r from-cyan-500 to-teal-400 shadow-[0_0_12px_rgba(6,182,212,0.8)]';

          const textColorClass =
            goal.color === 'emerald'
              ? 'text-emerald-400'
              : goal.color === 'blue'
              ? 'text-blue-400'
              : 'text-cyan-400';

          return (
            <div key={goal.id} className="flex items-center gap-3.5 group">
              {/* Thumbnail redonda com borda brilhante */}
              <div className="relative w-12 h-12 rounded-full overflow-hidden p-0.5 bg-gradient-to-tr from-slate-700 to-slate-800 border border-slate-700 shrink-0 shadow-md group-hover:border-emerald-500/50 transition">
                {goal.imageUrl ? (
                  <img
                    src={goal.imageUrl}
                    alt={goal.title}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-slate-300">
                    <Fallback className="h-5 w-5" />
                  </div>
                )}
              </div>

              {/* Informações e Barra de Progresso */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-xs mb-0.5">
                  <span className="font-bold text-white truncate group-hover:text-emerald-300 transition">
                    {goal.title}
                  </span>
                  <span className="font-mono font-bold text-slate-300 text-xs">
                    {goal.percentage}%
                  </span>
                </div>

                {/* Subtítulo: Faltam: R$ ... */}
                <div className="text-[10px] text-slate-400 mb-1.5 font-medium">
                  {goal.remainingText}
                </div>

                {/* Barra de Progresso Neon */}
                <div className="relative h-2 w-full rounded-full bg-slate-900/90 border border-slate-800/80 overflow-hidden shadow-inner">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${barColorClass}`}
                    style={{ width: `${Math.min(100, Math.max(5, goal.percentage))}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

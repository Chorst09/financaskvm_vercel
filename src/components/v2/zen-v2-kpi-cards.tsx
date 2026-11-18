"use client";

import React from 'react';
import { Wallet, ArrowDownToLine, ArrowUp, BarChart3, TrendingUp, TrendingDown } from 'lucide-react';

interface ZenV2KpiCardsProps {
  saldoTotal?: number;
  saldoDelta?: string;
  receitasMes?: number;
  receitasDelta?: string;
  despesasMes?: number;
  despesasDelta?: string;
  patrimonioTotal?: number;
  patrimonioDelta?: string;
}

export function ZenV2KpiCards({
  saldoTotal = 12450.30,
  saldoDelta = "+3,2%",
  receitasMes = 8750.00,
  receitasDelta = "+12,5%",
  despesasMes = 6320.70,
  despesasDelta = "-8,1%",
  patrimonioTotal = 48920.15,
  patrimonioDelta = "+5,7%",
}: ZenV2KpiCardsProps) {
  const formatBRL = (val: number) => {
    return val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <div className="w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
      {/* 1. Saldo Total (Verde Neon) */}
      <div className="relative group overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-[#062419]/90 via-[#071912]/80 to-[#040E0A]/90 border border-emerald-500/40 shadow-[0_0_30px_rgba(16,185,129,0.22)] backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-emerald-400/60">
        <div className="pointer-events-none absolute -top-12 -left-12 w-32 h-32 rounded-full bg-emerald-500/20 blur-2xl group-hover:bg-emerald-400/30 transition" />
        
        <div className="relative z-10 flex items-start gap-3.5">
          {/* Ícone Carteira Verde */}
          <div className="p-2.5 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 text-slate-950 font-bold shadow-[0_0_15px_rgba(52,211,153,0.6)] shrink-0">
            <Wallet className="h-6 w-6 stroke-[2.3]" />
          </div>

          <div className="min-w-0 flex-1">
            <span className="text-xs font-semibold text-slate-300 block">
              Saldo Total
            </span>
            <div className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              R$ {formatBRL(saldoTotal)}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-0.5">
                <TrendingUp className="h-3 w-3" />
                {saldoDelta}
              </span>
            </div>
          </div>
        </div>

        {/* Onda Neon no Canto Inferior Direito */}
        <div className="absolute right-0 bottom-0 w-36 h-12 pointer-events-none opacity-85">
          <svg viewBox="0 0 140 50" fill="none" className="w-full h-full">
            <defs>
              <linearGradient id="sparklineGreen" x1="0" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.1" />
                <stop offset="60%" stopColor="#34D399" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#6EE7B7" />
              </linearGradient>
            </defs>
            <path
              d="M0 40 Q 30 45, 60 25 T 110 20 T 140 5"
              stroke="url(#sparklineGreen)"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
              className="drop-shadow-[0_0_8px_rgba(52,211,153,0.9)]"
            />
          </svg>
        </div>
      </div>

      {/* 2. Receitas do Mês (Azul / Ciano Neon) */}
      <div className="relative group overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-[#061D2E]/90 via-[#071624]/80 to-[#040C14]/90 border border-cyan-500/40 shadow-[0_0_30px_rgba(6,182,212,0.22)] backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-cyan-400/60">
        <div className="pointer-events-none absolute -top-12 -left-12 w-32 h-32 rounded-full bg-cyan-500/20 blur-2xl group-hover:bg-cyan-400/30 transition" />
        
        <div className="relative z-10 flex items-start gap-3.5">
          {/* Ícone Bandeja Download Azul */}
          <div className="p-2.5 rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 font-bold shadow-[0_0_15px_rgba(6,182,212,0.6)] shrink-0">
            <ArrowDownToLine className="h-6 w-6 stroke-[2.3]" />
          </div>

          <div className="min-w-0 flex-1">
            <span className="text-xs font-semibold text-slate-300 block">
              Receitas do Mês
            </span>
            <div className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              R$ {formatBRL(receitasMes)}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[11px] font-bold text-cyan-400 flex items-center gap-0.5">
                <TrendingUp className="h-3 w-3" />
                {receitasDelta}
              </span>
            </div>
          </div>
        </div>

        {/* Onda Neon Ciano */}
        <div className="absolute right-0 bottom-0 w-36 h-12 pointer-events-none opacity-85">
          <svg viewBox="0 0 140 50" fill="none" className="w-full h-full">
            <defs>
              <linearGradient id="sparklineCyan" x1="0" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#0284C7" stopOpacity="0.1" />
                <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#7DD3FC" />
              </linearGradient>
            </defs>
            <path
              d="M0 45 Q 25 35, 55 40 T 100 15 T 140 8"
              stroke="url(#sparklineCyan)"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
              className="drop-shadow-[0_0_8px_rgba(56,189,248,0.9)]"
            />
          </svg>
        </div>
      </div>

      {/* 3. Despesas do Mês (Vermelho / Carmim Neon) */}
      <div className="relative group overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-[#2D0B14]/90 via-[#21080E]/80 to-[#120407]/90 border border-rose-500/40 shadow-[0_0_30px_rgba(244,63,94,0.22)] backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-rose-400/60">
        <div className="pointer-events-none absolute -top-12 -left-12 w-32 h-32 rounded-full bg-rose-500/20 blur-2xl group-hover:bg-rose-400/30 transition" />
        
        <div className="relative z-10 flex items-start gap-3.5">
          {/* Ícone Seta Vermelha Subindo */}
          <div className="p-2.5 rounded-2xl bg-gradient-to-br from-rose-400 to-red-600 text-white font-bold shadow-[0_0_15px_rgba(244,63,94,0.6)] shrink-0">
            <ArrowUp className="h-6 w-6 stroke-[2.3]" />
          </div>

          <div className="min-w-0 flex-1">
            <span className="text-xs font-semibold text-slate-300 block">
              Despesas do Mês
            </span>
            <div className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              R$ {formatBRL(despesasMes)}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[11px] font-bold text-rose-400 flex items-center gap-0.5">
                <TrendingDown className="h-3 w-3" />
                {despesasDelta}
              </span>
            </div>
          </div>
        </div>

        {/* Onda Neon Vermelho */}
        <div className="absolute right-0 bottom-0 w-36 h-12 pointer-events-none opacity-85">
          <svg viewBox="0 0 140 50" fill="none" className="w-full h-full">
            <defs>
              <linearGradient id="sparklineRose" x1="0" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#E11D48" stopOpacity="0.1" />
                <stop offset="60%" stopColor="#FB7185" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#FDA4AF" />
              </linearGradient>
            </defs>
            <path
              d="M0 35 Q 35 48, 70 28 T 115 35 T 140 18"
              stroke="url(#sparklineRose)"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
              className="drop-shadow-[0_0_8px_rgba(251,113,133,0.9)]"
            />
          </svg>
        </div>
      </div>

      {/* 4. Patrimônio (Roxo / Violeta Neon) */}
      <div className="relative group overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-[#1C0E2D]/90 via-[#150A22]/80 to-[#0C0514]/90 border border-purple-500/40 shadow-[0_0_30px_rgba(168,85,247,0.22)] backdrop-blur-xl transition-all duration-300 hover:scale-[1.02] hover:border-purple-400/60">
        <div className="pointer-events-none absolute -top-12 -left-12 w-32 h-32 rounded-full bg-purple-500/20 blur-2xl group-hover:bg-purple-400/30 transition" />
        
        <div className="relative z-10 flex items-start gap-3.5">
          {/* Ícone Barras Roxas */}
          <div className="p-2.5 rounded-2xl bg-gradient-to-br from-purple-400 to-indigo-600 text-white font-bold shadow-[0_0_15px_rgba(168,85,247,0.6)] shrink-0">
            <BarChart3 className="h-6 w-6 stroke-[2.3]" />
          </div>

          <div className="min-w-0 flex-1">
            <span className="text-xs font-semibold text-slate-300 block">
              Patrimônio
            </span>
            <div className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
              R$ {formatBRL(patrimonioTotal)}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-0.5">
                <TrendingUp className="h-3 w-3" />
                {patrimonioDelta}
              </span>
            </div>
          </div>
        </div>

        {/* Onda Neon Roxa */}
        <div className="absolute right-0 bottom-0 w-36 h-12 pointer-events-none opacity-85">
          <svg viewBox="0 0 140 50" fill="none" className="w-full h-full">
            <defs>
              <linearGradient id="sparklinePurple" x1="0" y1="0" x2="140" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#7E22CE" stopOpacity="0.1" />
                <stop offset="60%" stopColor="#C084FC" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#E9D5FF" />
              </linearGradient>
            </defs>
            <path
              d="M0 45 Q 40 40, 75 22 T 115 15 T 140 5"
              stroke="url(#sparklinePurple)"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
              className="drop-shadow-[0_0_8px_rgba(192,132,252,0.9)]"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

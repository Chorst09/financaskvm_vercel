"use client";

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ShieldAlert, BarChart2, Lightbulb, ArrowRight } from 'lucide-react';

interface ZenV2BannerFooterProps {
  statusMessage?: string;
  statusSubtitle?: string;
  tipText?: string;
  /** "positive" = verde (superávit), "negative" = alerta (déficit). */
  tone?: 'positive' | 'negative';
}

export function ZenV2BannerFooter({
  statusMessage = "Você está no verde!",
  statusSubtitle = "Suas finanças estão equilibradas neste mês.",
  tipText = "Que tal guardar um pouco mais este mês? Sua meta de viagem agradece! 😉",
  tone = 'positive',
}: ZenV2BannerFooterProps) {
  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-3.5 sm:gap-4">
      {/* 1. Banner "Você está no verde!" (Ocupa 2 colunas no desktop) */}
      <div className={`lg:col-span-2 relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 ${tone === 'positive' ? 'bg-gradient-to-r from-[#062419]/90 via-[#071F15]/80 to-[#04140D]/90 border border-emerald-500/40 shadow-[0_10px_35px_rgba(16,185,129,0.18)]' : 'bg-gradient-to-r from-[#2A0A12]/90 via-[#1F0710]/80 to-[#14040A]/90 border border-rose-500/40 shadow-[0_10px_35px_rgba(244,63,94,0.18)]'} backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        {/* Luz ambiente */}
        <div className="pointer-events-none absolute -left-10 top-0 w-44 h-44 rounded-full bg-emerald-500/20 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3.5">
          {/* Escudo Verde Neon com Checkmark */}
          <div className={`p-3 rounded-2xl text-slate-950 font-bold shrink-0 ${tone === 'positive' ? 'bg-gradient-to-br from-emerald-400 to-green-600 shadow-[0_0_15px_rgba(52,211,153,0.7)]' : 'bg-gradient-to-br from-rose-400 to-red-600 shadow-[0_0_15px_rgba(244,63,94,0.7)]'}`}>
            {tone === 'positive' ? <ShieldCheck className="h-6 w-6 stroke-[2.4]" /> : <ShieldAlert className="h-6 w-6 stroke-[2.4]" />}
          </div>

          <div>
            <h3 className="text-base sm:text-lg font-black text-white tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              {statusMessage}
            </h3>
            <p className="text-xs text-slate-300 font-medium">
              {statusSubtitle}
            </p>
          </div>
        </div>

        {/* Botão Ver Relatório Completo */}
        <Link
          href="/analytics"
          className="relative z-10 shrink-0 h-10 px-4 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-emerald-500/50 hover:border-emerald-400 text-xs font-bold text-white flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(16,185,129,0.25)] hover:shadow-[0_0_20px_rgba(16,185,129,0.45)] group"
        >
          <BarChart2 className="h-4 w-4 text-emerald-400" />
          <span>Ver Relatório Completo</span>
          <ArrowRight className="h-3.5 w-3.5 text-emerald-400 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      {/* 2. Card "Dica Zen" com Ilustração da Planta e Moedas de Ouro (1 coluna) */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-[#1A1408]/90 via-[#140E05]/80 to-[#0A0702]/90 border border-amber-500/30 shadow-[0_10px_35px_rgba(245,158,11,0.15)] backdrop-blur-xl flex flex-col justify-between">
        {/* Luz ambiente âmbar */}
        <div className="pointer-events-none absolute -right-10 top-0 w-36 h-36 rounded-full bg-amber-500/15 blur-2xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1.5">
            <Lightbulb className="h-4 w-4 text-amber-400 animate-pulse" />
            <h4 className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">
              Dica Zen
            </h4>
          </div>

          <p className="text-xs text-slate-200 font-medium leading-relaxed pr-16 sm:pr-20">
            {tipText}
          </p>
        </div>

        {/* Ilustração no Canto Inferior Direito: Moedas Douradas e Broto Verde */}
        <div className="absolute right-3 bottom-2 pointer-events-none">
          <svg width="68" height="60" viewBox="0 0 80 70" fill="none">
            <defs>
              <linearGradient id="goldCoinGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="50%" stopColor="#EAB308" />
                <stop offset="100%" stopColor="#CA8A04" />
              </linearGradient>
              <linearGradient id="sproutGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#86EFAC" />
                <stop offset="60%" stopColor="#22C55E" />
                <stop offset="100%" stopColor="#15803D" />
              </linearGradient>
            </defs>

            {/* Pilha de Moedas de Ouro 3D */}
            {/* Moeda 1 (Base) */}
            <ellipse cx="48" cy="56" rx="20" ry="7" fill="url(#goldCoinGrad)" stroke="#FEF08A" strokeWidth="0.8" />
            <path d="M28 56 C28 60 68 60 68 56 L68 60 C68 64 28 64 28 60 Z" fill="#A16207" />

            {/* Moeda 2 */}
            <ellipse cx="48" cy="49" rx="20" ry="7" fill="url(#goldCoinGrad)" stroke="#FEF08A" strokeWidth="0.8" />
            <path d="M28 49 C28 53 68 53 68 49 L68 53 C68 57 28 57 28 53 Z" fill="#A16207" />

            {/* Moeda 3 (Topo) */}
            <ellipse cx="48" cy="42" rx="20" ry="7" fill="url(#goldCoinGrad)" stroke="#FEF08A" strokeWidth="0.8" />
            
            {/* Broto Verde de Planta Germinando */}
            {/* Caule */}
            <path
              d="M48 42 Q 44 28 42 16"
              stroke="#22C55E"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
              className="drop-shadow-[0_0_6px_rgba(34,197,94,0.8)]"
            />
            {/* Folha Esquerda */}
            <path
              d="M42 22 C32 18 30 10 38 10 C46 10 44 18 42 22 Z"
              fill="url(#sproutGrad)"
              stroke="#BBF7D0"
              strokeWidth="0.6"
              className="drop-shadow-[0_0_8px_rgba(74,222,128,0.9)]"
            />
            {/* Folha Direita */}
            <path
              d="M43 18 C53 14 55 6 47 6 C39 6 41 14 43 18 Z"
              fill="url(#sproutGrad)"
              stroke="#BBF7D0"
              strokeWidth="0.6"
              className="drop-shadow-[0_0_8px_rgba(74,222,128,0.9)]"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

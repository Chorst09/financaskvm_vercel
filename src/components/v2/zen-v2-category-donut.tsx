"use client";

import React from 'react';
import Link from 'next/link';
import { PieChart, ArrowRight } from 'lucide-react';

interface CategoryItem {
  name: string;
  value?: number;
  percentage: number;
  color: string;
}

interface ZenV2CategoryDonutProps {
  totalAmount: number;
  categories: CategoryItem[];
  periodLabel?: string;
}

export function ZenV2CategoryDonut({
  totalAmount,
  categories,
  periodLabel = 'Este mês',
}: ZenV2CategoryDonutProps) {

  const formatBRL = (val: number) => {
    return val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  // Construir anéis de SVG Donut
  const size = 160;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercent = 0;

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-[#08121A]/90 border border-emerald-500/20 shadow-[0_10px_35px_rgba(0,0,0,0.5)] backdrop-blur-xl flex flex-col justify-between">
      {/* Header */}
      <div className="relative z-10 flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-400">
            <PieChart className="h-4 w-4" />
          </div>
          <h3 className="text-xs sm:text-sm font-extrabold text-white tracking-tight">
            Despesas por Categoria
          </h3>
        </div>

        <Link
          href="/analytics"
          className="h-7 px-2.5 rounded-lg bg-slate-900/80 border border-slate-700/80 text-[11px] font-semibold text-slate-300 hover:text-white flex items-center gap-1 transition shadow-sm capitalize"
          title="Abrir análise detalhada"
        >
          <span>{periodLabel}</span>
          <ArrowRight className="h-3 w-3 text-slate-400" />
        </Link>
      </div>

      {categories.length === 0 ? (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center">
          <p className="text-xs text-slate-300 font-semibold">Nenhuma despesa concluída neste mês.</p>
          <Link href="/transactions" className="text-xs font-bold text-emerald-400 hover:text-emerald-300">
            Lançar uma despesa
          </Link>
        </div>
      ) : (
      <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-3">
        {/* Gráfico Donut com Total no Centro */}
        <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${size} ${size}`}>
            {/* Círculo de fundo cinza */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke="#0F172A"
              strokeWidth={strokeWidth}
              fill="transparent"
            />

            {/* Segmentos coloridos com gap */}
            {categories.map((cat, idx) => {
              const strokeDasharray = `${(cat.percentage / 100) * circumference} ${circumference}`;
              const strokeDashoffset = -((accumulatedPercent / 100) * circumference);
              accumulatedPercent += cat.percentage;

              return (
                <circle
                  key={idx}
                  aria-label={`${cat.name}: ${cat.percentage.toFixed(1)}%`}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={cat.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="butt"
                  fill="transparent"
                  className="transition-all duration-700 hover:opacity-80"
                  style={{
                    filter: `drop-shadow(0 0 4px ${cat.color}88)`,
                  }}
                />
              );
            })}
          </svg>

          {/* Texto Central: R$ 6.320,70 Total */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-[12px] font-black text-white tracking-tight leading-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              R$ {formatBRL(totalAmount)}
            </span>
            <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-0.5">
              Total
            </span>
          </div>
        </div>

        {/* Legenda com Lista e Porcentagens */}
        <div className="w-full sm:w-auto flex-1 space-y-1.5 min-w-[130px]">
          {categories.map((cat, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                  style={{ backgroundColor: cat.color, boxShadow: `0 0 6px ${cat.color}aa` }}
                />
                <span className="text-slate-300 font-medium truncate max-w-[110px]" title={cat.name}>
                  {cat.name}
                </span>
              </div>
              <span
                className="text-slate-200 font-mono font-bold text-[11px]"
                title={cat.value !== undefined ? `R$ ${formatBRL(cat.value)}` : undefined}
              >
                {cat.percentage.toFixed(1).replace('.', ',')}%
              </span>
            </div>
          ))}
        </div>
      </div>
      )}
    </div>
  );
}

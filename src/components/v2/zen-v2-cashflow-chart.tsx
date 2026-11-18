"use client";

import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';

interface CashflowPoint {
  month: string;
  receitas: number;
  despesas: number;
}

interface ZenV2CashflowChartProps {
  data?: CashflowPoint[];
}

const DEFAULT_DATA: CashflowPoint[] = [
  { month: 'Jun', receitas: 6500, despesas: 4800 },
  { month: 'Jul', receitas: 7200, despesas: 5600 },
  { month: 'Ago', receitas: 8100, despesas: 6400 },
  { month: 'Set', receitas: 7800, despesas: 5900 },
  { month: 'Out', receitas: 8400, despesas: 6200 },
  { month: 'Nov', receitas: 8750, despesas: 6320 },
];

export function ZenV2CashflowChart({ data = DEFAULT_DATA }: ZenV2CashflowChartProps) {
  const [period, setPeriod] = useState<'6M' | '12M' | '1A'>('6M');

  // Dimensões do gráfico SVG
  const width = 640;
  const height = 240;
  const paddingLeft = 65;
  const paddingRight = 35;
  const paddingTop = 35;
  const paddingBottom = 40;

  const chartW = width - paddingLeft - paddingRight;
  const chartH = height - paddingTop - paddingBottom;

  const maxY = 10000;

  const pointsCount = data.length;
  const getX = (index: number) => paddingLeft + (index / (pointsCount - 1)) * chartW;
  const getY = (val: number) => paddingTop + chartH - (val / maxY) * chartH;

  // Gerar coordenadas para linha suave (catmull-rom / bezier)
  const buildSmoothPath = (values: number[]) => {
    if (values.length === 0) return '';
    const points = values.map((v, i) => ({ x: getX(i), y: getY(v) }));

    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? 0 : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  };

  const lineReceitas = buildSmoothPath(data.map(d => d.receitas));
  const lineDespesas = buildSmoothPath(data.map(d => d.despesas));

  const areaReceitas = `${lineReceitas} L ${getX(pointsCount - 1)} ${paddingTop + chartH} L ${getX(0)} ${paddingTop + chartH} Z`;
  const areaDespesas = `${lineDespesas} L ${getX(pointsCount - 1)} ${paddingTop + chartH} L ${getX(0)} ${paddingTop + chartH} Z`;

  // Último ponto (Novembro) com tooltip
  const lastIndex = pointsCount - 1;
  const lastReceita = data[lastIndex].receitas;
  const lastDespesa = data[lastIndex].despesas;
  const lastX = getX(lastIndex);
  const lastYReceita = getY(lastReceita);
  const lastYDespesa = getY(lastDespesa);

  return (
    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-6 bg-[#08121A]/90 border border-emerald-500/20 shadow-[0_10px_35px_rgba(0,0,0,0.5)] backdrop-blur-xl flex flex-col justify-between">
      {/* Luz ambiente de fundo */}
      <div className="pointer-events-none absolute -top-16 left-1/4 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 w-64 h-64 rounded-full bg-amber-500/10 blur-3xl" />

      {/* Header do Gráfico */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/30 to-indigo-600/30 border border-blue-400/30 text-blue-400 shadow-sm">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-white tracking-tight">
              Fluxo Financeiro
            </h3>
            <span className="text-[11px] text-slate-400 block -mt-0.5">
              Últimos 6 meses
            </span>
          </div>
        </div>

        {/* Legenda e Filtros de Período [6M, 12M, 1A] */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Legenda com bolinhas coloridas */}
          <div className="flex items-center gap-3 text-xs font-semibold">
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
              <span>Receitas</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)]" />
              <span>Despesas</span>
            </div>
          </div>

          {/* Filtros em Pílula */}
          <div className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-700/60 shadow-inner">
            {(['6M', '12M', '1A'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-2.5 py-0.5 rounded-lg text-xs font-bold transition-all ${
                  period === p
                    ? 'bg-gradient-to-r from-emerald-400 to-green-500 text-slate-950 shadow-[0_0_10px_rgba(52,211,153,0.6)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Área do Gráfico SVG com Curvas Suaves e Efeito Neon */}
      <div className="relative w-full overflow-x-auto select-none">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[500px] overflow-visible"
        >
          <defs>
            {/* Gradiente de preenchimento de Receitas (Verde Neon) */}
            <linearGradient id="glowReceitas" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#10B981" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </linearGradient>

            {/* Gradiente de preenchimento de Despesas (Laranja / Âmbar Neon) */}
            <linearGradient id="glowDespesas" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>

            {/* Filtros de Glow */}
            <filter id="neonGreenGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <filter id="neonOrangeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Linhas de Grade Horizontais */}
          {[0, 2500, 5000, 7500, 10000].map((val) => {
            const y = getY(val);
            const label = val === 0 ? 'R$ 0' : val === 10000 ? 'R$ 10k' : `R$ ${(val / 1000).toFixed(1).replace('.0', '')}k`;
            return (
              <g key={val}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="#1E293B"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                  opacity="0.6"
                />
                <text
                  x={paddingLeft - 12}
                  y={y + 3.5}
                  textAnchor="end"
                  fill="#64748B"
                  fontSize="10"
                  fontFamily="system-ui, sans-serif"
                  fontWeight="600"
                >
                  {label}
                </text>
              </g>
            );
          })}

          {/* Áreas Preenchidas */}
          <path d={areaReceitas} fill="url(#glowReceitas)" />
          <path d={areaDespesas} fill="url(#glowDespesas)" />

          {/* Linhas Principais das Curvas */}
          <path
            d={lineDespesas}
            fill="none"
            stroke="#F59E0B"
            strokeWidth="3.2"
            strokeLinecap="round"
            className="drop-shadow-[0_0_10px_rgba(245,158,11,0.85)]"
          />
          <path
            d={lineReceitas}
            fill="none"
            stroke="#10B981"
            strokeWidth="3.2"
            strokeLinecap="round"
            className="drop-shadow-[0_0_10px_rgba(16,185,129,0.85)]"
          />

          {/* Pontos com Halo de Luz */}
          {data.map((d, i) => {
            const x = getX(i);
            const yR = getY(d.receitas);
            const yD = getY(d.despesas);

            return (
              <g key={i}>
                {/* Ponto Receitas (Verde) */}
                <circle cx={x} cy={yR} r="6" fill="#061A12" stroke="#34D399" strokeWidth="2.5" className="drop-shadow-[0_0_8px_rgba(52,211,153,1)]" />
                <circle cx={x} cy={yR} r="2.2" fill="#FFFFFF" />

                {/* Ponto Despesas (Laranja) */}
                <circle cx={x} cy={yD} r="6" fill="#1C1004" stroke="#FBBF24" strokeWidth="2.5" className="drop-shadow-[0_0_8px_rgba(251,191,36,1)]" />
                <circle cx={x} cy={yD} r="2.2" fill="#FFFFFF" />

                {/* Rótulo do Mês no Eixo X */}
                <text
                  x={x}
                  y={paddingTop + chartH + 20}
                  textAnchor="middle"
                  fill="#94A3B8"
                  fontSize="11"
                  fontWeight="600"
                >
                  {d.month}
                </text>
              </g>
            );
          })}

          {/* Floating Badges no Ponto Ativo (Novembro) */}
          {/* Badge Receita: R$ 8.750 */}
          <g transform={`translate(${lastX}, ${lastYReceita - 18})`}>
            <rect
              x="-36"
              y="-12"
              width="72"
              height="22"
              rx="11"
              fill="#10B981"
              className="drop-shadow-[0_0_12px_rgba(16,185,129,0.8)]"
            />
            <text
              x="0"
              y="3.5"
              textAnchor="middle"
              fill="#062215"
              fontSize="11"
              fontWeight="800"
            >
              R$ 8.750
            </text>
          </g>

          {/* Badge Despesa: R$ 6.320 */}
          <g transform={`translate(${lastX}, ${lastYDespesa + 22})`}>
            <rect
              x="-36"
              y="-12"
              width="72"
              height="22"
              rx="11"
              fill="#F59E0B"
              className="drop-shadow-[0_0_12px_rgba(245,158,11,0.8)]"
            />
            <text
              x="0"
              y="3.5"
              textAnchor="middle"
              fill="#221102"
              fontSize="11"
              fontWeight="800"
            >
              R$ 6.320
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

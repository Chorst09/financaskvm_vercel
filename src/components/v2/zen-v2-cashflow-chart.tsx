"use client";

import React, { useState } from 'react';
import { BarChart3 } from 'lucide-react';

interface CashflowPoint {
  month: string;
  receitas: number;
  despesas: number;
}

interface ZenV2CashflowChartProps {
  /** Até 12 meses, do mais antigo para o mais recente. */
  data: CashflowPoint[];
}

const PERIODS = { '6M': 6, '12M': 12 } as const;
type Period = keyof typeof PERIODS;

const compactBRL = (val: number) => {
  if (Math.abs(val) >= 1000) {
    const k = val / 1000;
    return `R$ ${k.toLocaleString('pt-BR', { maximumFractionDigits: k >= 100 ? 0 : 1 })}k`;
  }
  return `R$ ${Math.round(val).toLocaleString('pt-BR')}`;
};
const fullBRL = (val: number) => val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/** Escala "redonda" para o eixo Y (múltiplos que dividem bem em 4 faixas). */
function niceMax(value: number) {
  if (value <= 0) return 1000;
  const exp = Math.pow(10, Math.floor(Math.log10(value)));
  const step = [1, 1.2, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].find((m) => m * exp >= value) ?? 10;
  return step * exp;
}

export function ZenV2CashflowChart({ data: allData }: ZenV2CashflowChartProps) {
  const [period, setPeriod] = useState<Period>('6M');
  const [hover, setHover] = useState<number | null>(null);
  const data = allData.slice(-PERIODS[period]);

  // Dimensões do gráfico SVG
  const width = 640;
  const height = 240;
  const paddingLeft = 65;
  const paddingRight = 35;
  const paddingTop = 35;
  const paddingBottom = 40;

  const chartW = width - paddingLeft - paddingRight;
  const chartH = height - paddingTop - paddingBottom;

  const maxY = niceMax(Math.max(0, ...data.flatMap((d) => [d.receitas, d.despesas])) * 1.08);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * maxY);
  const hasValues = data.some((d) => d.receitas > 0 || d.despesas > 0);

  const pointsCount = data.length;
  const getX = (index: number) => paddingLeft + (pointsCount > 1 ? (index / (pointsCount - 1)) * chartW : chartW / 2);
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
      const cp1y = Math.min(paddingTop + chartH, p1.y + (p2.y - p0.y) / 6);
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = Math.min(paddingTop + chartH, p2.y - (p3.y - p1.y) / 6);

      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  };

  const lineReceitas = buildSmoothPath(data.map(d => d.receitas));
  const lineDespesas = buildSmoothPath(data.map(d => d.despesas));

  const areaReceitas = `${lineReceitas} L ${getX(pointsCount - 1)} ${paddingTop + chartH} L ${getX(0)} ${paddingTop + chartH} Z`;
  const areaDespesas = `${lineDespesas} L ${getX(pointsCount - 1)} ${paddingTop + chartH} L ${getX(0)} ${paddingTop + chartH} Z`;

  // Ponto em destaque: o que está sob o mouse ou o mês selecionado (último)
  const activeIndex = hover ?? pointsCount - 1;
  const active = data[activeIndex];
  const activeX = getX(activeIndex);
  const activeYReceita = getY(active?.receitas ?? 0);
  const activeYDespesa = getY(active?.despesas ?? 0);
  // Evita sobrepor os dois rótulos quando os valores estão próximos
  const receitaAbove = activeYReceita <= activeYDespesa;
  const badgeX = Math.min(Math.max(activeX, paddingLeft + 40), width - paddingRight - 10);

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
              {period === '6M' ? 'Últimos 6 meses' : 'Últimos 12 meses'} · receitas e despesas concluídas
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
            {(Object.keys(PERIODS) as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                aria-pressed={period === p}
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

      {/* Resumo do mês em destaque (acessível e legível no celular) */}
      {active && (
        <p className="relative z-10 text-[11px] text-slate-400 mb-1" aria-live="polite">
          <span className="font-semibold text-slate-200">{active.month}:</span>{' '}
          receitas <span className="text-emerald-400 font-semibold">{fullBRL(active.receitas)}</span> · despesas{' '}
          <span className="text-amber-400 font-semibold">{fullBRL(active.despesas)}</span> · resultado{' '}
          <span className={active.receitas - active.despesas >= 0 ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-semibold'}>
            {fullBRL(active.receitas - active.despesas)}
          </span>
        </p>
      )}

      {/* Área do Gráfico SVG com Curvas Suaves e Efeito Neon */}
      <div className="relative w-full overflow-x-auto select-none">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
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
          {ticks.map((val) => {
            const y = getY(val);
            const label = compactBRL(val);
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
                {/* Área invisível para mostrar os valores do mês ao passar o mouse/tocar */}
                <rect
                  x={x - chartW / Math.max(1, pointsCount - 1) / 2}
                  y={paddingTop}
                  width={chartW / Math.max(1, pointsCount - 1)}
                  height={chartH}
                  fill="transparent"
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => setHover(i)}
                  style={{ cursor: 'pointer' }}
                >
                  <title>{`${d.month}: receitas ${fullBRL(d.receitas)} · despesas ${fullBRL(d.despesas)}`}</title>
                </rect>
                {i === activeIndex && (
                  <line x1={x} x2={x} y1={paddingTop} y2={paddingTop + chartH} stroke="#334155" strokeDasharray="3 4" pointerEvents="none" />
                )}
                {/* Ponto Receitas (Verde) */}
                <circle pointerEvents="none" cx={x} cy={yR} r="6" fill="#061A12" stroke="#34D399" strokeWidth="2.5" className="drop-shadow-[0_0_8px_rgba(52,211,153,1)]" />
                <circle pointerEvents="none" cx={x} cy={yR} r="2.2" fill="#FFFFFF" />

                {/* Ponto Despesas (Laranja) */}
                <circle pointerEvents="none" cx={x} cy={yD} r="6" fill="#1C1004" stroke="#FBBF24" strokeWidth="2.5" className="drop-shadow-[0_0_8px_rgba(251,191,36,1)]" />
                <circle pointerEvents="none" cx={x} cy={yD} r="2.2" fill="#FFFFFF" />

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

          {/* Rótulos com os valores do mês em destaque */}
          {active && hasValues && (
            <g pointerEvents="none">
              <g transform={`translate(${badgeX}, ${receitaAbove ? activeYReceita - 18 : activeYReceita + 22})`}>
                <rect x="-44" y="-12" width="88" height="22" rx="11" fill="#10B981" className="drop-shadow-[0_0_12px_rgba(16,185,129,0.8)]" />
                <text x="0" y="3.5" textAnchor="middle" fill="#062215" fontSize="11" fontWeight="800">
                  {compactBRL(active.receitas)}
                </text>
              </g>
              <g transform={`translate(${badgeX}, ${receitaAbove ? activeYDespesa + 22 : activeYDespesa - 18})`}>
                <rect x="-44" y="-12" width="88" height="22" rx="11" fill="#F59E0B" className="drop-shadow-[0_0_12px_rgba(245,158,11,0.8)]" />
                <text x="0" y="3.5" textAnchor="middle" fill="#221102" fontSize="11" fontWeight="800">
                  {compactBRL(active.despesas)}
                </text>
              </g>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}

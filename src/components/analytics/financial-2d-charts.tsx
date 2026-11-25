"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, Layers, Radar as RadarIcon, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const formatBRL = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const compactBRL = (value: number) =>
  new Intl.NumberFormat("pt-BR", {
    notation: "compact",
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 1,
  }).format(value);

const glassTooltipStyle = {
  backgroundColor: "rgba(4, 11, 18, 0.92)",
  borderColor: "rgba(255, 255, 255, 0.14)",
  borderRadius: "14px",
  color: "#f8fafc",
  boxShadow: "0 12px 32px rgba(0, 0, 0, 0.65)",
  backdropFilter: "blur(12px)",
};

export function AccountingWaterfall2DChart({
  title = "Fluxo Contábil em Cascata (2D)",
  description = "Visualização passo a passo de como o Saldo Anterior + Receitas − Despesas formam o Saldo Final.",
  openingBalance,
  totalIncome,
  totalExpenses,
  balance,
  className,
}: {
  title?: string;
  description?: string;
  openingBalance: number;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  className?: string;
}) {
  const id = React.useId().replace(/:/g, "");
  const rows = [
    { name: "Saldo Anterior", value: openingBalance, color: "#0ea5e9" },
    { name: "(+) Receitas", value: totalIncome, color: "#10b981" },
    { name: "(-) Despesas", value: -Math.abs(totalExpenses), color: "#f43f5e" },
    { name: "Saldo Final", value: balance, color: balance >= 0 ? "#14b8a6" : "#f59e0b" },
  ];

  const hasData = rows.some((r) => r.value !== 0);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6",
        "bg-gradient-to-br from-[#07131D]/90 via-[#050D15]/85 to-[#02060A]/95",
        "border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl",
        className
      )}
    >
      <div className="pointer-events-none absolute -top-16 -right-16 w-44 h-44 rounded-full bg-teal-500/10 blur-3xl" />
      <div className="space-y-1.5 pb-4">
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-400">
          <Layers className="h-3.5 w-3.5" /> Gráfico 2D Neon
        </span>
        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">{title}</h3>
        <p className="text-xs text-slate-300 leading-relaxed">{description}</p>
      </div>

      {!hasData ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-white/10 bg-black/20 text-sm text-slate-400">
          Sem movimentações no período selecionado.
        </div>
      ) : (
        <div className="h-[260px] w-full rounded-2xl bg-slate-950/45 border border-white/5 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 16, right: 16, left: 4, bottom: 8 }}>
              <defs>
                {rows.map((r, i) => (
                  <linearGradient key={r.name} id={`${id}-wf-${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={r.color} stopOpacity={0.95} />
                    <stop offset="100%" stopColor={r.color} stopOpacity={0.35} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: "#cbd5e1", fontSize: 11, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={compactBRL}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={72}
              />
              <ReferenceLine y={0} stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" />
              <Tooltip
                contentStyle={glassTooltipStyle}
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                formatter={(value: number) => [formatBRL(Number(value)), "Valor"]}
              />
              <Bar dataKey="value" radius={[10, 10, 4, 4]} maxBarSize={56}>
                {rows.map((r, i) => (
                  <Cell key={r.name} fill={`url(#${id}-wf-${i})`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function MonthlyPulse2DChart({
  title = "Pulso Diário de Caixa (2D)",
  description = "Evolução diária de entradas, saídas e saldo acumulado ao longo do mês.",
  data,
  className,
}: {
  title?: string;
  description?: string;
  data: { day: string; income: number; expense: number; balance: number }[];
  className?: string;
}) {
  const id = React.useId().replace(/:/g, "");
  const hasData = data.some((d) => d.income > 0 || d.expense > 0);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6",
        "bg-gradient-to-br from-[#07131D]/90 via-[#050D15]/85 to-[#02060A]/95",
        "border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl",
        className
      )}
    >
      <div className="pointer-events-none absolute -top-16 -left-16 w-44 h-44 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="space-y-1.5 pb-4">
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-sky-400">
          <Activity className="h-3.5 w-3.5" /> Gráfico 2D Gradiente
        </span>
        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">{title}</h3>
        <p className="text-xs text-slate-300 leading-relaxed">{description}</p>
      </div>

      {!hasData ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-white/10 bg-black/20 text-sm text-slate-400">
          Sem movimentações concluídas neste mês.
        </div>
      ) : (
        <div className="h-[260px] w-full rounded-2xl bg-slate-950/45 border border-white/5 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 16, right: 16, left: 4, bottom: 8 }}>
              <defs>
                <linearGradient id={`${id}-bal`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.38} />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id={`${id}-inc`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.28} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="day"
                tick={{ fill: "#cbd5e1", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                minTickGap={16}
              />
              <YAxis
                tickFormatter={compactBRL}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={72}
              />
              <ReferenceLine y={0} stroke="rgba(255,255,255,0.22)" strokeDasharray="4 4" />
              <Tooltip
                contentStyle={glassTooltipStyle}
                labelFormatter={(day) => `Dia ${day}`}
                formatter={(value: number, name: string) => [formatBRL(Number(value)), name]}
              />
              <Area
                type="monotone"
                dataKey="income"
                name="Entradas do dia"
                stroke="#10b981"
                strokeWidth={2}
                fill={`url(#${id}-inc)`}
              />
              <Area
                type="monotone"
                dataKey="balance"
                name="Acumulado do mês"
                stroke="#38bdf8"
                strokeWidth={3}
                fill={`url(#${id}-bal)`}
                activeDot={{ r: 5, strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function CategoryRadar2DChart({
  title = "Radar de Categorias (2D)",
  description = "Comparação multidimensional entre o orçamento previsto e o gasto realizado por categoria.",
  data,
  className,
}: {
  title?: string;
  description?: string;
  data: { category: string; forecasted: number; realized: number }[];
  className?: string;
}) {
  const sliced = data.slice(0, 7);
  const hasData = sliced.length >= 3 && sliced.some((d) => d.forecasted > 0 || d.realized > 0);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6",
        "bg-gradient-to-br from-[#07131D]/90 via-[#050D15]/85 to-[#02060A]/95",
        "border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl",
        className
      )}
    >
      <div className="pointer-events-none absolute -bottom-16 -right-16 w-44 h-44 rounded-full bg-purple-500/10 blur-3xl" />
      <div className="space-y-1.5 pb-4">
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-purple-400">
          <RadarIcon className="h-3.5 w-3.5" /> Radar 2D Neon
        </span>
        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">{title}</h3>
        <p className="text-xs text-slate-300 leading-relaxed">{description}</p>
      </div>

      {!hasData ? (
        <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/10 bg-black/20 p-6 text-center text-sm text-slate-400">
          <Sparkles className="h-6 w-6 text-purple-400/60" />
          <p>São necessárias ao menos 3 categorias com valores para formar o radar.</p>
        </div>
      ) : (
        <div className="h-[270px] w-full rounded-2xl bg-slate-950/45 border border-white/5 p-2">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={sliced} outerRadius="72%">
              <PolarGrid stroke="rgba(148,163,184,0.22)" />
              <PolarAngleAxis
                dataKey="category"
                tick={{ fill: "#cbd5e1", fontSize: 11, fontWeight: 500 }}
              />
              <PolarRadiusAxis
                tickFormatter={compactBRL}
                tick={{ fill: "#64748b", fontSize: 10 }}
                axisLine={false}
              />
              <Tooltip
                contentStyle={glassTooltipStyle}
                formatter={(value: number, name: string) => [formatBRL(Number(value)), name]}
              />
              <Radar
                name="Previsto"
                dataKey="forecasted"
                stroke="#0ea5e9"
                fill="#0ea5e9"
                fillOpacity={0.22}
                strokeWidth={2}
              />
              <Radar
                name="Realizado"
                dataKey="realized"
                stroke="#f43f5e"
                fill="#f43f5e"
                fillOpacity={0.32}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

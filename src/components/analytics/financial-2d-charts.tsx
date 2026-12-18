"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, Layers, Sparkles } from "lucide-react";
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
  description = "Cada barra parte de onde a anterior terminou: Saldo Anterior + Receitas − Despesas = Saldo Final.",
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
  // Cascata real: cada barra começa onde a anterior terminou.
  const afterIncome = openingBalance + totalIncome;
  const afterExpenses = afterIncome - Math.abs(totalExpenses);
  const span = (a: number, b: number): [number, number] => [Math.min(a, b), Math.max(a, b)];
  const rows = [
    { name: "Saldo Anterior", value: openingBalance, range: span(0, openingBalance), color: openingBalance >= 0 ? "#0ea5e9" : "#f59e0b" },
    { name: "(+) Receitas", value: totalIncome, range: span(openingBalance, afterIncome), color: "#10b981" },
    { name: "(-) Despesas", value: -Math.abs(totalExpenses), range: span(afterIncome, afterExpenses), color: "#f43f5e" },
    { name: "Saldo Final", value: balance, range: span(0, balance), color: balance >= 0 ? "#14b8a6" : "#f59e0b" },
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
                formatter={(_value: unknown, _name: unknown, item: { payload?: { value: number } }) => [
                  formatBRL(Number(item?.payload?.value ?? 0)),
                  "Valor",
                ]}
              />
              <Bar dataKey="range" radius={[8, 8, 8, 8]} maxBarSize={56} isAnimationActive={false}>
                {rows.map((r, i) => (
                  <Cell key={r.name} fill={`url(#${id}-wf-${i})`} />
                ))}
                <LabelList
                  dataKey="value"
                  position="top"
                  formatter={(v: number) => compactBRL(Number(v))}
                  style={{ fill: "#e2e8f0", fontSize: 11, fontWeight: 700 }}
                />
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
  description = "Entradas e saídas de cada dia e o resultado acumulado do mês (começa em zero, sem o saldo anterior).",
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
                <linearGradient id={`${id}-exp`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity={0.24} />
                  <stop offset="100%" stopColor="#f43f5e" stopOpacity={0.01} />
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
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "#cbd5e1", paddingTop: 4 }} />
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
                dataKey="expense"
                name="Saídas do dia"
                stroke="#f43f5e"
                strokeWidth={2}
                fill={`url(#${id}-exp)`}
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

/**
 * Desvio por categoria (substitui o antigo radar): barra verde = ficou dentro
 * do previsto (sobrou), barra vermelha = gastou além do previsto.
 */
export function CategoryVariance2DChart({
  title = "Onde o orçamento estourou ou sobrou",
  description = "Previsto − realizado por categoria de despesa. Verde: gastou menos que o previsto. Vermelho: passou do previsto (ou gastou sem previsão).",
  data,
  className,
}: {
  title?: string;
  description?: string;
  data: { category: string; forecasted: number; realized: number }[];
  className?: string;
}) {
  const rows = data
    .map((d) => ({ ...d, variance: Math.round((d.forecasted - d.realized) * 100) / 100 }))
    .filter((d) => d.variance !== 0)
    .sort((a, b) => a.variance - b.variance)
    .slice(0, 10);
  const height = Math.max(200, rows.length * 34 + 40);
  // Eixo simétrico com folga para os rótulos não encostarem nos nomes.
  const rawExtent = Math.max(1, ...rows.map((r) => Math.abs(r.variance))) * 1.3;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawExtent)));
  const extent = ([1, 2, 2.5, 5, 10].find((m) => m * magnitude >= rawExtent) ?? 10) * magnitude;
  const ticks = [-extent, -extent / 2, 0, extent / 2, extent];

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6",
        "bg-gradient-to-br from-[#0E0A1D]/90 via-[#070614]/85 to-[#03020A]/95",
        "border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl",
        className
      )}
    >
      <div className="pointer-events-none absolute -bottom-16 -right-16 w-44 h-44 rounded-full bg-violet-500/10 blur-3xl" />
      <div className="space-y-1.5 pb-4">
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-violet-400">
          <Sparkles className="h-3.5 w-3.5" /> Desvio do orçamento
        </span>
        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">{title}</h3>
        <p className="text-xs text-slate-300 leading-relaxed">{description}</p>
      </div>

      {rows.length === 0 ? (
        <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-white/10 bg-black/20 text-sm text-slate-400">
          Nenhum desvio entre previsto e realizado neste período.
        </div>
      ) : (
        <div
          className="w-full rounded-2xl bg-slate-950/45 border border-white/5 p-2"
          style={{ height }}
          role="img"
          aria-label="Desvio entre previsto e realizado por categoria"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
              <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" horizontal={false} />
              <XAxis
                type="number"
                domain={[-extent, extent]}
                ticks={ticks}
                tickFormatter={compactBRL}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="category"
                width={110}
                tickFormatter={(name: string) => (name.length > 15 ? `${name.slice(0, 14)}…` : name)}
                tick={{ fill: "#e2e8f0", fontSize: 11, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine x={0} stroke="rgba(255,255,255,0.35)" />
              <Tooltip
                contentStyle={glassTooltipStyle}
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                formatter={(_v: unknown, _n: unknown, item: { payload?: { forecasted: number; realized: number; variance: number } }) => {
                  const p = item?.payload;
                  if (!p) return ["", ""];
                  return [
                    `${p.variance >= 0 ? "Sobrou" : "Excedeu"} ${formatBRL(Math.abs(p.variance))} (previsto ${formatBRL(p.forecasted)}, realizado ${formatBRL(p.realized)})`,
                    "Desvio",
                  ];
                }}
              />
              <Bar dataKey="variance" radius={[4, 4, 4, 4]} maxBarSize={22} isAnimationActive={false}>
                {rows.map((r) => (
                  <Cell key={r.category} fill={r.variance >= 0 ? "#10b981" : "#f43f5e"} />
                ))}
                <LabelList
                  dataKey="variance"
                  content={(props: any) => {
                    const { x = 0, y = 0, width = 0, height: h = 0, value } = props;
                    const v = Number(value);
                    // Barra negativa: width < 0 em recharts; o rótulo fica à esquerda da ponta.
                    const end = Number(x) + Number(width);
                    const left = Math.min(Number(x), end);
                    const right = Math.max(Number(x), end);
                    const negative = v < 0;
                    return (
                      <text
                        x={negative ? left - 6 : right + 6}
                        y={Number(y) + Number(h) / 2 + 4}
                        textAnchor={negative ? "end" : "start"}
                        fill="#e2e8f0"
                        fontSize={11}
                        fontWeight={700}
                      >
                        {`${negative ? "−" : "+"}${compactBRL(Math.abs(v))}`}
                      </text>
                    );
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

/**
 * Evolução mensal: barras de receitas e despesas e linha do saldo acumulado.
 * Gráfico principal para responder "estou melhorando mês a mês?".
 */
export function MonthlyEvolution2DChart({
  title = "Evolução mês a mês",
  description = "Receitas e despesas concluídas em cada mês (barras) e o saldo acumulado no fim do mês (linha).",
  data,
  className,
}: {
  title?: string;
  description?: string;
  data: { label: string; income: number; expense: number; balance: number }[];
  className?: string;
}) {
  const hasData = data.some((r) => r.income !== 0 || r.expense !== 0);
  const best = data.reduce<{ label: string; net: number } | null>((acc, r) => {
    const net = r.income - r.expense;
    return !acc || net > acc.net ? { label: r.label, net } : acc;
  }, null);
  const worst = data.reduce<{ label: string; net: number } | null>((acc, r) => {
    const net = r.income - r.expense;
    return !acc || net < acc.net ? { label: r.label, net } : acc;
  }, null);
  const avgExpense = data.length ? data.reduce((s, r) => s + r.expense, 0) / data.length : 0;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6",
        "bg-gradient-to-br from-[#07131D]/90 via-[#050D15]/85 to-[#02060A]/95",
        "border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl",
        className
      )}
    >
      <div className="pointer-events-none absolute -top-16 -left-16 w-44 h-44 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="flex flex-col gap-3 pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1.5">
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-400">
            <Activity className="h-3.5 w-3.5" /> Visão de 12 meses
          </span>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">{title}</h3>
          <p className="text-xs text-slate-300 leading-relaxed">{description}</p>
        </div>
        {hasData && best && worst && (
          <div className="grid grid-cols-3 gap-2 text-[11px]">
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2">
              <p className="text-slate-400">Melhor mês</p>
              <p className="font-bold text-emerald-300 capitalize">{best.label} · {compactBRL(best.net)}</p>
            </div>
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2">
              <p className="text-slate-400">Pior mês</p>
              <p className="font-bold text-rose-300 capitalize">{worst.label} · {compactBRL(worst.net)}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
              <p className="text-slate-400">Gasto médio</p>
              <p className="font-bold text-slate-100">{compactBRL(avgExpense)}/mês</p>
            </div>
          </div>
        )}
      </div>

      {!hasData ? (
        <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-white/10 bg-black/20 text-sm text-slate-400">
          Sem movimentações nos últimos meses.
        </div>
      ) : (
        <div
          className="h-[300px] w-full rounded-2xl bg-slate-950/45 border border-white/5 p-2"
          role="img"
          aria-label="Receitas, despesas e saldo acumulado por mês"
        >
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 16, right: 8, left: 4, bottom: 4 }}>
              <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "#cbd5e1", fontSize: 11, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                yAxisId="flow"
                tickFormatter={compactBRL}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={72}
              />
              <YAxis
                yAxisId="balance"
                orientation="right"
                tickFormatter={compactBRL}
                tick={{ fill: "#7dd3fc", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={72}
              />
              <Tooltip
                contentStyle={glassTooltipStyle}
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                formatter={(value: number, name: string) => [formatBRL(Number(value)), name]}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "#cbd5e1", paddingTop: 6 }} />
              <ReferenceLine yAxisId="flow" y={0} stroke="rgba(255,255,255,0.22)" />
              <Bar yAxisId="flow" dataKey="income" name="Receitas" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={22} />
              <Bar yAxisId="flow" dataKey="expense" name="Despesas" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={22} />
              <Line
                yAxisId="balance"
                type="monotone"
                dataKey="balance"
                name="Saldo acumulado"
                stroke="#38bdf8"
                strokeWidth={3}
                dot={{ r: 3, fill: "#38bdf8" }}
                activeDot={{ r: 6 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

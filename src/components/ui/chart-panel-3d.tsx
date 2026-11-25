"use client";

import { useId, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3, Box, PieChart as PieIcon, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { Bar3DShape, Pie3DShape } from "./chart-shapes-3d";
import { cn } from "@/lib/utils";

export const CHART_3D_COLORS = [
  "#10b981", // Emerald Neon
  "#0ea5e9", // Cyan / Eletric Blue
  "#f59e0b", // Amber / Ouro
  "#f43f5e", // Rose / Carmim
  "#a855f7", // Roxo / Violeta
  "#06b6d4", // Ciano Puro
  "#ec4899", // Rosa Neon
  "#34d399", // Menta Neon
];

export type ChartDatum3D = { name: string; value: number; color?: string };

type Props = {
  title: string;
  description: string;
  data: ChartDatum3D[];
  defaultView?: "bar" | "pie";
  allowPie?: boolean;
  unit?: "currency" | "number" | "percent";
  className?: string;
};

export function ChartPanel3D({
  title,
  description,
  data,
  defaultView = "bar",
  allowPie = true,
  unit = "currency",
  className,
}: Props) {
  const id = useId();
  const [view, setView] = useState(defaultView);
  const rows = data.filter((row) => Number.isFinite(row.value));
  const hasValues = rows.some((row) => row.value !== 0);
  const canShowPie = allowPie && rows.every((row) => row.value >= 0);
  const showPie = view === "pie" && canShowPie;

  const format = (value: number) =>
    unit === "currency"
      ? value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
      : `${value.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}${
          unit === "percent" ? "%" : ""
        }`;

  const colored = rows.map((row, i) => ({
    ...row,
    color: row.color || CHART_3D_COLORS[i % CHART_3D_COLORS.length],
  }));

  const positive = colored
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value);

  const slices = positive.slice(0, 6);
  if (positive.length > 6) {
    slices.push({
      name: "Demais itens",
      value: positive.slice(6).reduce((sum, row) => sum + row.value, 0),
      color: "#64748b",
    });
  }
  const total = positive.reduce((sum, row) => sum + row.value, 0);

  return (
    <div
      className={cn(
        "relative min-w-0 overflow-hidden rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6",
        "bg-gradient-to-br from-[#07131D]/90 via-[#050D15]/85 to-[#02060A]/95",
        "border border-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl",
        "transition-all duration-300 hover:border-emerald-500/30",
        className
      )}
    >
      {/* Luz ambiente de fundo neon no card do gráfico */}
      <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl opacity-70" />

      <div className="flex flex-col gap-2.5 pb-4">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-400">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" /> Gráfico 3D Interativo
          </span>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
            3D Neon
          </span>
        </div>

        <h3 id={`${id}-title`} className="text-base sm:text-lg font-bold text-white tracking-tight">
          {title}
        </h3>
        <p className="text-xs text-slate-300 font-medium leading-relaxed">
          {description}
        </p>

        {canShowPie && hasValues && (
          <div
            role="group"
            aria-label={`Modelo do gráfico: ${title}`}
            className="flex w-fit gap-1 rounded-xl bg-slate-950/70 p-1 border border-white/10 mt-1"
          >
            {(
              [
                { value: "bar", label: "Colunas 3D", icon: BarChart3 },
                { value: "pie", label: "Pizza 3D", icon: PieIcon },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={view === option.value}
                onClick={() => setView(option.value)}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer",
                  view === option.value
                    ? "bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 shadow-[0_0_12px_rgba(16,185,129,0.5)]"
                    : "text-slate-300 hover:text-white hover:bg-white/5"
                )}
              >
                <option.icon className="h-3.5 w-3.5" />
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        {!hasValues ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/10 bg-black/20 p-6 text-center text-sm text-slate-400">
            <BarChart3 className="h-8 w-8 opacity-40 text-emerald-400" />
            <p>Sem valores para exibir neste período.</p>
          </div>
        ) : (
          <>
            <div
              className="chart-stage-3d h-[280px] w-full min-w-0 overflow-x-auto overflow-y-hidden rounded-2xl sm:h-[300px] p-2 bg-slate-950/40 border border-white/5 shadow-inner"
              role="group"
              aria-labelledby={`${id}-title`}
              tabIndex={!showPie && colored.length > 8 ? 0 : undefined}
            >
              <div
                className="h-full w-full"
                style={
                  !showPie && colored.length > 8
                    ? { minWidth: colored.length * 64 }
                    : undefined
                }
              >
                <ResponsiveContainer width="100%" height="100%">
                  {showPie ? (
                    <PieChart
                      accessibilityLayer
                      margin={{ top: 12, right: 12, bottom: 24, left: 12 }}
                    >
                      <Pie
                        data={slices}
                        dataKey="value"
                        nameKey="name"
                        innerRadius="40%"
                        outerRadius="82%"
                        paddingAngle={slices.length > 1 ? 3 : 0}
                        activeIndex={0}
                        activeShape={<Pie3DShape />}
                        inactiveShape={<Pie3DShape />}
                        isAnimationActive={true}
                        animationDuration={700}
                      >
                        {slices.map((row, i) => (
                          <Cell key={`${row.name}-${i}`} fill={row.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) =>
                          `${format(value)} · ${(
                            (value / total) *
                            100
                          ).toLocaleString("pt-BR", {
                            maximumFractionDigits: 1,
                          })}%`
                        }
                        contentStyle={tooltipStyle}
                      />
                    </PieChart>
                  ) : (
                    <BarChart
                      accessibilityLayer
                      data={colored}
                      margin={{ top: 24, right: 24, bottom: 12, left: 0 }}
                      barCategoryGap="30%"
                    >
                      <CartesianGrid
                        vertical={false}
                        stroke="rgba(255, 255, 255, 0.08)"
                        strokeDasharray="3 5"
                      />
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        height={48}
                        minTickGap={12}
                        tick={{ fill: "#94a3b8", fontSize: 10 }}
                        tickFormatter={(name) =>
                          String(name).length > 14
                            ? `${String(name).slice(0, 12)}…`
                            : String(name)
                        }
                      />
                      <YAxis
                        width={62}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: "#94a3b8", fontSize: 10 }}
                        tickFormatter={(value) =>
                          `${new Intl.NumberFormat("pt-BR", {
                            notation: "compact",
                            maximumFractionDigits: 1,
                          }).format(value)}${unit === "percent" ? "%" : ""}`
                        }
                      />
                      <ReferenceLine y={0} stroke="rgba(255, 255, 255, 0.15)" />
                      <Tooltip
                        cursor={{ fill: "rgba(255, 255, 255, 0.05)" }}
                        formatter={(value: number) => [format(value), title]}
                        contentStyle={tooltipStyle}
                      />
                      <Bar
                        dataKey="value"
                        name={title}
                        maxBarSize={52}
                        shape={<Bar3DShape />}
                        activeBar={<Bar3DShape />}
                        isAnimationActive={true}
                        animationDuration={700}
                      >
                        {colored.map((row, i) => (
                          <Cell key={`${row.name}-${i}`} fill={row.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>

            {showPie && (
              <ul
                className="mt-3.5 grid gap-x-4 gap-y-2 sm:grid-cols-2"
                aria-label="Participação no total"
              >
                {slices.map((row, i) => (
                  <li
                    key={`${row.name}-${i}`}
                    className="flex min-w-0 items-center gap-2 text-xs text-slate-200"
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full shadow-sm"
                      style={{ backgroundColor: row.color }}
                    />
                    <span className="truncate" title={row.name}>
                      {row.name}
                    </span>
                    <span className="ml-auto shrink-0 font-bold tabular-nums text-emerald-400">
                      {(
                        (row.value / total) *
                        100
                      ).toLocaleString("pt-BR", {
                        minimumFractionDigits: 1,
                        maximumFractionDigits: 1,
                      })}
                      %
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <details className="mt-4 rounded-xl border border-white/10 bg-slate-950/40 text-xs">
              <summary className="cursor-pointer rounded-xl px-3.5 py-2.5 font-semibold text-slate-300 hover:text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
                Ver valores detalhados ({rows.length})
              </summary>
              <dl className="max-h-64 space-y-2 overflow-y-auto border-t border-white/10 p-3.5">
                {colored.map((row, i) => (
                  <div key={`${row.name}-${i}`} className="flex justify-between gap-4">
                    <dt className="break-words text-slate-400">{row.name}</dt>
                    <dd className="shrink-0 font-bold text-white tabular-nums">
                      {format(row.value)}
                    </dd>
                  </div>
                ))}
              </dl>
            </details>
          </>
        )}
      </div>
    </div>
  );
}

const tooltipStyle = {
  backgroundColor: "rgba(6, 12, 19, 0.95)",
  color: "#ffffff",
  border: "1px solid rgba(16, 185, 129, 0.3)",
  borderRadius: 14,
  boxShadow: "0 12px 35px rgba(0, 0, 0, 0.8)",
  fontSize: 12,
  backdropFilter: "blur(14px)",
};

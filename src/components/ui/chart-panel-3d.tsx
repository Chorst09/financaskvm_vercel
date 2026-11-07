"use client";

import { useId, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3, Box, PieChart as PieIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { Bar3DShape, Pie3DShape } from "./chart-shapes-3d";
import { cn } from "@/lib/utils";

export const CHART_3D_COLORS = ["#0ea5e9", "#14b8a6", "#6366f1", "#8b5cf6", "#f59e0b", "#ec4899", "#06b6d4", "#64748b"];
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

export function ChartPanel3D({ title, description, data, defaultView = "bar", allowPie = true, unit = "currency", className }: Props) {
  const id = useId();
  const [view, setView] = useState(defaultView);
  const rows = data.filter(row => Number.isFinite(row.value));
  const hasValues = rows.some(row => row.value !== 0);
  const canShowPie = allowPie && rows.every(row => row.value >= 0);
  const showPie = view === "pie" && canShowPie;
  const format = (value: number) => unit === "currency"
    ? value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
    : `${value.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}${unit === "percent" ? "%" : ""}`;
  const colored = rows.map((row, i) => ({ ...row, color: row.color || CHART_3D_COLORS[i % CHART_3D_COLORS.length] }));
  const positive = colored.filter(row => row.value > 0).sort((a, b) => b.value - a.value);
  const slices = positive.slice(0, 6);
  if (positive.length > 6) slices.push({ name: "Demais itens", value: positive.slice(6).reduce((sum, row) => sum + row.value, 0), color: "#64748b" });
  const total = positive.reduce((sum, row) => sum + row.value, 0);
  return (
    <Card className={cn("min-w-0 overflow-hidden rounded-2xl border-border/60 shadow-sm", className)}>
      <CardHeader className="gap-3 pb-3">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-sky-600 dark:text-sky-400"><Box className="h-3.5 w-3.5" /> Análise visual</span>
          <span className="rounded-md border border-sky-500/20 bg-sky-500/5 px-2 py-0.5 text-[10px] font-semibold text-sky-600 dark:text-sky-400">3D</span>
        </div>
        <CardTitle id={`${id}-title`} className="text-lg">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        {canShowPie && hasValues && <div role="group" aria-label={`Modelo do gráfico: ${title}`} className="flex w-fit gap-1 rounded-lg bg-muted/60 p-1">
          {([{ value: "bar", label: "Colunas 3D", icon: BarChart3 }, { value: "pie", label: "Pizza 3D", icon: PieIcon }] as const).map(option => (
            <button key={option.value} type="button" aria-pressed={view === option.value} onClick={() => setView(option.value)}
              className={cn("flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", view === option.value ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>
              <option.icon className="h-3.5 w-3.5" />{option.label}
            </button>
          ))}
        </div>}
      </CardHeader>
      <CardContent>
        {!hasValues ? <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/10 p-6 text-center text-sm text-muted-foreground"><BarChart3 className="h-8 w-8 opacity-40" /><p>Sem valores para exibir neste período.</p></div> : <>
          <div className="chart-stage-3d h-[280px] w-full min-w-0 overflow-x-auto overflow-y-hidden rounded-xl sm:h-[300px]" role="group" aria-labelledby={`${id}-title`} tabIndex={!showPie && colored.length > 8 ? 0 : undefined}>
            <div className="h-full w-full" style={!showPie && colored.length > 8 ? { minWidth: colored.length * 64 } : undefined}>
            <ResponsiveContainer width="100%" height="100%">
              {showPie ? <PieChart accessibilityLayer margin={{ top: 12, right: 12, bottom: 24, left: 12 }}>
                <Pie data={slices} dataKey="value" nameKey="name" innerRadius="40%" outerRadius="82%" paddingAngle={slices.length > 1 ? 3 : 0} activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false}>
                  {slices.map((row, i) => <Cell key={`${row.name}-${i}`} fill={row.color} />)}
                </Pie>
                <Tooltip formatter={(value: number) => `${format(value)} · ${(value / total * 100).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`} contentStyle={tooltipStyle} />
              </PieChart> : <BarChart accessibilityLayer data={colored} margin={{ top: 24, right: 24, bottom: 12, left: 0 }} barCategoryGap="30%">
                <CartesianGrid vertical={false} stroke="hsl(var(--border))" strokeDasharray="3 5" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} height={48} minTickGap={12} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} tickFormatter={name => String(name).length > 14 ? `${String(name).slice(0, 12)}…` : String(name)} />
                <YAxis width={62} axisLine={false} tickLine={false} tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 10 }} tickFormatter={value => `${new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 }).format(value)}${unit === "percent" ? "%" : ""}`} />
                <ReferenceLine y={0} stroke="hsl(var(--border))" />
                <Tooltip cursor={{ fill: "hsl(var(--muted))", opacity: 0.5 }} formatter={(value: number) => [format(value), title]} contentStyle={tooltipStyle} />
                <Bar dataKey="value" name={title} maxBarSize={52} shape={<Bar3DShape />} activeBar={<Bar3DShape />} isAnimationActive={false}>
                  {colored.map((row, i) => <Cell key={`${row.name}-${i}`} fill={row.color} />)}
                </Bar>
              </BarChart>}
            </ResponsiveContainer>
            </div>
          </div>
          {showPie && <ul className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2" aria-label="Participação no total">
            {slices.map((row, i) => <li key={`${row.name}-${i}`} className="flex min-w-0 items-center gap-2 text-xs"><span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ backgroundColor: row.color }} /><span className="truncate" title={row.name}>{row.name}</span><span className="ml-auto shrink-0 font-medium tabular-nums">{(row.value / total * 100).toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%</span></li>)}
          </ul>}
          <details className="mt-4 rounded-lg border border-border/60 text-xs">
            <summary className="cursor-pointer rounded-lg px-3 py-2.5 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Ver valores detalhados ({rows.length})</summary>
            <dl className="max-h-64 space-y-2 overflow-y-auto border-t p-3">
              {colored.map((row, i) => <div key={`${row.name}-${i}`} className="flex justify-between gap-4"><dt className="break-words text-muted-foreground">{row.name}</dt><dd className="shrink-0 font-medium tabular-nums">{format(row.value)}</dd></div>)}
            </dl>
          </details>
        </>}
      </CardContent>
    </Card>
  );
}

const tooltipStyle = { backgroundColor: "hsl(var(--popover))", color: "hsl(var(--popover-foreground))", border: "1px solid hsl(var(--border))", borderRadius: 12, boxShadow: "0 12px 30px rgb(15 23 42 / 0.15)", fontSize: 12 };

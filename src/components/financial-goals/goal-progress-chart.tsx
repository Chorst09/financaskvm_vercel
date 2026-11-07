
"use client"

import { Pie3DShape } from "@/components/ui/chart-shapes-3d";

import * as React from "react"
import { PieChart, Pie, Cell } from "recharts"

import {
  ChartContainer,
} from "@/components/ui/chart"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { cn } from "@/lib/utils"

interface GoalProgressChartProps {
    progress: number;
}

export function GoalProgressChart({ progress }: GoalProgressChartProps) {
  const chartData = [
    { name: 'achieved', value: Math.max(0, Math.min(100, Number.isFinite(progress) ? progress : 0)), fill: '#10b981' }, // Verde vibrante
    { name: 'pending', value: 100 - Math.max(0, Math.min(100, Number.isFinite(progress) ? progress : 0)), fill: '#374151' } // Cinza escuro
  ];

  const chartConfig = {
    achieved: { label: "Alcançado", color: "#10b981" },
    pending: { label: "Pendente", color: "#374151" },
  }

  return (
    <div className="border-l-4 border-l-indigo-500 bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 shadow-lg hover:shadow-xl transition-all duration-300 rounded-lg p-4 sm:p-6 w-full max-w-sm">
      <div className="relative mx-auto aspect-square w-full h-64">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square w-full h-64"
        >
          <PieChart>
            <Pie activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false}
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius="60%"
              outerRadius="80%"
              startAngle={90}
              endAngle={450}
              cornerRadius={8}
            >
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <p className="text-4xl font-bold font-headline text-indigo-800 dark:text-indigo-200">
              {progress.toFixed(0)}%
            </p>
            <p className="text-sm text-indigo-600 dark:text-indigo-400">Alcançado</p>
          </div>
        </div>
      </div>
    </div>
  )
}

"use client";

import { Bar3DShape } from "@/components/ui/chart-shapes-3d";

import * as React from 'react';
import { format, parseISO } from 'date-fns';
import { calculateMonthlyFuelData } from '@/lib/fuel-calculations';
import { ptBR } from 'date-fns/locale';
import { Fuel, DollarSign, Gauge, Droplets, Car } from 'lucide-react';

import type { Vehicle, VehicleExpense, FuelType } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line } from 'recharts';


interface VehicleFuelChartsProps {
  expenses: VehicleExpense[];
  allVehicles: Vehicle[]; // Although not directly used in calculations here, keep for consistency with prompt
}

export function VehicleFuelCharts({ expenses }: VehicleFuelChartsProps) {
  const monthlyFuelData = React.useMemo(() => calculateMonthlyFuelData(expenses).map(data => ({
    ...data,
    monthYear: format(parseISO(`${data.month}-01`), 'MMM yyyy', { locale: ptBR }),
  })), [expenses]);

  const hasEnoughDataForCharts = monthlyFuelData.length > 0;

  const chartConfigCost = React.useMemo(() => ({
    totalCost: {
      label: 'Custo Total (R$)',
      color: 'hsl(var(--destructive))',
    },
  }), []);

   const chartConfigKmPerLiter = React.useMemo(() => ({
    avgKmPerLiter: {
      label: 'Km/Litro',
      color: 'hsl(var(--primary))',
    },
  }), []);

   const chartConfigCostPerKm = React.useMemo(() => ({
    avgCostPerKm: {
      label: 'R$/Km',
      color: 'hsl(var(--destructive))',
    },
  }), []);

    const chartConfigCostPerLiter = React.useMemo(() => ({
    avgCostPerLiter: {
      label: 'R$/Litro',
      color: 'hsl(var(--destructive))',
    },
  }), []);


  if (!hasEnoughDataForCharts) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-lg flex items-center gap-2 text-slate-900 dark:text-white"><Fuel /> Gráficos de Combustível</CardTitle>
        </CardHeader>
        <CardContent>
           <p className="text-center text-slate-600 dark:text-muted-foreground py-8">
             Registre um abastecimento com data válida para visualizar os gastos. O consumo exige dois registros com quilometragem crescente.
           </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 mt-6">
      {/* Total Fuel Cost Chart */}
      <Card className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-slate-800 dark:to-slate-900 text-slate-900 dark:text-white border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-lg flex items-center gap-2 text-slate-900 dark:text-white">
            <div className="p-2 bg-red-500/20 rounded-lg">
              <DollarSign className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
            Custo Total por Mês
          </CardTitle>
          <CardDescription className="text-slate-700 dark:text-slate-300">Visualização do custo total de combustível mensal.</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
          <ChartContainer config={chartConfigCost} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyFuelData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                <XAxis dataKey="monthYear" tickLine={false} tickMargin={10} axisLine={false} stroke="rgba(0,0,0,0.5)" />
                <YAxis
                    tickFormatter={(value) => `R$ ${(Number(value) || 0).toFixed(0)}`}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    stroke="rgba(0,0,0,0.5)"
                 />
                <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent
                      formatter={(value, name) => {
                        const numValue = Number(value);
                        const formattedValue = isNaN(numValue) ? '0.00' : numValue.toFixed(2);
                        return (
                          <div className="flex flex-col">
                            <span className="capitalize text-sm font-medium">{name === 'totalCost' ? 'Custo Total' : name}</span>
                            <span className="text-sm text-muted-foreground">R$ {formattedValue}</span>
                          </div>
                        );
                      }}
                    />}
                 />
                 <ChartLegend content={<ChartLegendContent />} />
                <Bar shape={<Bar3DShape />} isAnimationActive={false} activeBar={<Bar3DShape />} dataKey="totalCost" fill="var(--color-totalCost)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Average Km/Liter Chart */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 text-slate-900 dark:text-white border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-lg flex items-center gap-2 text-slate-900 dark:text-white">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Gauge className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            Km/Litro Médio por Mês
          </CardTitle>
          <CardDescription className="text-slate-700 dark:text-slate-300">Consumo calculado pelos km rodados até o próximo abastecimento ÷ litros abastecidos no registro. Cada trecho entra no mês do abastecimento que o iniciou.</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
          <ChartContainer config={chartConfigKmPerLiter} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyFuelData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                <XAxis dataKey="monthYear" tickLine={false} tickMargin={10} axisLine={false} stroke="rgba(0,0,0,0.5)" />
                 <YAxis
                    tickFormatter={(value) => (Number(value) || 0).toFixed(1)}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    stroke="rgba(0,0,0,0.5)"
                 />
                <ChartTooltip
                    cursor={true}
                    content={<ChartTooltipContent
                      formatter={(value, name) => {
                        const numValue = Number(value);
                        const formattedValue = isNaN(numValue) ? '0.00' : numValue.toFixed(2);
                        return (
                          <div className="flex flex-col">
                            <span className="capitalize text-sm font-medium">{name === 'avgKmPerLiter' ? 'Km/Litro' : name}</span>
                            <span className="text-sm text-muted-foreground">{formattedValue} Km/L</span>
                          </div>
                        );
                      }}
                    />}
                />
                 <ChartLegend content={<ChartLegendContent />} />
                <Line type="monotone" dataKey="avgKmPerLiter" stroke="var(--color-avgKmPerLiter)" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

       {/* Average Cost/Km Chart */}
       <Card className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-slate-800 dark:to-slate-900 text-slate-900 dark:text-white border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-lg flex items-center gap-2 text-slate-900 dark:text-white">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <Car className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            Custo Médio por Km por Mês
          </CardTitle>
          <CardDescription className="text-slate-700 dark:text-slate-300">Custo dos abastecimentos que encerram trechos válidos ÷ km desses trechos. Sem dados suficientes, o gráfico fica sem ponto.</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
          <ChartContainer config={chartConfigCostPerKm} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyFuelData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                <XAxis dataKey="monthYear" tickLine={false} tickMargin={10} axisLine={false} stroke="rgba(0,0,0,0.5)" />
                 <YAxis
                    tickFormatter={(value) => `R$ ${(Number(value) || 0).toFixed(2)}`}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    stroke="rgba(0,0,0,0.5)"
                 />
                <ChartTooltip
                    cursor={true}
                     content={<ChartTooltipContent
                      formatter={(value, name) => {
                        const numValue = Number(value);
                        const formattedValue = isNaN(numValue) ? '0.00' : numValue.toFixed(2);
                        return (
                          <div className="flex flex-col">
                            <span className="capitalize text-sm font-medium">{name === 'avgCostPerKm' ? 'Custo/Km' : name}</span>
                            <span className="text-sm text-muted-foreground">R$ {formattedValue}</span>
                          </div>
                        );
                      }}
                    />}
                />
                 <ChartLegend content={<ChartLegendContent />} />
                <Line type="monotone" dataKey="avgCostPerKm" stroke="var(--color-avgCostPerKm)" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

       {/* Average Cost/Liter Chart */}
       <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-slate-800 dark:to-slate-900 text-slate-900 dark:text-white border-0 shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline text-lg flex items-center gap-2 text-slate-900 dark:text-white">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <Droplets className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            Custo Médio por Litro por Mês
          </CardTitle>
          <CardDescription className="text-slate-700 dark:text-slate-300">Visualização do custo médio por litro de combustível mensal.</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
          <ChartContainer config={chartConfigCostPerLiter} className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyFuelData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(0,0,0,0.1)" />
                <XAxis dataKey="monthYear" tickLine={false} tickMargin={10} axisLine={false} stroke="rgba(0,0,0,0.5)" />
                 <YAxis
                    tickFormatter={(value) => `R$ ${(Number(value) || 0).toFixed(2)}`}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    stroke="rgba(0,0,0,0.5)"
                 />
                <ChartTooltip
                    cursor={true}
                     content={<ChartTooltipContent
                       formatter={(value, name) => {
                        const numValue = Number(value);
                        const formattedValue = isNaN(numValue) ? '0.00' : numValue.toFixed(2);
                        return (
                          <div className="flex flex-col">
                            <span className="capitalize text-sm font-medium">{name === 'avgCostPerLiter' ? 'Custo/Litro' : name}</span>
                            <span className="text-sm text-muted-foreground">R$ {formattedValue}</span>
                          </div>
                        );
                      }}
                     />}
                />
                 <ChartLegend content={<ChartLegendContent />} />
                <Line type="monotone" dataKey="avgCostPerLiter" stroke="var(--color-avgCostPerLiter)" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { Pie3DShape } from "@/components/ui/chart-shapes-3d";

import * as React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface SpendingData {
  category: string;
  amount: number;
  percentage: number;
  color: string;
}

interface MonthlySpendingBreakdownProps {
  transactions: Array<{
    id: string;
    amount: number;
    category: string;
    type: 'income' | 'expense';
    date: string;
  }>;
}

const CATEGORY_COLORS = [
  '#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EF4444',
  '#EC4899', '#84CC16', '#6366F1', '#F97316', '#14B8A6'
];

export function MonthlySpendingBreakdown({ transactions }: MonthlySpendingBreakdownProps) {
  const spendingData = React.useMemo(() => {
    const expenseTransactions = transactions.filter(t => 
      t.type === 'expense' && t.category !== 'Investimentos (saída)'
    );
    
    const totalExpenses = expenseTransactions.reduce((acc, t) => acc + Math.abs(t.amount), 0);
    
    if (totalExpenses === 0) return [];
    
    const categoryTotals = expenseTransactions.reduce((acc, t) => {
      const category = t.category || 'Outros';
      acc[category] = (acc[category] || 0) + Math.abs(t.amount);
      return acc;
    }, {} as Record<string, number>);
    
    return Object.entries(categoryTotals)
      .map(([category, amount], index) => ({
        category,
        amount,
        percentage: (amount / totalExpenses) * 100,
        color: CATEGORY_COLORS[index % CATEGORY_COLORS.length]
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 8); // Top 8 categories
  }, [transactions]);

  const formatCurrency = (value: number) => {
    return Math.abs(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-slate-700 border border-blue-200 dark:border-slate-600 rounded-lg p-3 shadow-lg">
          <p className="font-medium text-slate-900 dark:text-white">{data.category}</p>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            {formatCurrency(data.amount)} ({data.percentage.toFixed(1)}%)
          </p>
        </div>
      );
    }
    return null;
  };

  if (spendingData.length === 0) {
    return (
      <Card className="bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-900 border-blue-200 dark:border-slate-700">
        <CardHeader>
          <CardTitle className="font-headline text-slate-900 dark:text-white">Gastos por Categoria</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-slate-600 dark:text-slate-400">
            Nenhum gasto registrado neste período
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-900 text-slate-900 dark:text-white border-blue-200 dark:border-slate-700">
      <CardHeader>
        <CardTitle className="font-headline text-slate-900 dark:text-white">Gastos por Categoria</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie activeIndex={0} activeShape={<Pie3DShape />} inactiveShape={<Pie3DShape />} isAnimationActive={false}
                  data={spendingData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="amount"
                >
                  {spendingData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="space-y-3">
            {spendingData.map((item, index) => (
              <div key={item.category} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm font-medium truncate text-slate-900 dark:text-white">{item.category}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                    {item.percentage.toFixed(1)}%
                  </Badge>
                  <span className="text-sm font-medium text-slate-900 dark:text-white">
                    {formatCurrency(item.amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
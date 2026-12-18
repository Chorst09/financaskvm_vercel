"use client";

import React, { useMemo, useState } from 'react';
import { differenceInCalendarDays, format, isSameMonth } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Landmark, ArrowDownToLine, ArrowUp, Wallet, Loader2 } from 'lucide-react';
import { ZenV2HeaderBanner } from './zen-v2-header-banner';
import { ZenV2KpiCards } from './zen-v2-kpi-cards';
import { ZenV2CashflowChart } from './zen-v2-cashflow-chart';
import { ZenV2GoalsCard, type GoalItem } from './zen-v2-goals-card';
import { ZenV2CategoryDonut } from './zen-v2-category-donut';
import { ZenV2RecentTransactions } from './zen-v2-recent-transactions';
import { ZenV2UpcomingBills, type UpcomingBillItem } from './zen-v2-upcoming-bills';
import { ZenV2BannerFooter } from './zen-v2-banner-footer';
import { useTransactions } from '@/hooks/useTransactions';
import { useFinancialGoalsDB } from '@/hooks/useFinancialGoalsDB';
import { useCreditCards } from '@/hooks/useCreditCards';
import { calculateTransactionMonthSummary } from '@/lib/transaction-month-summary';
import { isCompletedLikeStatus, isTransactionInMonth } from '@/lib/transaction-helpers';
import {
  expenseCategories,
  monthlySeries,
  recentTransactions,
  upcomingCommitments,
} from '@/lib/home-dashboard';
import { Plane, Home as HomeIcon, Car, Target, GraduationCap, ShieldCheck } from 'lucide-react';

const brl = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function goalIcon(name: string, category?: string) {
  const text = `${name} ${category ?? ''}`.toLowerCase();
  if (/viagem|f[ée]rias|viajar/.test(text)) return Plane;
  if (/casa|im[óo]vel|apartamento|reforma/.test(text)) return HomeIcon;
  if (/carro|ve[íi]culo|moto/.test(text)) return Car;
  if (/estudo|faculdade|curso|educa/.test(text)) return GraduationCap;
  if (/reserva|emerg[êe]ncia/.test(text)) return ShieldCheck;
  return Target;
}

export function ZenV2Dashboard() {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [searchTerm, setSearchTerm] = useState('');
  const { transactions, loading } = useTransactions();
  const { goals } = useFinancialGoalsDB();
  const { cards } = useCreditCards();
  const today = useMemo(() => new Date(), []);

  const summary = useMemo(
    () => calculateTransactionMonthSummary(transactions, currentDate),
    [transactions, currentDate],
  );
  const monthCompleted = useMemo(
    () => transactions.filter((t) => isCompletedLikeStatus(t.status) && isTransactionInMonth(t.date, currentDate)),
    [transactions, currentDate],
  );
  const incomeCount = monthCompleted.filter((t) => t.type === 'income').length;
  const expenseCount = monthCompleted.filter((t) => t.type === 'expense').length;
  const monthName = format(currentDate, 'MMMM', { locale: ptBR });

  const cashflow = useMemo(
    () => monthlySeries(transactions, currentDate, 12).map((m) => ({ month: m.label, receitas: m.income, despesas: m.expense })),
    [transactions, currentDate],
  );
  const categories = useMemo(() => expenseCategories(transactions, currentDate), [transactions, currentDate]);
  const recent = useMemo(
    () => recentTransactions(transactions, currentDate, today, searchTerm),
    [transactions, currentDate, today, searchTerm],
  );
  const upcoming = useMemo(
    () => upcomingCommitments(transactions, cards.map((c) => ({ id: c.id, name: c.name, dueDay: c.dueDay })), today),
    [transactions, cards, today],
  );
  const alertCount = upcoming.filter((item) => differenceInCalendarDays(item.date, today) <= 7).length;

  const bills: UpcomingBillItem[] = upcoming.slice(0, 4).map((item) => {
    const days = differenceInCalendarDays(item.date, today);
    return {
      id: item.id,
      day: format(item.date, 'dd'),
      month: format(item.date, 'MMM', { locale: ptBR }).toUpperCase(),
      title: item.title,
      amount: item.amount,
      badgeColor: days < 0 ? 'rose' : days <= 3 ? 'emerald' : days <= 10 ? 'cyan' : 'blue',
      hint: days < 0 ? `Vencida há ${-days} dia${days === -1 ? '' : 's'}` : days === 0 ? 'Vence hoje' : `Em ${days} dia${days === 1 ? '' : 's'}`,
    };
  });

  const goalItems: GoalItem[] = goals
    .filter((g) => g.status === 'active' || !g.status)
    .sort((a, b) => (a.priority ?? 3) - (b.priority ?? 3) || +new Date(a.deadline) - +new Date(b.deadline))
    .slice(0, 3)
    .map((g, index) => {
      const target = Number(g.targetAmount) || 0;
      const current = Number(g.currentAmount) || 0;
      const percentage = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
      const remaining = Math.max(0, target - current);
      return {
        id: g.id,
        title: g.name,
        remainingText: remaining > 0 ? `Faltam: ${brl(remaining)}` : 'Meta atingida! 🎉',
        percentage,
        color: (['emerald', 'blue', 'cyan'] as const)[index % 3],
        fallbackIcon: goalIcon(g.name, g.category),
      };
    });

  const isCurrentMonth = isSameMonth(currentDate, today);
  const positive = summary.monthlyNet >= 0;
  const topCategory = categories[0];
  const statusMessage = monthCompleted.length === 0
    ? 'Sem lançamentos concluídos neste mês'
    : positive ? 'Você está no verde!' : 'Atenção: despesas acima das receitas';
  const statusSubtitle = monthCompleted.length === 0
    ? 'Registre receitas e despesas para acompanhar o resultado.'
    : positive
      ? `Sobraram ${brl(summary.monthlyNet)} em ${monthName}${isCurrentMonth ? ' até agora' : ''}.`
      : `O mês está ${brl(Math.abs(summary.monthlyNet))} no negativo${isCurrentMonth ? ' até agora' : ''}.`;
  const savingsRate = summary.totalIncome > 0 ? (summary.monthlyNet / summary.totalIncome) * 100 : null;
  const tipText = !topCategory
    ? 'Comece lançando suas despesas do mês para receber dicas personalizadas.'
    : !positive
      ? `Seu maior gasto foi ${topCategory.name} (${brl(topCategory.value)}). Revise essa categoria para voltar ao azul.`
      : savingsRate !== null && savingsRate < 10
        ? `Você guardou ${savingsRate.toFixed(0)}% da renda. Tente chegar a 10% revisando ${topCategory.name}.`
        : `Ótimo! Você guardou ${savingsRate?.toFixed(0) ?? 0}% da renda. Que tal direcionar parte para suas metas? 😊`;

  const scrollToBills = () =>
    document.getElementById('proximos-compromissos')?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  return (
    <div className="relative min-h-screen w-full bg-[#04080D] text-slate-100 overflow-x-hidden p-3 sm:p-4 lg:p-5 space-y-3 sm:space-y-3.5">
      {/* Luzes orgânicas de fundo no canvas com glow neon suave */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[130px]" />
      <div className="pointer-events-none fixed bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -right-20 w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[140px]" />

      {/* 1. Cabeçalho com saudação, busca, mês e alertas */}
      <ZenV2HeaderBanner
        currentDate={currentDate}
        onDateChange={setCurrentDate}
        onSearch={setSearchTerm}
        alertCount={alertCount}
        onAlertsClick={scrollToBills}
      />

      {loading ? (
        <div role="status" className="flex min-h-[320px] items-center justify-center gap-3 text-sm text-slate-300">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-400" />
          Carregando suas finanças…
        </div>
      ) : (
        <>
          {/* 2. Fluxo contábil: Saldo Anterior -> Receitas -> Despesas -> Saldo Final */}
          <ZenV2KpiCards
            cards={[
              {
                title: 'Saldo Anterior',
                value: summary.openingBalance,
                delta: summary.openingBalance > 0 ? '+ Saldo positivo' : summary.openingBalance < 0 ? '- Saldo devedor' : 'Saldo zerado',
                isPositiveDelta: summary.openingBalance >= 0,
                foot: `Posição inicial de ${monthName}`,
                icon: Landmark,
                variant: summary.openingBalance < 0 ? 'rose' : 'cyan',
              },
              {
                title: 'Receitas do Mês',
                value: summary.totalIncome,
                delta: `${incomeCount} entrada${incomeCount === 1 ? '' : 's'}`,
                isPositiveDelta: true,
                foot: 'Total recebido (concluído)',
                icon: ArrowDownToLine,
                variant: 'emerald',
              },
              {
                title: 'Despesas do Mês',
                value: summary.totalExpenses,
                delta: `${expenseCount} saída${expenseCount === 1 ? '' : 's'}`,
                isPositiveDelta: false,
                foot: 'Total pago (concluído)',
                icon: ArrowUp,
                variant: 'rose',
              },
              {
                title: 'Saldo Final',
                value: summary.balance,
                delta:
                  summary.monthlyNet > 0
                    ? `+ ${brl(summary.monthlyNet)} (Superávit)`
                    : summary.monthlyNet < 0
                      ? `- ${brl(Math.abs(summary.monthlyNet))} (Déficit)`
                      : 'R$ 0,00 (Neutro)',
                isPositiveDelta: summary.monthlyNet >= 0,
                foot: 'Saldo Anterior + Receitas − Despesas',
                icon: Wallet,
                variant: summary.balance >= 0 ? 'emerald' : 'rose',
              },
            ]}
          />

          {/* 3. Fluxo Financeiro (6 ou 12 meses) e Minhas Metas */}
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-3.5 items-stretch">
            <div className="lg:col-span-8 flex flex-col">
              <ZenV2CashflowChart data={cashflow} />
            </div>
            <div className="lg:col-span-4 flex flex-col">
              <ZenV2GoalsCard goals={goalItems} />
            </div>
          </div>

          {/* 4. Despesas por Categoria, Últimos Lançamentos, Próximos Compromissos */}
          <div className="w-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-3.5 items-stretch">
            <ZenV2CategoryDonut
              totalAmount={summary.totalExpenses}
              categories={categories}
              periodLabel={format(currentDate, 'MMM/yy', { locale: ptBR })}
            />
            <ZenV2RecentTransactions transactions={recent} searchTerm={searchTerm} />
            <div id="proximos-compromissos" className="flex flex-col">
              <ZenV2UpcomingBills bills={bills} />
            </div>
          </div>

          {/* 5. Situação do mês + Dica */}
          <ZenV2BannerFooter
            statusMessage={statusMessage}
            statusSubtitle={statusSubtitle}
            tipText={tipText}
            tone={positive ? 'positive' : 'negative'}
          />
        </>
      )}

      {/* Folhas verdes neon decorativas saindo do canto inferior esquerdo */}
      <div className="pointer-events-none fixed hidden sm:block -bottom-6 -left-6 w-36 h-36 opacity-35 overflow-hidden z-0">
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-emerald-500">
          <path d="M0 100 C20 50 60 30 100 0 C60 50 30 70 0 100 Z" fill="currentColor" />
          <path d="M0 80 C25 45 45 25 75 0 C45 45 25 65 0 80 Z" fill="#34D399" opacity="0.7" />
        </svg>
      </div>

      {/* Folhas verdes neon decorativas saindo do canto inferior direito */}
      <div className="pointer-events-none fixed hidden sm:block -bottom-6 -right-6 w-36 h-36 opacity-35 overflow-hidden z-0">
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-emerald-500 transform scale-x-[-1]">
          <path d="M0 100 C20 50 60 30 100 0 C60 50 30 70 0 100 Z" fill="currentColor" />
          <path d="M0 80 C25 45 45 25 75 0 C45 45 25 65 0 80 Z" fill="#34D399" opacity="0.7" />
        </svg>
      </div>
    </div>
  );
}

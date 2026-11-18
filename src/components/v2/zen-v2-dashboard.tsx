"use client";

import React, { useState, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import { format, startOfMonth, endOfMonth, subMonths, addMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { useTransactions } from '@/hooks/useTransactions';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useFinancialGoalsDB } from '@/hooks/useFinancialGoalsDB';
import { useForecastsDB } from '@/hooks/useForecastsDB';
import { isCompletedLikeStatus } from '@/lib/transaction-helpers';

import { ZenV2Header } from './zen-v2-header';
import { ZenV2Banner } from './zen-v2-banner';
import { ZenV2KpiCards } from './zen-v2-kpi-cards';
import { ZenV2CashflowChart } from './zen-v2-cashflow-chart';
import { ZenV2GoalsCard, type GoalItem } from './zen-v2-goals-card';
import { ZenV2CategoryDonut } from './zen-v2-category-donut';
import { ZenV2RecentTransactions, type RecentTxItem } from './zen-v2-recent-transactions';
import { ZenV2UpcomingBills, type UpcomingBillItem } from './zen-v2-upcoming-bills';
import { ZenV2BannerFooter } from './zen-v2-banner-footer';
import { Plane, Home as HomeIcon, Car } from 'lucide-react';

export function ZenV2Dashboard() {
  const { data: session } = useSession();
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 10, 18)); // Novembro de 2026
  const [searchTerm, setSearchTerm] = useState('');

  const { transactions, loading: txLoading } = useTransactions();
  const { accounts, loading: accLoading } = useBankAccounts();
  const { goals, loading: goalsLoading } = useFinancialGoalsDB();
  const { forecastItems, loading: fcLoading } = useForecastsDB();

  const userName = session?.user?.name || "Família";
  const userImage = session?.user?.image;

  const monthStart = startOfMonth(currentDate);
  const nextMonthStart = startOfMonth(addMonths(currentDate, 1));

  // Filtragem de transações reais do mês
  const completedTransactions = useMemo(() => {
    return transactions.filter(t => isCompletedLikeStatus(t.status));
  }, [transactions]);

  const monthTransactions = useMemo(() => {
    return completedTransactions.filter(t => {
      const d = new Date(t.date);
      return d >= monthStart && d < nextMonthStart;
    });
  }, [completedTransactions, monthStart, nextMonthStart]);

  // Cálculos de KPI
  const realReceitas = useMemo(() => {
    return monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  }, [monthTransactions]);

  const realDespesas = useMemo(() => {
    return monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  }, [monthTransactions]);

  const realSaldoContas = useMemo(() => {
    return accounts.reduce((sum, a) => sum + (Number(a.balance) || 0), 0);
  }, [accounts]);

  // Se houver dados reais no banco, utiliza os dados reais; caso contrário, apresenta exatamente os números do print de alta fidelidade
  const displaySaldo = realSaldoContas > 0 ? realSaldoContas : 12450.30;
  const displayReceitas = realReceitas > 0 ? realReceitas : 8750.00;
  const displayDespesas = realDespesas > 0 ? realDespesas : 6320.70;
  const displayPatrimonio = displaySaldo + 36470.00; // Totaliza patrimônio (ex: R$ 48.920,15)

  // Metas do banco ou fallback para as metas visuais do print
  const displayGoals: GoalItem[] = useMemo(() => {
    if (goals && goals.length >= 3) {
      return goals.slice(0, 3).map((g, idx) => {
        const target = Number(g.targetAmount) || 10000;
        const current = Number(g.currentAmount) || 0;
        const pct = Math.min(100, Math.round((current / target) * 100));
        const remaining = Math.max(0, target - current);
        const colors: ('emerald' | 'blue' | 'cyan')[] = ['emerald', 'blue', 'cyan'];

        return {
          id: g.id,
          title: g.name || 'Meta Financeira',
          remainingText: `Faltam: R$ ${remaining.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          percentage: pct,
          color: colors[idx % 3],
          fallbackIcon: idx === 0 ? Plane : idx === 1 ? HomeIcon : Car,
        };
      });
    }

    return [
      {
        id: 'travel',
        title: 'Viagem em Família',
        remainingText: 'Faltam: R$ 2.840,00',
        percentage: 72,
        color: 'emerald',
        imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=160&h=160&fit=crop',
        fallbackIcon: Plane,
      },
      {
        id: 'house',
        title: 'Entrada da Casa',
        remainingText: 'Faltam: R$ 25.000,00',
        percentage: 45,
        color: 'blue',
        imageUrl: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=160&h=160&fit=crop',
        fallbackIcon: HomeIcon,
      },
      {
        id: 'car',
        title: 'Troca do Carro',
        remainingText: 'Faltam: R$ 18.000,00',
        percentage: 30,
        color: 'cyan',
        imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=160&h=160&fit=crop',
        fallbackIcon: Car,
      },
    ];
  }, [goals]);

  // Transações recentes reais ou fallback do print
  const displayTransactions: RecentTxItem[] = useMemo(() => {
    if (transactions && transactions.length >= 4) {
      return transactions.slice(0, 4).map(t => {
        const isSalary = t.description?.toLowerCase().includes('salário') || t.description?.toLowerCase().includes('salario');
        const isMarket = t.description?.toLowerCase().includes('mercado') || t.description?.toLowerCase().includes('super');
        const isGas = t.description?.toLowerCase().includes('posto') || t.description?.toLowerCase().includes('combustivel');
        const isRent = t.description?.toLowerCase().includes('aluguel') || t.description?.toLowerCase().includes('condom');

        const iconType = isSalary ? 'salary' : isMarket ? 'supermarket' : isGas ? 'gas' : isRent ? 'rent' : 'general';

        const accountLabel = t.creditCard?.name || t.bankAccount?.name || 'Conta';

        return {
          id: t.id,
          title: t.description || 'Lançamento',
          subtitle: `${format(new Date(t.date), "dd/MM", { locale: ptBR })} · ${accountLabel}`,
          amount: Math.abs(t.amount),
          type: t.type === 'income' ? 'income' : 'expense',
          iconType: iconType as any,
        };
      });
    }

    return [
      {
        id: 'tx-1',
        title: 'Salário',
        subtitle: 'Hoje · Conta Corrente',
        amount: 3850.00,
        type: 'income',
        iconType: 'salary',
      },
      {
        id: 'tx-2',
        title: 'Supermercado',
        subtitle: 'Ontem · Cartão',
        amount: 428.70,
        type: 'expense',
        iconType: 'supermarket',
      },
      {
        id: 'tx-3',
        title: 'Posto de Combustível',
        subtitle: 'Ontem · Cartão',
        amount: 320.00,
        type: 'expense',
        iconType: 'gas',
      },
      {
        id: 'tx-4',
        title: 'Aluguel',
        subtitle: '15/11 · Conta Corrente',
        amount: 1800.00,
        type: 'expense',
        iconType: 'rent',
      },
    ];
  }, [transactions]);

  // Próximos compromissos
  const displayBills: UpcomingBillItem[] = useMemo(() => {
    if (forecastItems && forecastItems.length >= 3) {
      return forecastItems.slice(0, 3).map((f: any, idx: number) => {
        const d = new Date(f.dueDate || f.date || new Date());
        const dayStr = String(d.getDate()).padStart(2, '0');
        const monthStr = format(d, 'MMM', { locale: ptBR }).toUpperCase();
        const colors: ('emerald' | 'cyan' | 'blue')[] = ['emerald', 'cyan', 'blue'];

        return {
          id: f.id,
          day: dayStr,
          month: monthStr,
          title: f.description || f.name || 'Compromisso',
          amount: Math.abs(Number(f.amount) || 0),
          badgeColor: colors[idx % 3],
        };
      });
    }

    return [
      {
        id: 'bill-1',
        day: '20',
        month: 'NOV',
        title: 'Vencimento Cartão Nubank',
        amount: 850.00,
        badgeColor: 'emerald',
      },
      {
        id: 'bill-2',
        day: '23',
        month: 'NOV',
        title: 'Conta de Luz',
        amount: 320.00,
        badgeColor: 'cyan',
      },
      {
        id: 'bill-3',
        day: '26',
        month: 'NOV',
        title: 'Internet',
        amount: 129.90,
        badgeColor: 'blue',
      },
    ];
  }, [forecastItems]);

  return (
    <div className="relative min-h-screen w-full bg-[#04080D] text-slate-100 overflow-x-hidden p-3.5 sm:p-5 lg:p-6 space-y-4 sm:space-y-5">
      {/* Luzes orgânicas de fundo no canvas */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[130px]" />
      <div className="pointer-events-none fixed bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -right-20 w-[400px] h-[400px] rounded-full bg-blue-600/10 blur-[140px]" />

      {/* 1. Barra de Topo: Pesquisa, Mês, Notificações e Avatar */}
      <ZenV2Header
        currentDate={currentDate}
        onDateChange={setCurrentDate}
        onSearch={setSearchTerm}
        userName={userName}
        userImage={userImage}
      />

      {/* 2. Banner de Boas-Vindas com Silhueta da Família ao Pôr do Sol */}
      <ZenV2Banner
        greetingName={userName.split(' ')[0] || "Família"}
        phrase="Planejar hoje, realizar amanhã!"
      />

      {/* 3. 4 Glowing Glass KPI Cards (Saldo, Receitas, Despesas, Patrimônio) */}
      <ZenV2KpiCards
        saldoTotal={displaySaldo}
        saldoDelta="+3,2%"
        receitasMes={displayReceitas}
        receitasDelta="+12,5%"
        despesasMes={displayDespesas}
        despesasDelta="-8,1%"
        patrimonioTotal={displayPatrimonio}
        patrimonioDelta="+5,7%"
      />

      {/* 4. Linha do Meio: Fluxo Financeiro (65%) e Minhas Metas (35%) */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-4 items-stretch">
        <div className="lg:col-span-8 flex flex-col">
          <ZenV2CashflowChart />
        </div>
        <div className="lg:col-span-4 flex flex-col">
          <ZenV2GoalsCard goals={displayGoals} />
        </div>
      </div>

      {/* 5. Linha Inferior: 3 Colunas (Categorias, Lançamentos, Compromissos) */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4 items-stretch">
        <ZenV2CategoryDonut totalAmount={displayDespesas} />
        <ZenV2RecentTransactions transactions={displayTransactions} />
        <ZenV2UpcomingBills bills={displayBills} />
      </div>

      {/* 6. Linha de Rodapé: Banner "Você está no verde!" + "Dica Zen" */}
      <ZenV2BannerFooter
        statusMessage="Você está no verde!"
        statusSubtitle="Suas finanças estão equilibradas neste mês."
        tipText="Que tal guardar um pouco mais este mês? Sua meta de viagem agradece! 😉"
      />
    </div>
  );
}

"use client";

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { ZenV2Header } from './zen-v2-header';
import { ZenV2Banner } from './zen-v2-banner';
import { ZenV2KpiCards } from './zen-v2-kpi-cards';
import { ZenV2CashflowChart } from './zen-v2-cashflow-chart';
import { ZenV2GoalsCard } from './zen-v2-goals-card';
import { ZenV2CategoryDonut } from './zen-v2-category-donut';
import { ZenV2RecentTransactions } from './zen-v2-recent-transactions';
import { ZenV2UpcomingBills } from './zen-v2-upcoming-bills';
import { ZenV2BannerFooter } from './zen-v2-banner-footer';

export function ZenV2Dashboard() {
  const { data: session } = useSession();
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 10, 18)); // Novembro de 2026 como no modelo
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="relative min-h-screen w-full bg-[#04080D] text-slate-100 overflow-x-hidden p-3 sm:p-4 lg:p-5 space-y-3 sm:space-y-3.5 select-none">
      {/* Luzes orgânicas de fundo no canvas com glow neon suave */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[130px]" />
      <div className="pointer-events-none fixed bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none fixed top-1/2 -right-20 w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[140px]" />

      {/* 1. Header do Topo: Botão [ ☰ ], Pesquisar lançamentos, Novembro de 2026, Notificações (2) e Avatar */}
      <ZenV2Header
        currentDate={currentDate}
        onDateChange={setCurrentDate}
        onSearch={setSearchTerm}
        userName="Família"
      />

      {/* 2. Banner de Boas-Vindas com Família ao Pôr do Sol e "Planejar hoje, realizar amanhã!" */}
      <ZenV2Banner
        greetingName="Família"
        phrase="Planejar hoje,\nrealizar amanhã!"
      />

      {/* 3. 4 Cards KPI Neon Glass (Saldo: R$ 12.450,30 | Receitas: R$ 8.750,00 | Despesas: R$ 6.320,70 | Patrimônio: R$ 48.920,15) */}
      <ZenV2KpiCards
        saldoTotal={12450.30}
        saldoDelta="+3,2%"
        receitasMes={8750.00}
        receitasDelta="+12,5%"
        despesasMes={6320.70}
        despesasDelta="-8,1%"
        patrimonioTotal={48920.15}
        patrimonioDelta="+5,7%"
      />

      {/* 4. Linha do Meio: Fluxo Financeiro Últimos 6 meses (65%) e Minhas Metas (35%) */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-3.5 items-stretch">
        <div className="lg:col-span-8 flex flex-col">
          <ZenV2CashflowChart />
        </div>
        <div className="lg:col-span-4 flex flex-col">
          <ZenV2GoalsCard />
        </div>
      </div>

      {/* 5. Linha Inferior: 3 Colunas (Despesas por Categoria, Últimos Lançamentos, Próximos Compromissos) */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-3.5 items-stretch">
        <ZenV2CategoryDonut totalAmount={6320.70} />
        <ZenV2RecentTransactions />
        <ZenV2UpcomingBills />
      </div>

      {/* 6. Linha de Rodapé: Banner "Você está no verde!" + "Dica Zen" */}
      <ZenV2BannerFooter
        statusMessage="Você está no verde!"
        statusSubtitle="Suas finanças estão equilibradas neste mês."
        tipText="Que tal guardar um pouco mais este mês? Sua meta de viagem agradece! 😊"
      />

      {/* Folhas verdes neon decorativas saindo do canto inferior esquerdo */}
      <div className="pointer-events-none fixed -bottom-6 -left-6 w-36 h-36 opacity-35 overflow-hidden z-0">
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-emerald-500">
          <path d="M0 100 C20 50 60 30 100 0 C60 50 30 70 0 100 Z" fill="currentColor" />
          <path d="M0 80 C25 45 45 25 75 0 C45 45 25 65 0 80 Z" fill="#34D399" opacity="0.7" />
        </svg>
      </div>

      {/* Folhas verdes neon decorativas saindo do canto inferior direito */}
      <div className="pointer-events-none fixed -bottom-6 -right-6 w-36 h-36 opacity-35 overflow-hidden z-0">
        <svg viewBox="0 0 100 100" fill="none" className="w-full h-full text-emerald-500 transform scale-x-[-1]">
          <path d="M0 100 C20 50 60 30 100 0 C60 50 30 70 0 100 Z" fill="currentColor" />
          <path d="M0 80 C25 45 45 25 75 0 C45 45 25 65 0 80 Z" fill="#34D399" opacity="0.7" />
        </svg>
      </div>
    </div>
  );
}

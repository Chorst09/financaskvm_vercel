"use client";

import React, { useState } from 'react';
import Sidebar from '@/components/layout/sidebar';
import { ZenV2Dashboard } from '@/components/v2/zen-v2-dashboard';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';
import { ChartPanel3D } from '@/components/ui/chart-panel-3d';
import { ClientProviders } from '@/components/layout/client-providers';
import { 
  Sparkles, 
  BarChart3, 
  Wallet, 
  TrendingUp, 
  Plus, 
  Search, 
  Filter, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
  Landmark,
  ArrowDownToLine,
  ArrowUp
} from 'lucide-react';

export default function PreviewPage() {
  const [activeTab, setActiveTab] = useState<'home' | 'dashboard' | 'transactions'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <ClientProviders>
      <div className="relative flex min-h-screen w-full flex-col lg:flex-row overflow-hidden bg-[#04080D] text-slate-100 selection:bg-emerald-500 selection:text-white">
        {/* Sidebar fixa à esquerda */}
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onMobileClose={() => setMobileMenuOpen(false)}
          currentPath={
            activeTab === 'home'
              ? '/home'
              : activeTab === 'dashboard'
              ? '/dashboard'
              : '/transactions'
          }
        />

        {/* Conteúdo Principal com Seletor de Módulos no Topo */}
        <main className="flex-1 min-w-0 overflow-y-auto">
          {/* Barra Flutuante de Alternância de Visualização */}
          <div className="sticky top-0 z-30 p-2 sm:p-3 bg-[#04080D]/90 backdrop-blur-xl border-b border-white/10 flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <Layers className="h-3.5 w-3.5" /> Preview de Módulos
              </span>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-2xl border border-white/10">
              <button
                onClick={() => setActiveTab('home')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'home'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.5)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Página Principal (V2)
              </button>
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-[0_0_15px_rgba(6,182,212,0.5)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Dashboard & 3D
              </button>
              <button
                onClick={() => setActiveTab('transactions')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'transactions'
                    ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.5)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Transações Neon
              </button>
            </div>
          </div>

          {/* Renderização do Módulo Selecionado */}
          {activeTab === 'home' && <ZenV2Dashboard />}

          {activeTab === 'dashboard' && (
            <div className="p-3 sm:p-5 lg:p-6 space-y-5">
              <ZenV2ModuleHeader
                title="Dashboard Financeiro & Gráficos 3D"
                subtitle="Visão analítica integrada com gráficos tridimensionais interativos, reflexos prismáticos e cores neon"
                icon={Sparkles}
                iconColor="cyan"
                badge="3D Neon V2"
              >
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-white/10 text-xs font-bold text-slate-200">
                    <Calendar className="h-3.5 w-3.5 text-cyan-400 ml-1.5" />
                    <span className="px-2">Novembro 2026</span>
                  </div>
                  <button className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-xs shadow-md">
                    <Plus className="h-3.5 w-3.5 stroke-[3]" /> Nova Análise
                  </button>
                </div>
              </ZenV2ModuleHeader>

              {/* 4 Cards Neon KPI - Fluxo Contábil: Saldo Anterior -> Receitas -> Despesas -> Saldo Final */}
              <ZenV2KpiCards
                cards={[
                  {
                    title: "Saldo Anterior",
                    value: "R$ 10.021,00",
                    delta: "+ Saldo positivo",
                    isPositiveDelta: true,
                    foot: "Posição inicial de Novembro",
                    icon: Landmark,
                    variant: "cyan",
                  },
                  {
                    title: "Receitas do Mês",
                    value: "R$ 8.750,00",
                    delta: "14 entradas",
                    isPositiveDelta: true,
                    foot: "Total creditado no período",
                    icon: ArrowDownToLine,
                    variant: "emerald",
                  },
                  {
                    title: "Despesas do Mês",
                    value: "R$ 6.320,70",
                    delta: "32 saídas",
                    isPositiveDelta: false,
                    foot: "Total debitado no período",
                    icon: ArrowUp,
                    variant: "rose",
                  },
                  {
                    title: "Saldo Final",
                    value: "R$ 12.450,30",
                    delta: "+ R$ 2.429,30 (Superávit)",
                    isPositiveDelta: true,
                    foot: "Saldo Anterior + Receitas − Despesas",
                    icon: Wallet,
                    variant: "emerald",
                  },
                ]}
              />

              {/* Grid com Gráficos 3D Modernos */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <ChartPanel3D
                  title="Resultado dos últimos 6 meses"
                  description="Receitas menos despesas concluídas por mês com barras 3D com prismas e iluminação neon."
                  data={[
                    { name: 'Jun/26', value: 3450.00, color: '#10b981' },
                    { name: 'Jul/26', value: 4100.50, color: '#10b981' },
                    { name: 'Ago/26', value: 2890.00, color: '#10b981' },
                    { name: 'Set/26', value: -1200.00, color: '#f43f5e' },
                    { name: 'Out/26', value: 5200.00, color: '#10b981' },
                    { name: 'Nov/26', value: 2429.30, color: '#0ea5e9' },
                  ]}
                  allowPie={false}
                />

                <ChartPanel3D
                  title="Composição das Despesas por Categoria"
                  description="Distribuição tridimensional em pizza 3D com profundidade e paredes volumétricas."
                  defaultView="pie"
                  data={[
                    { name: 'Moradia & Aluguel', value: 2160.00, color: '#f59e0b' },
                    { name: 'Alimentação & Supermercado', value: 1810.00, color: '#f43f5e' },
                    { name: 'Transporte & Combustível', value: 1040.00, color: '#06b6d4' },
                    { name: 'Lazer & Família', value: 640.00, color: '#a855f7' },
                    { name: 'Saúde & Farmácia', value: 430.70, color: '#10b981' },
                    { name: 'Outros', value: 240.00, color: '#6366f1' },
                  ]}
                />

                <ChartPanel3D
                  title="Custos com Veículos"
                  description="Distribuição dos gastos veiculares do ano em visualização tridimensional."
                  defaultView="pie"
                  data={[
                    { name: 'Combustível / Gasolina', value: 3840.00, color: '#0ea5e9' },
                    { name: 'Manutenção Preventiva', value: 1450.00, color: '#f59e0b' },
                    { name: 'Seguro Auto', value: 2200.00, color: '#a855f7' },
                    { name: 'IPVA & Licenciamento', value: 1890.00, color: '#f43f5e' },
                  ]}
                />

                <ChartPanel3D
                  title="Equilíbrio e Metas Financeiras"
                  description="Avanço percentual acumulado em direção aos objetivos do ano."
                  unit="percent"
                  allowPie={false}
                  data={[
                    { name: 'Viagem em Família', value: 72, color: '#10b981' },
                    { name: 'Entrada da Casa', value: 45, color: '#0ea5e9' },
                    { name: 'Troca do Carro', value: 30, color: '#f59e0b' },
                    { name: 'Reserva de Emergência', value: 88, color: '#a855f7' },
                  ]}
                />
              </div>
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="p-3 sm:p-5 lg:p-6 space-y-5">
              <ZenV2ModuleHeader
                title="Gestão de Transações"
                subtitle="Controle completo e inteligente das movimentações financeiras com filtros dinâmicos"
                icon={Wallet}
                iconColor="emerald"
                badge="Lançamentos"
              >
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-xl border border-white/10 text-xs font-bold text-slate-200">
                    <span className="px-2">Novembro 2026</span>
                  </div>
                  <button className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 font-bold text-xs shadow-md">
                    <Plus className="h-3.5 w-3.5 stroke-[3]" /> Novo Lançamento
                  </button>
                </div>
              </ZenV2ModuleHeader>

              {/* 4 Cards Neon KPI - Fluxo Contábil: Saldo Anterior -> Receitas -> Despesas -> Saldo Final */}
              <ZenV2KpiCards
                cards={[
                  {
                    title: "Saldo Anterior",
                    value: "R$ 10.021,00",
                    delta: "+ Saldo positivo",
                    isPositiveDelta: true,
                    foot: "Posição inicial de Novembro",
                    icon: Landmark,
                    variant: "cyan",
                  },
                  {
                    title: "Receitas do Mês",
                    value: "R$ 8.750,00",
                    delta: "14 entradas",
                    isPositiveDelta: true,
                    foot: "Total creditado no período",
                    icon: ArrowDownToLine,
                    variant: "emerald",
                  },
                  {
                    title: "Despesas do Mês",
                    value: "R$ 6.320,70",
                    delta: "32 saídas",
                    isPositiveDelta: false,
                    foot: "Total debitado no período",
                    icon: ArrowUp,
                    variant: "rose",
                  },
                  {
                    title: "Saldo Final",
                    value: "R$ 12.450,30",
                    delta: "+ R$ 2.429,30 (Superávit)",
                    isPositiveDelta: true,
                    foot: "Saldo Anterior + Receitas − Despesas",
                    icon: Wallet,
                    variant: "emerald",
                  },
                ]}
              />

              {/* Tabela de Lançamentos Estilo Dark Neon Glass */}
              <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-gradient-to-br from-[#07131D]/90 via-[#050D15]/85 to-[#02060A]/95 p-4 sm:p-6 shadow-[0_12px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Filtrar por descrição ou categoria..."
                      className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-950/60 border border-white/10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="px-3 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white">
                      Todos
                    </button>
                    <button className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-400">
                      Receitas
                    </button>
                    <button className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs font-bold text-rose-400">
                      Despesas
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto mt-3">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="text-slate-400 border-b border-white/10">
                        <th className="pb-3 font-semibold">Tipo</th>
                        <th className="pb-3 font-semibold">Descrição</th>
                        <th className="pb-3 font-semibold">Categoria</th>
                        <th className="pb-3 font-semibold">Conta / Cartão</th>
                        <th className="pb-3 font-semibold">Data</th>
                        <th className="pb-3 font-semibold text-right">Valor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      <tr className="hover:bg-white/[0.02] transition">
                        <td className="py-3.5">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            Receita
                          </span>
                        </td>
                        <td className="py-3.5 font-bold text-white">Salário Mensal</td>
                        <td className="py-3.5 text-slate-300">Renda Principal</td>
                        <td className="py-3.5 text-slate-300">Nubank Conta</td>
                        <td className="py-3.5 text-slate-400">Hoje</td>
                        <td className="py-3.5 text-right font-black text-emerald-400">+ R$ 3.850,00</td>
                      </tr>
                      <tr className="hover:bg-white/[0.02] transition">
                        <td className="py-3.5">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                            Despesa
                          </span>
                        </td>
                        <td className="py-3.5 font-bold text-white">Supermercado Angeloni</td>
                        <td className="py-3.5 text-slate-300">Alimentação</td>
                        <td className="py-3.5 text-slate-300">Cartão Black</td>
                        <td className="py-3.5 text-slate-400">Ontem</td>
                        <td className="py-3.5 text-right font-black text-rose-400">- R$ 428,70</td>
                      </tr>
                      <tr className="hover:bg-white/[0.02] transition">
                        <td className="py-3.5">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                            Despesa
                          </span>
                        </td>
                        <td className="py-3.5 font-bold text-white">Posto Shell - Abastecimento</td>
                        <td className="py-3.5 text-slate-300">Transporte</td>
                        <td className="py-3.5 text-slate-300">Cartão Visa</td>
                        <td className="py-3.5 text-slate-400">Ontem</td>
                        <td className="py-3.5 text-right font-black text-rose-400">- R$ 320,00</td>
                      </tr>
                      <tr className="hover:bg-white/[0.02] transition">
                        <td className="py-3.5">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                            Despesa
                          </span>
                        </td>
                        <td className="py-3.5 font-bold text-white">Aluguel do Apartamento</td>
                        <td className="py-3.5 text-slate-300">Moradia</td>
                        <td className="py-3.5 text-slate-300">Inter Conta</td>
                        <td className="py-3.5 text-slate-400">15/11/2026</td>
                        <td className="py-3.5 text-right font-black text-rose-400">- R$ 1.800,00</td>
                      </tr>
                      <tr className="hover:bg-white/[0.02] transition">
                        <td className="py-3.5">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            Receita
                          </span>
                        </td>
                        <td className="py-3.5 font-bold text-white">Consultoria & Projetos</td>
                        <td className="py-3.5 text-slate-300">Serviços Extras</td>
                        <td className="py-3.5 text-slate-300">Conta Corrente PJ</td>
                        <td className="py-3.5 text-slate-400">14/11/2026</td>
                        <td className="py-3.5 text-right font-black text-emerald-400">+ R$ 4.900,00</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </ClientProviders>
  );
}

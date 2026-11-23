"use client";

import * as React from 'react';
import { useInvestments } from '@/hooks/useInvestments';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { FixedIncomeAsset, VariableIncomeAsset } from '@/lib/types';
import { PlusCircle, Edit, Trash2, TrendingUp, TrendingDown, Wallet, LineChart, Sparkles, PieChart, ShieldAlert } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { FixedIncomeForm } from '@/components/investments/fixed-income-form';
import { VariableIncomeForm } from '@/components/investments/variable-income-form';
import { cn } from '@/lib/utils';
import { ChartPanel3D } from '@/components/ui/chart-panel-3d';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';

const fixedIncomeTypeLabels: Record<FixedIncomeAsset['type'], string> = {
  CDB: 'CDB',
  LCI_LCA: 'LCI/LCA',
  TESOURO_DIRETO: 'Tesouro Direto',
  OUTRO: 'Outro',
};

const variableIncomeTypeLabels: Record<VariableIncomeAsset['type'], string> = {
  ACAO: 'Ação',
  FII: 'FII',
  BDR: 'BDR',
  ETF: 'ETF',
  CRIPTO: 'Cripto',
};

export default function InvestmentsPage() {
  const {
    fixedIncomeAssets,
    variableIncomeAssets,
    addFixedIncomeAsset,
    updateFixedIncomeAsset,
    deleteFixedIncomeAsset,
    addVariableIncomeAsset,
    updateVariableIncomeAsset,
    deleteVariableIncomeAsset,
  } = useInvestments();

  const [isFixedFormOpen, setFixedFormOpen] = React.useState(false);
  const [editingFixedAsset, setEditingFixedAsset] = React.useState<FixedIncomeAsset | null>(null);
  const [isVariableFormOpen, setVariableFormOpen] = React.useState(false);
  const [editingVariableAsset, setEditingVariableAsset] = React.useState<VariableIncomeAsset | null>(null);

  const handleOpenFixedForm = (asset: FixedIncomeAsset | null) => {
    setEditingFixedAsset(asset);
    setFixedFormOpen(true);
  };

  const handleOpenVariableForm = (asset: VariableIncomeAsset | null) => {
    setEditingVariableAsset(asset);
    setVariableFormOpen(true);
  };

  const totals = React.useMemo(() => {
    const fixedInvested = fixedIncomeAssets.reduce((sum, a) => sum + a.investedAmount, 0);
    const fixedCurrent = fixedIncomeAssets.reduce((sum, a) => sum + a.currentValue, 0);
    const variableInvested = variableIncomeAssets.reduce((sum, a) => sum + a.quantity * a.averagePrice, 0);
    const variableCurrent = variableIncomeAssets.reduce((sum, a) => sum + a.quantity * a.currentPrice, 0);

    const totalInvested = fixedInvested + variableInvested;
    const totalCurrentValue = fixedCurrent + variableCurrent;
    const totalProfitLoss = totalCurrentValue - totalInvested;

    return {
      totalInvested,
      totalCurrentValue,
      totalProfitLoss,
      fixedInvested,
      fixedCurrent,
      variableInvested,
      variableCurrent,
    };
  }, [fixedIncomeAssets, variableIncomeAssets]);

  const portfolioData = React.useMemo(() => {
    const data: Array<{ name: string; value: number }> = [];
    if (totals.fixedCurrent > 0) {
      data.push({ name: 'Renda Fixa', value: totals.fixedCurrent });
    }
    if (totals.variableCurrent > 0) {
      data.push({ name: 'Renda Variável', value: totals.variableCurrent });
    }
    return data;
  }, [totals]);

  const assetResults = [
    ...fixedIncomeAssets.map(asset => ({ name: asset.name, value: asset.currentValue - asset.investedAmount })),
    ...variableIncomeAssets.map(asset => ({ name: asset.ticker.toUpperCase(), value: (asset.currentPrice - asset.averagePrice) * asset.quantity })),
  ].map(row => ({ ...row, color: row.value < 0 ? '#f43f5e' : '#10b981' }));

  return (
    <div className="relative min-h-screen w-full bg-[#04080D] text-slate-100 overflow-x-hidden p-3 sm:p-5 lg:p-6 space-y-6 select-none">
      {/* Luzes orgânicas de fundo no canvas com glow neon suave */}
      <div className="pointer-events-none fixed top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-purple-500/10 blur-[140px]" />
      <div className="pointer-events-none fixed bottom-10 right-1/4 w-[450px] h-[450px] rounded-full bg-emerald-500/10 blur-[130px]" />
      <div className="pointer-events-none fixed top-1/2 -right-20 w-[400px] h-[400px] rounded-full bg-cyan-600/10 blur-[140px]" />

      {/* Modais Dialog */}
      <Dialog open={isFixedFormOpen} onOpenChange={setFixedFormOpen}>
        <DialogContent className="sm:max-w-[450px] max-h-[90vh] overflow-y-auto rounded-3xl border-white/10 bg-[#07131D] text-white">
          <DialogHeader>
            <DialogTitle className="font-headline text-white text-lg">
              {editingFixedAsset ? 'Editar' : 'Adicionar'} Ativo de Renda Fixa
            </DialogTitle>
          </DialogHeader>
          <FixedIncomeForm
            onSubmitSuccess={() => setFixedFormOpen(false)}
            initialData={editingFixedAsset}
            onAddAsset={addFixedIncomeAsset}
            onUpdateAsset={updateFixedIncomeAsset}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isVariableFormOpen} onOpenChange={setVariableFormOpen}>
        <DialogContent className="sm:max-w-[450px] max-h-[90vh] overflow-y-auto rounded-3xl border-white/10 bg-[#07131D] text-white">
          <DialogHeader>
            <DialogTitle className="font-headline text-white text-lg">
              {editingVariableAsset ? 'Editar' : 'Adicionar'} Ativo de Renda Variável
            </DialogTitle>
          </DialogHeader>
          <VariableIncomeForm
            onSubmitSuccess={() => setVariableFormOpen(false)}
            initialData={editingVariableAsset}
            onAddAsset={addVariableIncomeAsset}
            onUpdateAsset={updateVariableIncomeAsset}
          />
        </DialogContent>
      </Dialog>

      {/* Cabeçalho V2 */}
      <ZenV2ModuleHeader
        title="Meus Investimentos"
        subtitle="Gerencie sua carteira de renda fixa e variável com projeção patrimonial e rentabilidade em tempo real."
        icon={LineChart}
        iconColor="purple"
        badge="Carteira & Patrimônio"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => handleOpenFixedForm(null)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs shadow-md transition-all hover:scale-[1.02] cursor-pointer"
          >
            <PlusCircle className="h-4 w-4 stroke-[3]" />
            <span>Renda Fixa</span>
          </button>
          <button
            onClick={() => handleOpenVariableForm(null)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold text-xs shadow-md transition-all hover:scale-[1.02] cursor-pointer"
          >
            <PlusCircle className="h-4 w-4 stroke-[3]" />
            <span>Ações / FIIs</span>
          </button>
        </div>
      </ZenV2ModuleHeader>

      {/* 4 Cards KPI Neon Glass */}
      <ZenV2KpiCards
        cards={[
          {
            title: "Total Investido",
            value: `R$ ${totals.totalInvested.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: "Capital aportado",
            foot: "Custo total de aquisição",
            icon: Wallet,
            variant: "cyan",
          },
          {
            title: "Posição Atual",
            value: `R$ ${totals.totalCurrentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: "Valor de mercado",
            foot: "Patrimônio sob custódia",
            icon: LineChart,
            variant: "purple",
          },
          {
            title: "Lucro / Prejuízo",
            value: `R$ ${totals.totalProfitLoss.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            delta: totals.totalProfitLoss >= 0 ? "+ Rentabilidade nominal" : "- Rentabilidade nominal",
            isPositiveDelta: totals.totalProfitLoss >= 0,
            foot: totals.totalProfitLoss >= 0 ? "Ganho de capital acumulado" : "Desvalorização temporária",
            icon: totals.totalProfitLoss >= 0 ? TrendingUp : TrendingDown,
            variant: totals.totalProfitLoss >= 0 ? "emerald" : "rose",
          },
          {
            title: "Retorno da Carteira",
            value: totals.totalInvested > 0 ? `${((totals.totalProfitLoss / totals.totalInvested) * 100).toFixed(2)}%` : "0,00%",
            delta: "Rendimento percentual",
            foot: "Rentabilidade consolidada",
            icon: TrendingUp,
            variant: totals.totalProfitLoss >= 0 ? "emerald" : "amber",
          },
        ]}
      />
      
      {/* Gráficos 3D de Composição e Rentabilidade */}
      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.36)]">
          <ChartPanel3D
            title="Composição da carteira"
            description="Distribuição do valor atual dos ativos por tipo de investimento."
            defaultView="pie"
            data={portfolioData}
          />
        </div>
        <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-4 sm:p-6 shadow-[0_8px_32px_rgba(0,0,0,0.36)]">
          <ChartPanel3D
            title="Resultado por ativo"
            description="Diferença entre posição atual e capital investido. Valores negativos representam desvalorização."
            allowPie={false}
            data={assetResults}
          />
        </div>
      </div>

      {/* Abas de Renda Fixa e Renda Variável */}
      <Tabs defaultValue="fixed-income" className="space-y-4">
        <div className="flex justify-center sm:justify-start">
          <TabsList className="rounded-2xl border border-white/10 bg-slate-950/70 p-1 backdrop-blur-md">
            <TabsTrigger
              value="fixed-income"
              className="rounded-xl px-5 py-2 text-xs font-bold text-slate-300 data-[state=active]:bg-emerald-500/25 data-[state=active]:text-emerald-300 data-[state=active]:border data-[state=active]:border-emerald-500/30 transition-all"
            >
              Renda Fixa ({fixedIncomeAssets.length})
            </TabsTrigger>
            <TabsTrigger
              value="variable-income"
              className="rounded-xl px-5 py-2 text-xs font-bold text-slate-300 data-[state=active]:bg-purple-500/25 data-[state=active]:text-purple-300 data-[state=active]:border data-[state=active]:border-purple-500/30 transition-all"
            >
              Renda Variável ({variableIncomeAssets.length})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab Renda Fixa */}
        <TabsContent value="fixed-income">
          <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-5 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.36)] space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400">
                  <Wallet className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-white">Ativos de Renda Fixa</h3>
                  <p className="text-xs text-slate-400">CDBs, LCIs, LCAs e Tesouro Direto com liquidez e rendimento seguro.</p>
                </div>
              </div>
              <button
                onClick={() => handleOpenFixedForm(null)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 font-bold text-xs transition"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Adicionar</span>
              </button>
            </div>

            {fixedIncomeAssets.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                Nenhum ativo de renda fixa cadastrado ainda.
              </div>
            ) : (
              <div className="space-y-2.5">
                {fixedIncomeAssets.map(asset => {
                  const profit = asset.currentValue - asset.investedAmount;
                  const percentage = asset.investedAmount > 0 ? (profit / asset.investedAmount) * 100 : 0;
                  const isPositive = profit >= 0;

                  return (
                    <div
                      key={asset.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl border border-white/5 bg-[#07131D]/80 hover:bg-[#0A1A27]/90 transition shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                          {asset.type}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-sm text-white">{asset.name}</span>
                            <Badge variant="outline" className="text-[10px] bg-white/5 border-white/10 text-slate-300">
                              {fixedIncomeTypeLabels[asset.type]}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-slate-400">
                            Vencimento: {asset.dueDate ? format(parseISO(asset.dueDate), 'dd/MM/yyyy') : 'Sem vencimento'} • Aportado: R$ {asset.investedAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                        <div className="text-right">
                          <span className="block text-sm font-black text-white">
                            R$ {asset.currentValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <span className={cn(
                            "text-xs font-bold",
                            isPositive ? "text-emerald-400" : "text-rose-400"
                          )}>
                            {isPositive ? '+ ' : '- '}R$ {Math.abs(profit).toFixed(2)} ({percentage.toFixed(2)}%)
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-cyan-400 hover:bg-white/10 rounded-xl"
                            onClick={() => handleOpenFixedForm(asset)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-rose-400 hover:bg-rose-500/10 rounded-xl"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="rounded-3xl border-white/10 bg-[#07131D] text-white">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="font-headline text-white">Confirmar Exclusão</AlertDialogTitle>
                                <AlertDialogDescription className="text-slate-400 text-xs">
                                  Deseja excluir o ativo "{asset.name}"?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="rounded-xl border-white/10 bg-slate-900 text-slate-300">Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteFixedIncomeAsset(asset.id)}
                                  className="rounded-xl bg-destructive hover:bg-destructive/90 text-white font-bold"
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>

        {/* Tab Renda Variável */}
        <TabsContent value="variable-income">
          <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-slate-900/60 backdrop-blur-xl p-5 sm:p-7 shadow-[0_8px_32px_rgba(0,0,0,0.36)] space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-400">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-white">Ativos de Renda Variável</h3>
                  <p className="text-xs text-slate-400">Ações, Fundos Imobiliários (FIIs), BDRs, ETFs e Criptoativos.</p>
                </div>
              </div>
              <button
                onClick={() => handleOpenVariableForm(null)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/30 font-bold text-xs transition"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Adicionar</span>
              </button>
            </div>

            {variableIncomeAssets.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs">
                Nenhum ativo de renda variável cadastrado ainda.
              </div>
            ) : (
              <div className="space-y-2.5">
                {variableIncomeAssets.map(asset => {
                  const position = asset.quantity * asset.currentPrice;
                  const cost = asset.quantity * asset.averagePrice;
                  const profit = position - cost;
                  const percentage = cost > 0 ? (profit / cost) * 100 : 0;
                  const isPositive = profit >= 0;

                  return (
                    <div
                      key={asset.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl border border-white/5 bg-[#07131D]/80 hover:bg-[#0A1A27]/90 transition shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300 flex items-center justify-center font-black text-xs shrink-0 tracking-wider">
                          {asset.ticker.toUpperCase().slice(0, 4)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-black text-sm text-white tracking-wider">{asset.ticker.toUpperCase()}</span>
                            <Badge variant="outline" className="text-[10px] bg-purple-500/10 border-purple-500/30 text-purple-300">
                              {variableIncomeTypeLabels[asset.type]}
                            </Badge>
                          </div>
                          <p className="text-[11px] text-slate-400">
                            {asset.quantity.toLocaleString('pt-BR')} cotas • PM: R$ {asset.averagePrice.toFixed(2)} • Cotação: R$ {asset.currentPrice.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-white/5">
                        <div className="text-right">
                          <span className="block text-sm font-black text-white">
                            R$ {position.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <span className={cn(
                            "text-xs font-bold",
                            isPositive ? "text-emerald-400" : "text-rose-400"
                          )}>
                            {isPositive ? '+ ' : '- '}R$ {Math.abs(profit).toFixed(2)} ({percentage.toFixed(2)}%)
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-cyan-400 hover:bg-white/10 rounded-xl"
                            onClick={() => handleOpenVariableForm(asset)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-rose-400 hover:bg-rose-500/10 rounded-xl"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="rounded-3xl border-white/10 bg-[#07131D] text-white">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="font-headline text-white">Confirmar Exclusão</AlertDialogTitle>
                                <AlertDialogDescription className="text-slate-400 text-xs">
                                  Deseja excluir o ativo "{asset.ticker.toUpperCase()}"?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel className="rounded-xl border-white/10 bg-slate-900 text-slate-300">Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteVariableIncomeAsset(asset.id)}
                                  className="rounded-xl bg-destructive hover:bg-destructive/90 text-white font-bold"
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

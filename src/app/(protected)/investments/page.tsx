
"use client";

import * as React from 'react';
import { useInvestments } from '@/hooks/useInvestments';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { FixedIncomeAsset, VariableIncomeAsset } from '@/lib/types';
import { PlusCircle, Edit, Trash2, TrendingUp, TrendingDown, Wallet, LineChart } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';
import { FixedIncomeForm } from '@/components/investments/fixed-income-form';
import { VariableIncomeForm } from '@/components/investments/variable-income-form';
import { cn } from '@/lib/utils';
import { ChartPanel3D } from '@/components/ui/chart-panel-3d';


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
    fixedIncomeAssets, addFixedIncomeAsset, updateFixedIncomeAsset, deleteFixedIncomeAsset,
    variableIncomeAssets, addVariableIncomeAsset, updateVariableIncomeAsset, deleteVariableIncomeAsset
  } = useInvestments();
  const { toast } = useToast();
  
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
    const totalInvestedFixed = fixedIncomeAssets.reduce((sum, asset) => sum + asset.investedAmount, 0);
    const totalCurrentFixed = fixedIncomeAssets.reduce((sum, asset) => sum + asset.currentValue, 0);
    
    const totalInvestedVariable = variableIncomeAssets.reduce((sum, asset) => sum + (asset.averagePrice * asset.quantity), 0);
    const totalCurrentVariable = variableIncomeAssets.reduce((sum, asset) => sum + (asset.currentPrice * asset.quantity), 0);
    
    const totalInvested = totalInvestedFixed + totalInvestedVariable;
    const totalCurrentValue = totalCurrentFixed + totalCurrentVariable;
    const totalProfitLoss = totalCurrentValue - totalInvested;
    
    return { totalInvested, totalCurrentValue, totalProfitLoss };
  }, [fixedIncomeAssets, variableIncomeAssets]);

  const portfolioData = React.useMemo(() => {
    const allocation = new Map<string, number>();
    fixedIncomeAssets.forEach(asset => {
      const name = fixedIncomeTypeLabels[asset.type] || asset.type;
      allocation.set(name, (allocation.get(name) || 0) + asset.currentValue);
    });
    variableIncomeAssets.forEach(asset => {
      const name = variableIncomeTypeLabels[asset.type] || asset.type;
      allocation.set(name, (allocation.get(name) || 0) + asset.currentPrice * asset.quantity);
    });
    return Array.from(allocation, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [fixedIncomeAssets, variableIncomeAssets]);
  const assetResults = [
    ...fixedIncomeAssets.map(asset => ({ name: asset.name, value: asset.currentValue - asset.investedAmount })),
    ...variableIncomeAssets.map(asset => ({ name: asset.ticker.toUpperCase(), value: (asset.currentPrice - asset.averagePrice) * asset.quantity })),
  ].map(row => ({ ...row, color: row.value < 0 ? '#f43f5e' : '#14b8a6' }));

  return (
    <div className="w-full p-3 sm:p-6 lg:p-8 space-y-6">
      <Dialog open={isFixedFormOpen} onOpenChange={setFixedFormOpen}>
        <DialogContent className="sm:max-w-[425px]"><DialogHeader><DialogTitle>{editingFixedAsset ? 'Editar' : 'Adicionar'} Ativo de Renda Fixa</DialogTitle></DialogHeader><FixedIncomeForm onSubmitSuccess={() => setFixedFormOpen(false)} initialData={editingFixedAsset} onAddAsset={addFixedIncomeAsset} onUpdateAsset={updateFixedIncomeAsset} /></DialogContent>
      </Dialog>
      <Dialog open={isVariableFormOpen} onOpenChange={setVariableFormOpen}>
        <DialogContent className="sm:max-w-[425px]"><DialogHeader><DialogTitle>{editingVariableAsset ? 'Editar' : 'Adicionar'} Ativo de Renda Variável</DialogTitle></DialogHeader><VariableIncomeForm onSubmitSuccess={() => setVariableFormOpen(false)} initialData={editingVariableAsset} onAddAsset={addVariableIncomeAsset} onUpdateAsset={updateVariableIncomeAsset} /></DialogContent>
      </Dialog>

      <h1 className="text-2xl font-headline font-semibold">Meus Investimentos</h1>

      <div className="w-full grid gap-4 md:grid-cols-3">
        <Card className="border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-800 dark:text-blue-200">Total Investido</CardTitle>
            <div className="p-2 bg-blue-500 rounded-full">
              <Wallet className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">R$ {totals.totalInvested.toFixed(2)}</div>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
              Capital total aplicado
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-800 dark:text-purple-200">Posição Atual</CardTitle>
            <div className="p-2 bg-purple-500 rounded-full">
              <LineChart className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700 dark:text-purple-300">R$ {totals.totalCurrentValue.toFixed(2)}</div>
            <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
              Valor atual da carteira
            </p>
          </CardContent>
        </Card>

        <Card className={`border-l-4 ${totals.totalProfitLoss >= 0 ? 'border-l-green-500 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20' : 'border-l-red-500 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20'}`}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className={`text-sm font-medium ${totals.totalProfitLoss >= 0 ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}`}>
              Lucro/Prejuízo
            </CardTitle>
            <div className={`p-2 rounded-full ${totals.totalProfitLoss >= 0 ? 'bg-green-500' : 'bg-red-500'}`}>
              {totals.totalProfitLoss >= 0 ? 
                <TrendingUp className="h-4 w-4 text-white" /> : 
                <TrendingDown className="h-4 w-4 text-white" />
              }
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${totals.totalProfitLoss >= 0 ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}`}>
              R$ {totals.totalProfitLoss.toFixed(2)}
            </div>
            <p className={`text-xs mt-1 ${totals.totalProfitLoss >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {totals.totalProfitLoss >= 0 ? 'Ganho total' : 'Perda total'}
            </p>
          </CardContent>
        </Card>
      </div>
      
      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <ChartPanel3D title="Composição da carteira" description="Distribuição do valor atual dos ativos por tipo de investimento." defaultView="pie" data={portfolioData} />
        <ChartPanel3D title="Resultado por ativo" description="Diferença entre posição atual e capital investido. Valores negativos representam prejuízo." allowPie={false} data={assetResults} />
      </div>

      <Tabs defaultValue="fixed-income">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="fixed-income">Renda Fixa</TabsTrigger>
          <TabsTrigger value="variable-income">Renda Variável</TabsTrigger>
        </TabsList>
        <TabsContent value="fixed-income">
          <Card className="border-l-4 border-l-emerald-500 bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                  <div className="p-2 bg-emerald-500 rounded-full">
                    <Wallet className="h-4 w-4 text-white" />
                  </div>
                  Ativos de Renda Fixa
                </CardTitle>
                <Button 
                  size="sm" 
                  onClick={() => handleOpenFixedForm(null)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Adicionar
                </Button>
              </div>
            </CardHeader>
            <CardContent><Table><TableHeader><TableRow><TableHead>Ativo</TableHead><TableHead>Tipo</TableHead><TableHead>Vencimento</TableHead><TableHead className="text-right">Valor Investido</TableHead><TableHead className="text-right">Valor Atual</TableHead><TableHead className="text-right">Rentabilidade</TableHead><TableHead className="text-center">Ações</TableHead></TableRow></TableHeader>
            <TableBody>
              {fixedIncomeAssets.length === 0 ? <TableRow><TableCell colSpan={7} className="h-24 text-center text-emerald-600 dark:text-emerald-400">Nenhum ativo de renda fixa cadastrado.</TableCell></TableRow> :
               fixedIncomeAssets.map(asset => {
                const profit = asset.currentValue - asset.investedAmount;
                const percentage = asset.investedAmount > 0 ? (profit / asset.investedAmount) * 100 : 0;
                return (<TableRow key={asset.id}>
                  <TableCell className="font-medium">{asset.name}</TableCell>
                  <TableCell><Badge variant="outline">{fixedIncomeTypeLabels[asset.type]}</Badge></TableCell>
                  <TableCell>{asset.dueDate ? format(parseISO(asset.dueDate), 'dd/MM/yyyy') : '-'}</TableCell>
                  <TableCell className="text-right">R$ {asset.investedAmount.toFixed(2)}</TableCell>
                  <TableCell className="text-right">R$ {asset.currentValue.toFixed(2)}</TableCell>
                  <TableCell className={cn("text-right font-semibold", profit >= 0 ? 'text-green-600' : 'text-destructive')}>{profit.toFixed(2)} ({percentage.toFixed(2)}%)</TableCell>
                  <TableCell className="text-center"><Button variant="ghost" size="icon" onClick={() => handleOpenFixedForm(asset)}><Edit/></Button>
                    <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash2/></Button></AlertDialogTrigger>
                      <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle><AlertDialogDescription>Deseja excluir o ativo "{asset.name}"?</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => deleteFixedIncomeAsset(asset.id)} className="bg-destructive hover:bg-destructive/90">Excluir</AlertDialogAction></AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>);
               })
              }
            </TableBody></Table></CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="variable-income">
          <Card className="border-l-4 border-l-indigo-500 bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-indigo-800 dark:text-indigo-200 flex items-center gap-2">
                  <div className="p-2 bg-indigo-500 rounded-full">
                    <TrendingUp className="h-4 w-4 text-white" />
                  </div>
                  Ativos de Renda Variável
                </CardTitle>
                <Button 
                  size="sm" 
                  onClick={() => handleOpenVariableForm(null)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm"
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Adicionar
                </Button>
              </div>
            </CardHeader>
            <CardContent><Table><TableHeader><TableRow><TableHead>Ativo</TableHead><TableHead>Tipo</TableHead><TableHead className="text-right">Quantidade</TableHead><TableHead className="text-right">Preço Médio</TableHead><TableHead className="text-right">Cotação Atual</TableHead><TableHead className="text-right">Posição Atual</TableHead><TableHead className="text-right">Resultado</TableHead><TableHead className="text-center">Ações</TableHead></TableRow></TableHeader>
            <TableBody>
              {variableIncomeAssets.length === 0 ? <TableRow><TableCell colSpan={8} className="h-24 text-center text-indigo-600 dark:text-indigo-400">Nenhum ativo de renda variável cadastrado.</TableCell></TableRow> :
               variableIncomeAssets.map(asset => {
                const position = asset.quantity * asset.currentPrice;
                const cost = asset.quantity * asset.averagePrice;
                const profit = position - cost;
                const percentage = cost > 0 ? (profit / cost) * 100 : 0;
                return (<TableRow key={asset.id}>
                  <TableCell className="font-medium">{asset.ticker.toUpperCase()}</TableCell>
                  <TableCell><Badge variant="secondary">{variableIncomeTypeLabels[asset.type]}</Badge></TableCell>
                  <TableCell className="text-right">{asset.quantity.toLocaleString('pt-BR')}</TableCell>
                  <TableCell className="text-right">R$ {asset.averagePrice.toFixed(2)}</TableCell>
                  <TableCell className="text-right">R$ {asset.currentPrice.toFixed(2)}</TableCell>
                  <TableCell className="text-right font-semibold">R$ {position.toFixed(2)}</TableCell>
                  <TableCell className={cn("text-right font-semibold", profit >= 0 ? 'text-green-600' : 'text-destructive')}>{profit.toFixed(2)} ({percentage.toFixed(2)}%)</TableCell>
                  <TableCell className="text-center"><Button variant="ghost" size="icon" onClick={() => handleOpenVariableForm(asset)}><Edit/></Button>
                    <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="text-destructive hover:text-destructive"><Trash2/></Button></AlertDialogTrigger>
                      <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle><AlertDialogDescription>Deseja excluir o ativo "{asset.ticker.toUpperCase()}"?</AlertDialogDescription></AlertDialogHeader>
                        <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => deleteVariableIncomeAsset(asset.id)} className="bg-destructive hover:bg-destructive/90">Excluir</AlertDialogAction></AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>);
               })
              }
            </TableBody></Table></CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

    
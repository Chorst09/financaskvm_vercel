"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Loader } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { BackupData } from "@/lib/types";

interface BackupCategory {
  key: keyof BackupData;
  label: string;
  description: string;
  icon: string;
  count?: number;
}

interface SelectiveBackupDialogProps {
  getLatestBackupData: () => BackupData;
  isDataLoaded: boolean;
}

export function SelectiveBackupDialog({ 
  getLatestBackupData, 
  isDataLoaded 
}: SelectiveBackupDialogProps) {
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [selectedCategories, setSelectedCategories] = React.useState<Set<keyof BackupData>>(new Set());
  const [isExporting, setIsExporting] = React.useState(false);

  const backupCategories: BackupCategory[] = React.useMemo(() => {
    if (!isDataLoaded) return [];
    
    const data = getLatestBackupData();
    
    const categories: BackupCategory[] = [
      {
        key: 'transactions',
        label: 'Transações',
        description: 'Todas as receitas e despesas registradas',
        icon: '💰',
        count: data.transactions?.length || 0,
      },
      {
        key: 'bankAccounts',
        label: 'Contas Bancárias',
        description: 'Contas corrente, poupança e investimento',
        icon: '🏦',
        count: data.bankAccounts?.length || 0,
      },
      {
        key: 'creditCards',
        label: 'Cartões de Crédito',
        description: 'Cartões cadastrados e seus limites',
        icon: '💳',
        count: data.creditCards?.length || 0,
      },
      {
        key: 'customCategories',
        label: 'Categorias Personalizadas',
        description: 'Categorias criadas por você',
        icon: '🏷️',
        count: data.customCategories?.length || 0,
      },
      {
        key: 'forecastItems',
        label: 'Previsões',
        description: 'Previsões de receitas e despesas futuras',
        icon: '📊',
        count: data.forecastItems?.length || 0,
      },
      {
        key: 'vehicles',
        label: 'Veículos',
        description: 'Veículos cadastrados',
        icon: '🚗',
        count: data.vehicles?.length || 0,
      },
      {
        key: 'vehicleExpenses',
        label: 'Despesas de Veículos',
        description: 'Combustível, manutenção e outros gastos',
        icon: '⛽',
        count: data.vehicleExpenses?.length || 0,
      },
      {
        key: 'scheduledMaintenances',
        label: 'Manutenções Programadas',
        description: 'Cronograma de manutenção dos veículos',
        icon: '🔧',
        count: data.scheduledMaintenances?.length || 0,
      },
      {
        key: 'financialGoals',
        label: 'Metas Financeiras',
        description: 'Objetivos de economia e investimento',
        icon: '🎯',
        count: data.financialGoals?.length || 0,
      },
      {
        key: 'goalContributions',
        label: 'Contribuições para Metas',
        description: 'Histórico de aportes nas metas',
        icon: '📈',
        count: data.goalContributions?.length || 0,
      },
      {
        key: 'fixedIncomeAssets',
        label: 'Renda Fixa',
        description: 'CDB, LCI, Tesouro Direto, etc.',
        icon: '📋',
        count: data.fixedIncomeAssets?.length || 0,
      },
      {
        key: 'variableIncomeAssets',
        label: 'Renda Variável',
        description: 'Ações, FIIs, ETFs, Criptomoedas',
        icon: '📊',
        count: data.variableIncomeAssets?.length || 0,
      },
      {
        key: 'travelEvents',
        label: 'Viagens',
        description: 'Planejamento e gastos de viagens',
        icon: '✈️',
        count: data.travelEvents?.length || 0,
      },
      {
        key: 'renovations',
        label: 'Reformas',
        description: 'Projetos de reforma e construção',
        icon: '🏠',
        count: data.renovations?.length || 0,
      },
      {
        key: 'renovationExpenses',
        label: 'Despesas de Reformas',
        description: 'Gastos detalhados das reformas',
        icon: '🔨',
        count: data.renovationExpenses?.length || 0,
      },
      {
        key: 'suppliers',
        label: 'Fornecedores',
        description: 'Contatos de fornecedores e prestadores',
        icon: '🏢',
        count: data.suppliers?.length || 0,
      },
      {
        key: 'materials',
        label: 'Materiais',
        description: 'Lista de materiais para reformas',
        icon: '🧱',
        count: data.materials?.length || 0,
      },
      {
        key: 'cashFlowEntries',
        label: 'Fluxo de Caixa',
        description: 'Entradas do cronograma financeiro',
        icon: '💹',
        count: data.cashFlowEntries?.length || 0,
      },
    ];
    
    return categories.filter(category => category.count !== undefined && category.count > 0);
  }, [getLatestBackupData, isDataLoaded]);

  const handleCategoryToggle = (categoryKey: keyof BackupData, checked: boolean) => {
    const newSelected = new Set(selectedCategories);
    if (checked) {
      newSelected.add(categoryKey);
    } else {
      newSelected.delete(categoryKey);
    }
    setSelectedCategories(newSelected);
  };

  const handleSelectAll = () => {
    setSelectedCategories(new Set(backupCategories.map(cat => cat.key)));
  };

  const handleSelectNone = () => {
    setSelectedCategories(new Set());
  };

  const handleExport = async () => {
    if (selectedCategories.size === 0) {
      toast({
        variant: "destructive",
        title: "Nenhuma categoria selecionada",
        description: "Selecione pelo menos uma categoria para fazer backup.",
      });
      return;
    }

    setIsExporting(true);

    try {
      const fullData = getLatestBackupData();
      const selectedData: Partial<BackupData> = {};

      // Incluir apenas as categorias selecionadas
      selectedCategories.forEach(key => {
        selectedData[key] = fullData[key] as any;
      });

      const dataStr = JSON.stringify(selectedData, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      
      const date = new Date().toISOString().split('T')[0];
      const time = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
      const categoriesText = selectedCategories.size === backupCategories.length 
        ? 'completo' 
        : `${selectedCategories.size}-categorias`;
      
      link.download = `financas-backup-${categoriesText}-${date}-${time}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Backup Criado com Sucesso",
        description: `Backup de ${selectedCategories.size} categoria(s) foi baixado.`,
      });

      setOpen(false);
    } catch (error) {
      console.error("Export failed:", error);
      toast({
        variant: "destructive",
        title: "Erro na Exportação",
        description: "Não foi possível gerar o arquivo de backup.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  const totalItems = React.useMemo(() => {
    return Array.from(selectedCategories).reduce((total, key) => {
      const category = backupCategories.find(cat => cat.key === key);
      return total + (category?.count || 0);
    }, 0);
  }, [selectedCategories, backupCategories]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button disabled={!isDataLoaded}>
          {!isDataLoaded ? (
            <>
              <Loader className="mr-2 h-4 w-4 animate-spin" /> Carregando Dados...
            </>
          ) : (
            <>
              <Download className="mr-2 h-4 w-4" /> Backup Seletivo
            </>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>Backup Seletivo</DialogTitle>
          <DialogDescription>
            Escolha quais tipos de dados você deseja incluir no backup. 
            Apenas categorias com dados serão exibidas.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between py-2">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleSelectAll}>
              Selecionar Todos
            </Button>
            <Button variant="outline" size="sm" onClick={handleSelectNone}>
              Limpar Seleção
            </Button>
          </div>
          {selectedCategories.size > 0 && (
            <Badge variant="secondary">
              {selectedCategories.size} categoria(s) • {totalItems} itens
            </Badge>
          )}
        </div>

        <Separator />

        <div className="flex-1 overflow-y-auto py-4">
          {backupCategories.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>Nenhum dado disponível para backup</p>
              <p className="text-sm mt-1">Adicione alguns dados primeiro</p>
            </div>
          ) : (
            <div className="space-y-3">
              {backupCategories.map((category) => (
                <div
                  key={category.key}
                  className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <Checkbox
                    id={category.key}
                    checked={selectedCategories.has(category.key)}
                    onCheckedChange={(checked) => 
                      handleCategoryToggle(category.key, checked as boolean)
                    }
                  />
                  <div className="flex-1 min-w-0">
                    <Label 
                      htmlFor={category.key} 
                      className="flex items-center gap-2 font-medium cursor-pointer"
                    >
                      <span className="text-lg">{category.icon}</span>
                      {category.label}
                      <Badge variant="outline" className="ml-auto">
                        {category.count}
                      </Badge>
                    </Label>
                    <p className="text-sm text-muted-foreground mt-1">
                      {category.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Separator />

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button 
            onClick={handleExport} 
            disabled={selectedCategories.size === 0 || isExporting}
          >
            {isExporting ? (
              <>
                <Loader className="mr-2 h-4 w-4 animate-spin" />
                Exportando...
              </>
            ) : (
              <>
                <Download className="mr-2 h-4 w-4" />
                Criar Backup ({selectedCategories.size})
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
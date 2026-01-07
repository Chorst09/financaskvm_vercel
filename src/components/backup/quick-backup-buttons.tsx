"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { BackupData } from "@/lib/types";

interface QuickBackupButtonsProps {
  getLatestBackupData: () => BackupData;
  isDataLoaded: boolean;
}

export function QuickBackupButtons({ 
  getLatestBackupData, 
  isDataLoaded 
}: QuickBackupButtonsProps) {
  const { toast } = useToast();

  const createQuickBackup = async (
    categories: (keyof BackupData)[],
    filename: string,
    description: string
  ) => {
    if (!isDataLoaded) return;

    try {
      const fullData = getLatestBackupData();
      const selectedData: Partial<BackupData> = {};

      categories.forEach(key => {
        selectedData[key] = fullData[key] as any;
      });

      const dataStr = JSON.stringify(selectedData, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      
      const date = new Date().toISOString().split('T')[0];
      const time = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
      
      link.download = `${filename}-${date}-${time}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "Backup Criado",
        description: `${description} foi baixado com sucesso.`,
      });
    } catch (error) {
      console.error("Quick backup failed:", error);
      toast({
        variant: "destructive",
        title: "Erro no Backup",
        description: "Não foi possível criar o backup.",
      });
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => createQuickBackup(
          ['transactions', 'bankAccounts', 'creditCards', 'customCategories'],
          'financas-backup-transacoes',
          'Backup de Transações e Contas'
        )}
        disabled={!isDataLoaded}
      >
        <Download className="mr-2 h-3 w-3" />
        Transações
      </Button>
      
      <Button
        variant="outline"
        size="sm"
        onClick={() => createQuickBackup(
          ['vehicles', 'vehicleExpenses', 'scheduledMaintenances'],
          'financas-backup-veiculos',
          'Backup de Veículos'
        )}
        disabled={!isDataLoaded}
      >
        <Download className="mr-2 h-3 w-3" />
        Veículos
      </Button>
      
      <Button
        variant="outline"
        size="sm"
        onClick={() => createQuickBackup(
          ['forecastItems', 'financialGoals', 'goalContributions'],
          'financas-backup-previsoes',
          'Backup de Previsões e Metas'
        )}
        disabled={!isDataLoaded}
      >
        <Download className="mr-2 h-3 w-3" />
        Previsões
      </Button>
    </div>
  );
}
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Upload, Loader, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "next-auth/react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

const BACKUP_ARRAY_KEYS = [
  "financialPlans",
  "financialPlanBudgets",
  "planActions",
  "familyFinancialPlannings",
  "cashFlowProjections",
  "vehicleHistory",
  "vehicleFixedCosts",
  "transactions",
  "bankAccounts",
  "creditCards",
  "forecasts",
  "forecastItems",
  "vehicles",
  "vehicleExpenses",
  "scheduledMaintenances",
  "financialGoals",
  "goalContributions",
  "categories",
  "customCategories",
  "investments",
  "renovations",
  "renovationExpenses",
  "suppliers",
  "materials",
  "simulatedRoutes",
  "travels",
  "travelEvents",
] as const;

const LEGACY_KEY_MAP: Record<string, string[]> = {
  transactions: ["transactions", "financasZenTransactions", "financasEmMaosTransactions"],
  bankAccounts: ["bankAccounts", "financasZenBankAccounts", "financasEmMaosBankAccounts"],
  creditCards: ["creditCards", "financasZenCreditCards", "financasEmMaosCreditCards"],
  forecastItems: ["forecastItems", "forecasts", "financasZenForecastItems", "financasEmMaosForecastItems"],
  vehicles: ["vehicles", "financasZenVehicles", "financasEmMaosVehicles"],
  vehicleExpenses: ["vehicleExpenses", "financasZenVehicleExpenses", "financasEmMaosVehicleExpenses"],
  scheduledMaintenances: ["scheduledMaintenances", "financasZenScheduledMaintenances", "financasEmMaosScheduledMaintenances"],
  financialGoals: ["financialGoals", "financasZenFinancialGoals", "financasEmMaosFinancialGoals"],
  goalContributions: ["goalContributions", "financasZenGoalContributions", "financasEmMaosGoalContributions"],
  categories: ["categories", "customCategories", "financasZenCategories", "financasEmMaosCategories"],
  investments: ["investments", "financasZenInvestments", "financasEmMaosInvestments"],
  renovations: ["renovations", "financasZenRenovations", "financasEmMaosRenovations"],
  renovationExpenses: ["renovationExpenses", "financasZenRenovationExpenses", "financasEmMaosRenovationExpenses"],
  suppliers: ["suppliers", "financasZenSuppliers", "financasEmMaosSuppliers"],
  materials: ["materials", "financasZenMaterials", "financasEmMaosMaterials"],
  simulatedRoutes: ["simulatedRoutes", "financasZenSimulatedRoutes", "financasEmMaosSimulatedRoutes"],
  travels: ["travels", "travelEvents", "financasZenTravels", "financasEmMaosTravels"],
};

function extractBackupData(rawBackup: unknown): Record<string, unknown> | null {
  if (!rawBackup || typeof rawBackup !== "object" || Array.isArray(rawBackup)) {
    return null;
  }

  const raw = rawBackup as Record<string, unknown>;
  const firstPayload =
    raw.data && typeof raw.data === "object" && !Array.isArray(raw.data)
      ? (raw.data as Record<string, unknown>)
      : raw.backupData && typeof raw.backupData === "object" && !Array.isArray(raw.backupData)
        ? ((raw.backupData as Record<string, unknown>).data &&
          typeof (raw.backupData as Record<string, unknown>).data === "object" &&
          !Array.isArray((raw.backupData as Record<string, unknown>).data)
          ? ((raw.backupData as Record<string, unknown>).data as Record<string, unknown>)
          : (raw.backupData as Record<string, unknown>))
        : raw;

  const normalized: Record<string, unknown> = { ...firstPayload };

  for (const [targetKey, sourceKeys] of Object.entries(LEGACY_KEY_MAP)) {
    const found = sourceKeys.find((key) => Array.isArray(firstPayload[key]));
    if (found) {
      normalized[targetKey] = firstPayload[found];
    }
  }

  const hasKnownData = BACKUP_ARRAY_KEYS.some((key) => key in normalized);
  if (!hasKnownData) {
    return null;
  }

  return normalized;
}

export function DatabaseRestoreButton() {
  const { toast } = useToast();
  const { data: session } = useSession();
  const [isImporting, setIsImporting] = React.useState(false);
  const [importStats, setImportStats] = React.useState<any>(null);
  const [clearExisting, setClearExisting] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!session?.user) {
      toast({
        variant: "destructive",
        title: "Não autenticado",
        description: "Você precisa estar logado para restaurar backup.",
      });
      return;
    }

    setIsImporting(true);
    setImportStats(null);

    try {
      // Ler arquivo
      const text = await file.text();
      const backupData = JSON.parse(text);
      const normalizedData = extractBackupData(backupData);

      // Validar estrutura básica
      if (!normalizedData) {
        throw new Error('Arquivo de backup inválido ou formato não reconhecido');
      }

      toast({
        title: "Importando...",
        description: "Restaurando dados no banco de dados...",
      });

      // Enviar para API
      const response = await fetch('/api/backup/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: normalizedData,
          clearExisting
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.details || 'Erro ao importar backup');
      }

      const result = await response.json();
      setImportStats(result.stats);
      
      toast({
        title: "✅ Backup Restaurado",
        description: "Dados importados com sucesso para o banco de dados!",
      });
      
      // Recarregar página após 2 segundos
      setTimeout(() => {
        window.location.reload();
      }, 2000);

    } catch (error: any) {
      console.error("Import failed:", error);
      toast({
        variant: "destructive",
        title: "Erro na Importação",
        description: error.message || "Não foi possível restaurar o backup.",
      });
      setImportStats(null);
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-4">
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>⚠️ Atenção</AlertTitle>
        <AlertDescription>
          Por padrão, os dados do backup serão <strong>mesclados</strong> com seus dados atuais.
          Se você marcar a opção abaixo, seus dados atuais serão <strong>substituídos</strong>. Registros de outros usuários serão preservados.
        </AlertDescription>
      </Alert>

      <div className="flex items-center space-x-2 p-3 border rounded-lg">
        <Checkbox 
          id="clearExisting" 
          checked={clearExisting}
          onCheckedChange={(checked) => setClearExisting(checked as boolean)}
        />
        <Label 
          htmlFor="clearExisting" 
          className="text-sm cursor-pointer"
        >
          Substituir meus dados existentes pelos dados do backup
        </Label>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleImport}
        className="hidden"
      />

      <Button 
        onClick={handleButtonClick}
        disabled={isImporting || !session?.user}
        variant="outline"
        className="w-full"
        size="lg"
      >
        {isImporting ? (
          <>
            <Loader className="mr-2 h-4 w-4 animate-spin" />
            Importando para o Banco...
          </>
        ) : (
          <>
            <Upload className="mr-2 h-4 w-4" />
            Selecionar Arquivo de Backup (.json)
          </>
        )}
      </Button>

      {importStats && (
        <div className="p-4 border rounded-lg bg-green-50 dark:bg-green-950 space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400">
            <CheckCircle2 className="h-4 w-4" />
            Dados importados com sucesso
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm text-green-800 dark:text-green-200">
            <div>Contas: {importStats.bankAccounts || 0}</div>
            <div>Cartões: {importStats.creditCards || 0}</div>
            <div>Transações: {importStats.transactions || 0}</div>
            <div>Previsões: {importStats.forecasts || 0}</div>
            <div>Veículos: {importStats.vehicles || 0}</div>
            <div>Despesas: {importStats.vehicleExpenses || 0}</div>
            <div>Categorias: {importStats.categories || 0}</div>
            <div>Investimentos: {importStats.investments || 0}</div>
            <div>Metas: {importStats.financialGoals || 0}</div>
            <div>Manutenções: {importStats.scheduledMaintenances || 0}</div>
            <div>Reformas: {importStats.renovations || 0}</div>
            <div>Fornecedores: {importStats.suppliers || 0}</div>
          </div>
        </div>
      )}
    </div>
  );
}

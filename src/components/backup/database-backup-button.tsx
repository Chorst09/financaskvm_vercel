"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader, Database, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "next-auth/react";

export function DatabaseBackupButton() {
  const { toast } = useToast();
  const { data: session } = useSession();
  const [isExporting, setIsExporting] = React.useState(false);
  const [stats, setStats] = React.useState<any>(null);

  const handleExport = async () => {
    if (!session?.user) {
      toast({
        variant: "destructive",
        title: "Não autenticado",
        description: "Você precisa estar logado para fazer backup.",
      });
      return;
    }

    setIsExporting(true);

    try {
      // Buscar dados do banco via API
      const response = await fetch('/api/backup/export', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Erro ao buscar dados do servidor');
      }

      // Obter o blob do response
      const blob = await response.blob();
      
      // Criar URL para download
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      
      const date = new Date().toISOString().split('T')[0];
      const time = new Date().toTimeString().split(' ')[0].replace(/:/g, '-');
      
      link.download = `financas-zen-backup-${date}-${time}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      // Ler o conteúdo para mostrar estatísticas
      const text = await blob.text();
      const data = JSON.parse(text);
      
      if (data.stats) {
        setStats(data.stats);
      }

      toast({
        title: "✅ Backup Criado com Sucesso",
        description: "Seus dados foram exportados do banco de dados.",
      });

    } catch (error) {
      console.error("Export failed:", error);
      toast({
        variant: "destructive",
        title: "Erro na Exportação",
        description: error instanceof Error ? error.message : "Não foi possível gerar o backup.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-4">
      <Button 
        onClick={handleExport} 
        disabled={isExporting || !session?.user}
        className="w-full"
        size="lg"
      >
        {isExporting ? (
          <>
            <Loader className="mr-2 h-4 w-4 animate-spin" />
            Exportando do Banco de Dados...
          </>
        ) : (
          <>
            <Database className="mr-2 h-4 w-4" />
            Backup Completo (Banco de Dados)
          </>
        )}
      </Button>

      {stats && (
        <div className="p-4 border rounded-lg bg-muted/50 space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400">
            <CheckCircle2 className="h-4 w-4" />
            Último backup realizado com sucesso
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>Contas: {stats.bankAccounts}</div>
            <div>Cartões: {stats.creditCards}</div>
            <div>Transações: {stats.transactions}</div>
            <div>Previsões: {stats.forecasts}</div>
            <div>Veículos: {stats.vehicles}</div>
            <div>Despesas: {stats.vehicleExpenses}</div>
            <div>Categorias: {stats.categories}</div>
            <div>Investimentos: {stats.investments}</div>
            <div>Metas: {stats.financialGoals}</div>
            <div>Manutenções: {stats.scheduledMaintenances}</div>
            <div>Reformas: {stats.renovations}</div>
            <div>Fornecedores: {stats.suppliers}</div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader, Database } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "next-auth/react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { InfoIcon } from "lucide-react";

export function PostgresBackupButton() {
  const { toast } = useToast();
  const { data: session } = useSession();
  const [isExporting, setIsExporting] = React.useState(false);
  const userRole = (session?.user as any)?.role;
  const isAdmin = userRole === 'admin';

  const handleExport = async () => {
    if (!session?.user) {
      toast({
        variant: "destructive",
        title: "Não autenticado",
        description: "Você precisa estar logado para fazer backup.",
      });
      return;
    }

    if (!isAdmin) {
      toast({
        variant: "destructive",
        title: "Acesso negado",
        description: "Apenas administradores podem fazer backup do PostgreSQL.",
      });
      return;
    }

    setIsExporting(true);

    try {
      const response = await fetch('/api/backup/postgres-export', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erro ao criar backup');
      }

      // Obter o blob do response
      const blob = await response.blob();
      
      // Criar URL para download
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      link.download = `postgres-backup-${timestamp}.dump`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast({
        title: "✅ Backup PostgreSQL Criado",
        description: "Backup do banco de dados exportado com sucesso.",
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

  if (!isAdmin) {
    return (
      <Alert>
        <InfoIcon className="h-4 w-4" />
        <AlertTitle>Backup PostgreSQL</AlertTitle>
        <AlertDescription>
          Apenas administradores podem fazer backup direto do PostgreSQL.
          Use o "Backup Completo (Banco de Dados)" acima.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <Button 
        onClick={handleExport} 
        disabled={isExporting}
        variant="outline"
        className="w-full"
        size="lg"
      >
        {isExporting ? (
          <>
            <Loader className="mr-2 h-4 w-4 animate-spin" />
            Exportando PostgreSQL...
          </>
        ) : (
          <>
            <Database className="mr-2 h-4 w-4" />
            Backup PostgreSQL (.dump)
          </>
        )}
      </Button>

      <Alert>
        <InfoIcon className="h-4 w-4" />
        <AlertTitle>Backup Técnico</AlertTitle>
        <AlertDescription className="text-xs">
          Formato nativo do PostgreSQL. Mais rápido para grandes volumes.
          Requer pg_restore para restaurar.
        </AlertDescription>
      </Alert>
    </div>
  );
}

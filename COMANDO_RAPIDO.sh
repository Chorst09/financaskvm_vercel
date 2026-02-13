#!/bin/bash
# Comando único para corrigir tudo
# Execute no servidor: ssh root@72.60.195.200

set -e
cd /root/financaskvm

echo "🚀 Corrigindo backup PostgreSQL e configurando subdomínio..."

# 1. Criar arquivo faltante
mkdir -p src/components/backup
cat > src/components/backup/postgres-backup-button.tsx << 'EOFILE'
"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Download, Loader, Database } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "next-auth/react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { InfoIcon } from "lucide-react";

export function PostgresBackupButton() {
  const { toast } = useToast();
  const { data: session } = useSession();
  const [isExporting, setIsExporting] = React.useState(false);
  const userRole = (session?.user as any)?.role;
  const isAdmin = userRole === 'admin';

  const handleExport = async () => {
    if (!session?.user) {
      toast({ variant: "destructive", title: "Não autenticado", description: "Você precisa estar logado para fazer backup." });
      return;
    }
    if (!isAdmin) {
      toast({ variant: "destructive", title: "Acesso negado", description: "Apenas administradores podem fazer backup do PostgreSQL." });
      return;
    }
    setIsExporting(true);
    try {
      const response = await fetch('/api/backup/postgres-export', { method: 'GET', headers: { 'Content-Type': 'application/json' } });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erro ao criar backup');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      link.download = `postgres-backup-${timestamp}.dump`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast({ title: "✅ Backup PostgreSQL Criado", description: "Backup do banco de dados exportado com sucesso." });
    } catch (error) {
      console.error("Export failed:", error);
      toast({ variant: "destructive", title: "Erro na Exportação", description: error instanceof Error ? error.message : "Não foi possível gerar o backup." });
    } finally {
      setIsExporting(false);
    }
  };

  if (!isAdmin) {
    return (
      <Alert>
        <InfoIcon className="h-4 w-4" />
        <AlertTitle>Backup PostgreSQL</AlertTitle>
        <AlertDescription>Apenas administradores podem fazer backup direto do PostgreSQL. Use o "Backup Completo (Banco de Dados)" acima.</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <Button onClick={handleExport} disabled={isExporting} variant="outline" className="w-full" size="lg">
        {isExporting ? (<><Loader className="mr-2 h-4 w-4 animate-spin" />Exportando PostgreSQL...</>) : (<><Database className="mr-2 h-4 w-4" />Backup PostgreSQL (.dump)</>)}
      </Button>
      <Alert>
        <InfoIcon className="h-4 w-4" />
        <AlertTitle>Backup Técnico</AlertTitle>
        <AlertDescription className="text-xs">Formato nativo do PostgreSQL. Mais rápido para grandes volumes. Requer pg_restore para restaurar.</AlertDescription>
      </Alert>
    </div>
  );
}
EOFILE

echo "✅ Arquivo postgres-backup-button.tsx criado"

# 2. Configurar Nginx
cat > /etc/nginx/sites-available/financas.chorstconsult.com.br << 'EOFILE'
server {
    listen 80;
    server_name financas.chorstconsult.com.br;
    access_log /var/log/nginx/financas.chorstconsult.access.log;
    error_log /var/log/nginx/financas.chorstconsult.error.log;
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOFILE

ln -sf /etc/nginx/sites-available/financas.chorstconsult.com.br /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
echo "✅ Nginx configurado"

# 3. Rebuild
rm -rf .next
npm install --silent
npm run build
pm2 restart financaskvm

echo ""
echo "=========================================="
echo "✅ CONCLUÍDO!"
echo "=========================================="
echo ""
echo "📋 PRÓXIMOS PASSOS:"
echo ""
echo "1. Configure DNS na KingHost:"
echo "   Tipo: A | Nome: financas | Valor: 72.60.195.200"
echo ""
echo "2. Após DNS propagar (5-30 min), instale SSL:"
echo "   certbot --nginx -d financas.chorstconsult.com.br"
echo ""
echo "3. Atualize NEXTAUTH_URL:"
echo "   nano /root/financaskvm/.env.production"
echo "   NEXTAUTH_URL=https://financas.chorstconsult.com.br"
echo "   pm2 restart financaskvm"
echo ""
echo "🌐 Acesse: http://72.60.195.200"
echo "🔐 Login: chorstconsult@gmail.com / Chorst@2025"
echo "📦 Backup PostgreSQL em: Configurações → Backup"
echo ""

#!/bin/bash

# Script para configurar subdomínio e corrigir backup PostgreSQL
# Servidor: 72.60.195.200
# Data: 2026-02-12

set -e

echo "🚀 Iniciando configuração..."
echo ""

# ============================================
# PARTE 1: Adicionar arquivo faltante
# ============================================

echo "📦 PARTE 1: Adicionando arquivo postgres-backup-button.tsx"
echo "=========================================================="

cat > /root/financaskvm/src/components/backup/postgres-backup-button.tsx << 'EOF'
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
EOF

echo "✅ Arquivo postgres-backup-button.tsx criado"
echo ""

# ============================================
# PARTE 2: Configurar Nginx para subdomínio
# ============================================

echo "🌐 PARTE 2: Configurando Nginx para financas.chorstconsult.com.br"
echo "=================================================================="

# Criar configuração do Nginx
cat > /etc/nginx/sites-available/financas.chorstconsult.com.br << 'EOF'
server {
    listen 80;
    server_name financas.chorstconsult.com.br;

    # Logs
    access_log /var/log/nginx/financas.chorstconsult.access.log;
    error_log /var/log/nginx/financas.chorstconsult.error.log;

    # Proxy para aplicação Next.js na porta 3000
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
        
        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    # WebSocket support para Next.js HMR
    location /_next/webpack-hmr {
        proxy_pass http://localhost:3000/_next/webpack-hmr;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
EOF

echo "✅ Configuração do Nginx criada"

# Ativar site (criar link simbólico)
if [ ! -L /etc/nginx/sites-enabled/financas.chorstconsult.com.br ]; then
    ln -s /etc/nginx/sites-available/financas.chorstconsult.com.br /etc/nginx/sites-enabled/
    echo "✅ Site ativado no Nginx"
else
    echo "ℹ️  Site já estava ativado"
fi

# Testar configuração do Nginx
echo ""
echo "🔍 Testando configuração do Nginx..."
nginx -t

if [ $? -eq 0 ]; then
    echo "✅ Configuração do Nginx válida"
    
    # Recarregar Nginx
    echo ""
    echo "🔄 Recarregando Nginx..."
    systemctl reload nginx
    echo "✅ Nginx recarregado"
else
    echo "❌ Erro na configuração do Nginx"
    exit 1
fi

# ============================================
# PARTE 3: Rebuild e restart da aplicação
# ============================================

echo ""
echo "🔨 PARTE 3: Rebuild da aplicação"
echo "================================="

cd /root/financaskvm

# Fazer backup do .env
cp .env.production .env.production.backup.$(date +%Y%m%d_%H%M%S)

# Limpar build anterior
rm -rf .next

# Instalar dependências
echo "📦 Instalando dependências..."
npm install

# Build
echo "🔨 Fazendo build..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build concluído com sucesso"
    
    # Reiniciar aplicação
    echo ""
    echo "🔄 Reiniciando aplicação..."
    pm2 restart financaskvm
    
    echo "✅ Aplicação reiniciada"
    echo ""
    pm2 list
else
    echo "❌ Erro no build"
    exit 1
fi

# ============================================
# PARTE 4: Instruções finais
# ============================================

echo ""
echo "=========================================="
echo "✅ CONFIGURAÇÃO CONCLUÍDA!"
echo "=========================================="
echo ""
echo "📋 PRÓXIMOS PASSOS:"
echo ""
echo "1️⃣  CONFIGURAR DNS (no painel da KingHost):"
echo "   - Tipo: A"
echo "   - Nome: financas"
echo "   - Valor: 72.60.195.200"
echo "   - TTL: 3600"
echo ""
echo "2️⃣  AGUARDAR PROPAGAÇÃO DNS (5-30 minutos)"
echo "   Testar com: ping financas.chorstconsult.com.br"
echo ""
echo "3️⃣  INSTALAR SSL (após DNS propagar):"
echo "   certbot --nginx -d financas.chorstconsult.com.br"
echo ""
echo "4️⃣  ATUALIZAR NEXTAUTH_URL:"
echo "   Editar: /root/financaskvm/.env.production"
echo "   NEXTAUTH_URL=https://financas.chorstconsult.com.br"
echo "   pm2 restart financaskvm"
echo ""
echo "=========================================="
echo "📊 STATUS ATUAL:"
echo "=========================================="
echo ""
echo "✅ Nginx configurado para financas.chorstconsult.com.br"
echo "✅ Proxy reverso: porta 80 → localhost:3000"
echo "✅ Arquivo postgres-backup-button.tsx adicionado"
echo "✅ Aplicação rebuilded e reiniciada"
echo ""
echo "🌐 URLs:"
echo "   - IP: http://72.60.195.200"
echo "   - Subdomínio: http://financas.chorstconsult.com.br (após DNS)"
echo ""
echo "🔐 Backup PostgreSQL:"
echo "   - Acesse: Configurações → Backup → Aba 'Banco de Dados'"
echo "   - Visível apenas para administradores"
echo ""
echo "=========================================="

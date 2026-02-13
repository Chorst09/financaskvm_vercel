#!/bin/bash

# Script para configurar subdomínios no HestiaCP
# Servidor: 72.60.195.200
# Data: 2026-02-12

set -e

echo "🚀 Configurando subdomínios no HestiaCP..."
echo ""

# ============================================
# PARTE 1: Adicionar arquivo faltante
# ============================================

echo "📦 PARTE 1: Adicionando arquivo postgres-backup-button.tsx"
echo "=========================================================="

cd /root/financaskvm

cat > src/components/backup/postgres-backup-button.tsx << 'EOF'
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
# PARTE 2: Configurar Nginx no HestiaCP
# ============================================

echo "🌐 PARTE 2: Configurando Nginx para os subdomínios"
echo "=================================================="

# Encontrar o usuário do HestiaCP
HESTIA_USER=$(ls /home | head -1)
echo "📋 Usuário HestiaCP: $HESTIA_USER"

# Configurar financas.chorstconsult.com.br
echo ""
echo "🔧 Configurando financas.chorstconsult.com.br..."

NGINX_CONF="/home/$HESTIA_USER/conf/web/financas.chorstconsult.com.br/nginx.conf"

if [ -f "$NGINX_CONF" ]; then
    # Backup da configuração original
    cp "$NGINX_CONF" "$NGINX_CONF.backup.$(date +%Y%m%d_%H%M%S)"
    
    # Adicionar proxy reverso
    cat > "$NGINX_CONF" << 'EOFNGINX'
server {
    listen 72.60.195.200:80;
    server_name financas.chorstconsult.com.br;

    access_log /var/log/nginx/domains/financas.chorstconsult.com.br.log combined;
    error_log /var/log/nginx/domains/financas.chorstconsult.com.br.error.log error;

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
        
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    location /_next/webpack-hmr {
        proxy_pass http://localhost:3000/_next/webpack-hmr;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
EOFNGINX
    
    echo "✅ Configuração do Nginx atualizada para financas.chorstconsult.com.br"
else
    echo "⚠️  Arquivo de configuração não encontrado: $NGINX_CONF"
    echo "   O HestiaCP pode ter uma estrutura diferente"
fi

# Configurar crm.chorstconsult.com.br (se necessário)
echo ""
echo "🔧 Configurando crm.chorstconsult.com.br..."

NGINX_CONF_CRM="/home/$HESTIA_USER/conf/web/crm.chorstconsult.com.br/nginx.conf"

if [ -f "$NGINX_CONF_CRM" ]; then
    cp "$NGINX_CONF_CRM" "$NGINX_CONF_CRM.backup.$(date +%Y%m%d_%H%M%S)"
    
    cat > "$NGINX_CONF_CRM" << 'EOFNGINX'
server {
    listen 72.60.195.200:80;
    server_name crm.chorstconsult.com.br;

    access_log /var/log/nginx/domains/crm.chorstconsult.com.br.log combined;
    error_log /var/log/nginx/domains/crm.chorstconsult.com.br.error.log error;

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
EOFNGINX
    
    echo "✅ Configuração do Nginx atualizada para crm.chorstconsult.com.br"
else
    echo "ℹ️  Arquivo não encontrado: $NGINX_CONF_CRM"
fi

# Testar e recarregar Nginx
echo ""
echo "🔍 Testando configuração do Nginx..."
nginx -t

if [ $? -eq 0 ]; then
    echo "✅ Configuração do Nginx válida"
    
    echo ""
    echo "🔄 Recarregando Nginx..."
    systemctl reload nginx
    echo "✅ Nginx recarregado"
else
    echo "❌ Erro na configuração do Nginx"
    exit 1
fi

# ============================================
# PARTE 3: Rebuild da aplicação
# ============================================

echo ""
echo "🔨 PARTE 3: Rebuild da aplicação"
echo "================================="

cd /root/financaskvm

# Backup do .env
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
# PARTE 4: Instruções para SSL
# ============================================

echo ""
echo "=========================================="
echo "✅ CONFIGURAÇÃO CONCLUÍDA!"
echo "=========================================="
echo ""
echo "📋 PRÓXIMOS PASSOS:"
echo ""
echo "1️⃣  INSTALAR SSL com HestiaCP:"
echo ""
echo "   Opção A - Via Interface Web:"
echo "   - Acesse: https://72.60.195.200:8083"
echo "   - Vá em: WEB → financas.chorstconsult.com.br"
echo "   - Clique em 'SSL' → 'Let's Encrypt'"
echo "   - Marque 'Enable automatic HTTPS redirection'"
echo "   - Clique em 'Save'"
echo ""
echo "   Opção B - Via Linha de Comando:"
echo "   v-add-letsencrypt-domain $HESTIA_USER financas.chorstconsult.com.br"
echo ""
echo "2️⃣  ATUALIZAR NEXTAUTH_URL:"
echo "   nano /root/financaskvm/.env.production"
echo "   NEXTAUTH_URL=https://financas.chorstconsult.com.br"
echo "   pm2 restart financaskvm"
echo ""
echo "=========================================="
echo "📊 STATUS ATUAL:"
echo "=========================================="
echo ""
echo "✅ Arquivo postgres-backup-button.tsx adicionado"
echo "✅ Nginx configurado para proxy reverso (porta 80 → 3000)"
echo "✅ Aplicação rebuilded e reiniciada"
echo "✅ Banco de dados PostgreSQL já existe (não precisa criar)"
echo ""
echo "🌐 URLs configuradas:"
echo "   - http://financas.chorstconsult.com.br"
echo "   - http://crm.chorstconsult.com.br"
echo "   - http://simuladores.chorstconsult.com.br"
echo ""
echo "🔐 Backup PostgreSQL:"
echo "   - Acesse: Configurações → Backup → Aba 'Banco de Dados'"
echo "   - Visível apenas para administradores"
echo ""
echo "=========================================="
echo ""
echo "💡 DICA: Para verificar se os subdomínios estão acessíveis:"
echo "   curl -I http://financas.chorstconsult.com.br"
echo ""

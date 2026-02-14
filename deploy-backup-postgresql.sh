#!/bin/bash

# Script de Deploy - Backup PostgreSQL
# Servidor: 72.60.195.200
# Data: 2026-02-13

set -e

echo "🚀 Iniciando deploy do Backup PostgreSQL..."
echo ""

# ============================================
# PARTE 1: Verificar conexão
# ============================================

echo "📡 Verificando conexão com o servidor..."
if ! ssh -o ConnectTimeout=5 root@72.60.195.200 "echo 'Conectado'" > /dev/null 2>&1; then
    echo "❌ Erro: Não foi possível conectar ao servidor"
    echo "   Verifique se você tem acesso SSH"
    exit 1
fi
echo "✅ Conexão OK"
echo ""

# ============================================
# PARTE 2: Deploy no servidor
# ============================================

echo "📦 Fazendo deploy no servidor..."

ssh root@72.60.195.200 << 'ENDSSH'
set -e

echo "📂 Entrando no diretório..."
cd /root/financaskvm

echo "💾 Fazendo backup do .env..."
cp .env.production .env.production.backup.$(date +%Y%m%d_%H%M%S)

echo "📥 Puxando código atualizado..."
git pull origin main

echo "📦 Instalando dependências..."
npm install --silent

echo "🔨 Fazendo build..."
rm -rf .next
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build concluído com sucesso"
    
    echo "🔄 Reiniciando aplicação..."
    pm2 restart financaskvm
    
    echo "✅ Aplicação reiniciada"
    echo ""
    
    echo "📊 Status:"
    pm2 list
    
    echo ""
    echo "=========================================="
    echo "✅ DEPLOY CONCLUÍDO COM SUCESSO!"
    echo "=========================================="
    echo ""
    echo "🌐 Acesse: http://72.60.195.200"
    echo "🔐 Login: chorstconsult@gmail.com"
    echo "📦 Backup PostgreSQL em: Configurações → Backup"
    echo ""
else
    echo "❌ Erro no build"
    npm run build 2>&1 | tail -20
    exit 1
fi
ENDSSH

echo ""
echo "🎉 Deploy finalizado!"
echo ""
echo "📋 Próximos passos:"
echo "1. Acesse: http://72.60.195.200"
echo "2. Faça login e vá em: Configurações → Backup"
echo "3. Verifique se o botão 'Backup PostgreSQL (.dump)' aparece"
echo "4. Aguarde DNS propagar para acessar: http://financas.chorstconsult.com.br"
echo "5. Instale SSL após DNS propagar"
echo ""

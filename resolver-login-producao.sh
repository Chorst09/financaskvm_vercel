#!/bin/bash

# =================================================================
# SCRIPT PARA RESOLVER PROBLEMAS DE LOGIN EM PRODUÇÃO
# =================================================================
# Este script diagnostica e corrige as causas mais comuns de falhas
# de login no ambiente de produção.
#
# O que ele faz:
# 1. Verifica se a aplicação e o banco de dados estão no ar.
# 2. Valida e corrige a variável 'NEXTAUTH_URL' no .env.production.
# 3. Garante que existem usuários no banco, rodando o seed se necessário.
# 4. Reinicia a aplicação para aplicar as correções.
# 5. Exibe um relatório final com o status e credenciais.
# =================================================================

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🩺 RESOLVENDO PROBLEMA DE LOGIN EM PRODUÇÃO"
echo "═══════════════════════════════════════════════════════"
echo ""

ssh root@72.60.195.200 << 'EOF'
set -e

APP_DIR="/root/financaskvm"
DB_PASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"
CORRECT_NEXTAUTH_URL="https://financaskvm.72.60.195.200.sslip.io"

cd "$APP_DIR"

echo "--- ETAPA 1: Diagnóstico Inicial ---"

# 1.1 Verificar Banco de Dados
echo "Verificando serviço PostgreSQL..."
if ! systemctl is-active --quiet postgresql; then
    echo "⚠️  PostgreSQL está parado. Tentando iniciar..."
    systemctl start postgresql
    sleep 2
fi

if PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT 1" > /dev/null 2>&1; then
    echo "✅ Conexão com o banco de dados bem-sucedida."
else
    echo "❌ ERRO CRÍTICO: Não foi possível conectar ao banco de dados."
    exit 1
fi

# 1.2 Verificar Aplicação
echo "Verificando status da aplicação (PM2)..."
if ! pm2 list | grep -q "financaskvm"; then
    echo "❌ ERRO CRÍTICO: Aplicação 'financaskvm' não encontrada no PM2."
    exit 1
fi
echo "✅ Aplicação encontrada no PM2."
echo ""


echo "--- ETAPA 2: Aplicando Correções ---"

# 2.1 Corrigir NEXTAUTH_URL
echo "Verificando NEXTAUTH_URL em .env.production..."
if [ -f ".env.production" ] && grep -q "NEXTAUTH_URL=$CORRECT_NEXTAUTH_URL" .env.production; then
    echo "✅ NEXTAUTH_URL já está correto."
else
    echo "⚠️  NEXTAUTH_URL está incorreto ou ausente. Corrigindo..."
    # Faz backup do .env antigo
    cp .env.production .env.production.bak.$(date +%s)
    # Remove a linha antiga e adiciona a correta no topo
    sed -i '/NEXTAUTH_URL/d' .env.production
    echo "NEXTAUTH_URL=$CORRECT_NEXTAUTH_URL" | cat - .env.production > temp && mv temp .env.production
    echo "✅ .env.production corrigido. Reiniciando a aplicação para aplicar..."
    pm2 restart financaskvm
    sleep 5
fi

# 2.2 Verificar e popular usuários (se necessário)
echo "Verificando usuários no banco de dados..."
USER_COUNT=$(PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -t -c "SELECT COUNT(*) FROM \"User\";" 2>/dev/null | xargs)

if [ "$USER_COUNT" -eq 0 ]; then
    echo "⚠️  Nenhum usuário encontrado. Populando o banco com dados iniciais (seed)..."
    npx prisma db seed
    echo "✅ Banco de dados populado. Reiniciando a aplicação..."
    pm2 restart financaskvm
    sleep 5
else
    echo "✅ Usuários já existem no banco de dados ($USER_COUNT encontrados)."
fi
echo ""


echo "--- ETAPA 3: Verificação Final ---"
echo "Garantindo que a aplicação está online..."
pm2 restart financaskvm # Um restart final para garantir
sleep 5

echo "Status final da aplicação:"
pm2 list

echo ""
echo "═══════════════════════════════════════════════════════"
echo "✅ CORREÇÃO APLICADA COM SUCESSO!"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "O problema de login deve estar resolvido. Por favor, teste usando as informações abaixo:"
echo ""
echo "🌐 URL de Acesso (use esta):"
echo "   $CORRECT_NEXTAUTH_URL"
echo ""
echo "🔑 Credenciais de Teste:"
echo "   Email: chorstconsult@gmail.com"
echo "   Senha: Chorst@2025"
echo ""
echo "💡 Dica: Limpe o cache do seu navegador antes de tentar fazer o login novamente."
echo ""

EOF

echo ""
echo "✅ Operação finalizada."
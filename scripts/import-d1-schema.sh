#!/bin/bash

# Script para importar schema no Cloudflare D1
# Uso: bash SCRIPTS/import-d1-schema.sh

set -e

echo "🚀 Importando schema no Cloudflare D1..."
echo ""

# Verificar se wrangler está instalado
if ! command -v wrangler &> /dev/null; then
    echo "❌ Wrangler CLI não está instalado"
    echo "Instale com: npm install -g wrangler"
    exit 1
fi

# Verificar se arquivo SQL existe
if [ ! -f "SCRIPTS/create-d1-schema.sql" ]; then
    echo "❌ Arquivo SCRIPTS/create-d1-schema.sql não encontrado"
    exit 1
fi

echo "📝 Executando schema SQL..."
echo ""

# Executar schema
wrangler d1 execute financas-zen --file=SCRIPTS/create-d1-schema.sql --remote

echo ""
echo "✅ Schema importado com sucesso!"
echo ""
echo "📋 Próximos passos:"
echo "1. Verifique as tabelas: bash SCRIPTS/check-d1-tables.sh"
echo "2. Migre dados do PostgreSQL"
echo "3. Adapte o código para usar D1"
echo ""

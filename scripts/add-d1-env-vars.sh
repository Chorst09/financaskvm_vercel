#!/bin/bash

# Script para adicionar variáveis D1 no Vercel
# Uso: bash SCRIPTS/add-d1-env-vars.sh

set -e

echo "🔧 Configurando variáveis D1 no Vercel..."

# Verificar se Vercel CLI está instalado
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI não está instalado"
    echo "Instale com: npm install -g vercel"
    exit 1
fi

# Credenciais
ACCOUNT_ID="9359b3ca25a0035c211a8cbf3f76b851"
DATABASE_ID="1505c883-afa9-4c29-a00f-f9760e80b6ce"
API_TOKEN="W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK"

echo ""
echo "📝 Adicionando variáveis de ambiente..."
echo ""

# Adicionar CLOUDFLARE_ACCOUNT_ID
echo "1️⃣  Adicionando CLOUDFLARE_ACCOUNT_ID..."
vercel env add CLOUDFLARE_ACCOUNT_ID << EOF
$ACCOUNT_ID
EOF

# Adicionar CLOUDFLARE_D1_DATABASE_ID
echo "2️⃣  Adicionando CLOUDFLARE_D1_DATABASE_ID..."
vercel env add CLOUDFLARE_D1_DATABASE_ID << EOF
$DATABASE_ID
EOF

# Adicionar CLOUDFLARE_D1_API_TOKEN
echo "3️⃣  Adicionando CLOUDFLARE_D1_API_TOKEN..."
vercel env add CLOUDFLARE_D1_API_TOKEN << EOF
$API_TOKEN
EOF

echo ""
echo "✅ Variáveis adicionadas com sucesso!"
echo ""
echo "📋 Próximos passos:"
echo "1. Verifique em: https://vercel.com/dashboard"
echo "2. Settings → Environment Variables"
echo "3. Confirme que as 3 variáveis estão lá"
echo "4. Redeploy: git push"
echo ""

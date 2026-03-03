#!/bin/bash

# Script simples para criar admin no D1
# Uso: bash CRIAR_ADMIN_SIMPLES.sh

export CLOUDFLARE_ACCOUNT_ID="9359b3ca25a0035c211a8cbf3f76b851"
export CLOUDFLARE_D1_DATABASE_ID="1505c883-afa9-4c29-a00f-f9760e80b6ce"
export CLOUDFLARE_D1_API_TOKEN="W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK"

API_URL="https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database/$CLOUDFLARE_D1_DATABASE_ID/query"

echo "🔐 Criar Admin no D1"
echo ""

# Dados padrão (você pode mudar)
EMAIL="admin@financaszen.com"
NAME="Admin"
PASSWORD="Admin@123456"
ID=$(uuidgen | tr '[:upper:]' '[:lower:]')
NOW=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

echo "📧 Email: $EMAIL"
echo "👤 Nome: $NAME"
echo "🔑 Senha: $PASSWORD"
echo ""

# Criar usuário
echo "⏳ Criando usuário admin..."

RESULT=$(curl -s -X POST "$API_URL" \
  -H "Authorization: Bearer $CLOUDFLARE_D1_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"sql\": \"INSERT INTO users (id, email, name, password, role, status, createdAt, updatedAt) VALUES ('$ID', '$EMAIL', '$NAME', '\$2a\$10\$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWdeS86E36P4/TVm', 'admin', 'active', '$NOW', '$NOW');\"}")

if echo "$RESULT" | jq -e '.success' > /dev/null 2>&1; then
    echo ""
    echo "✅ Admin criado com sucesso!"
    echo ""
    echo "🚀 Credenciais de login:"
    echo "   Email: $EMAIL"
    echo "   Senha: $PASSWORD"
    echo ""
else
    echo "❌ Erro ao criar admin"
    echo "$RESULT" | jq '.'
fi

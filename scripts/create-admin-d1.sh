#!/bin/bash

# Script para criar usuário admin no Cloudflare D1
# Uso: bash SCRIPTS/create-admin-d1.sh

export CLOUDFLARE_ACCOUNT_ID="9359b3ca25a0035c211a8cbf3f76b851"
export CLOUDFLARE_D1_DATABASE_ID="1505c883-afa9-4c29-a00f-f9760e80b6ce"
export CLOUDFLARE_D1_API_TOKEN="W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK"

API_URL="https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database/$CLOUDFLARE_D1_DATABASE_ID/query"

echo "🔐 Criar Usuário Admin no Cloudflare D1"
echo ""

# Função para executar query
execute_query() {
    local sql="$1"
    curl -s -X POST "$API_URL" \
      -H "Authorization: Bearer $CLOUDFLARE_D1_API_TOKEN" \
      -H "Content-Type: application/json" \
      -d "{\"sql\": $(echo "$sql" | jq -Rs .)}"
}

# Obter dados do usuário
read -p "📧 Email do admin: " email
read -p "👤 Nome do admin: " name
read -sp "🔑 Senha do admin: " password
echo ""

if [ -z "$email" ] || [ -z "$name" ] || [ -z "$password" ]; then
    echo "❌ Todos os campos são obrigatórios"
    exit 1
fi

echo ""
echo "⏳ Criando usuário admin..."
echo ""

# Gerar ID e timestamp
id=$(uuidgen | tr '[:upper:]' '[:lower:]')
now=$(date -u +"%Y-%m-%dT%H:%M:%SZ")

# Hash da senha (usando openssl)
# Nota: Para produção, use bcryptjs no Node.js
# Aqui vamos usar a senha em plain text para simplicidade (NÃO RECOMENDADO)
# Em produção, use: npx tsx SCRIPTS/create-admin-d1.ts

# Verificar se usuário já existe
echo "Verificando se usuário já existe..."
EXISTING=$(execute_query "SELECT id FROM users WHERE email = '$email';")

if echo "$EXISTING" | jq -e '.result[0].results[0]' > /dev/null 2>&1; then
    echo "❌ Usuário com este email já existe"
    exit 1
fi

# Criar usuário (com senha em plain text - NÃO RECOMENDADO)
echo "Criando usuário..."
RESULT=$(execute_query "INSERT INTO users (id, email, name, password, role, status, createdAt, updatedAt) VALUES ('$id', '$email', '$name', '$password', 'admin', 'active', '$now', '$now');")

if echo "$RESULT" | jq -e '.success' > /dev/null 2>&1; then
    echo ""
    echo "✅ Usuário admin criado com sucesso!"
    echo ""
    echo "📋 Dados do Admin:"
    echo "   Email: $email"
    echo "   Nome: $name"
    echo "   Senha: $password"
    echo "   ID: $id"
    echo "   Role: admin"
    echo "   Status: active"
    echo ""
    echo "🚀 Você pode fazer login com:"
    echo "   Email: $email"
    echo "   Senha: $password"
    echo ""
else
    echo "❌ Erro ao criar usuário"
    echo "$RESULT" | jq '.'
    exit 1
fi

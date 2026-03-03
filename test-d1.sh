#!/bin/bash

# Carregar variáveis
export CLOUDFLARE_ACCOUNT_ID="9359b3ca25a0035c211a8cbf3f76b851"
export CLOUDFLARE_D1_DATABASE_ID="1505c883-afa9-4c29-a00f-f9760e80b6ce"
export CLOUDFLARE_D1_API_TOKEN="W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK"

echo "🔗 Testando conexão D1..."
echo ""

# Testar conexão
curl -s -X POST "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database/$CLOUDFLARE_D1_DATABASE_ID/query" \
  -H "Authorization: Bearer $CLOUDFLARE_D1_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT 1 as test;"}' | jq '.'

echo ""
echo "📋 Listando tabelas..."
echo ""

# Listar tabelas
curl -s -X POST "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database/$CLOUDFLARE_D1_DATABASE_ID/query" \
  -H "Authorization: Bearer $CLOUDFLARE_D1_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT name FROM sqlite_master WHERE type='"'"'table'"'"' ORDER BY name;"}' | jq '.result[0].results'


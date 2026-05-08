#!/bin/bash

# Script para verificar tabelas no Cloudflare D1
# Uso: bash SCRIPTS/check-d1-tables.sh

export CLOUDFLARE_ACCOUNT_ID="9359b3ca25a0035c211a8cbf3f76b851"
export CLOUDFLARE_D1_DATABASE_ID="1505c883-afa9-4c29-a00f-f9760e80b6ce"
export CLOUDFLARE_D1_API_TOKEN="W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK"

echo "📋 Verificando tabelas no D1..."
echo ""

# Listar tabelas
TABLES=$(curl -s -X POST "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database/$CLOUDFLARE_D1_DATABASE_ID/query" \
  -H "Authorization: Bearer $CLOUDFLARE_D1_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT name FROM sqlite_master WHERE type='"'"'table'"'"' AND name NOT LIKE '"'"'_cf_%'"'"' ORDER BY name;"}' | jq -r '.result[0].results[] | .name')

TABLE_COUNT=$(echo "$TABLES" | grep -c . || echo 0)

if [ "$TABLE_COUNT" -eq 0 ]; then
    echo "❌ Nenhuma tabela encontrada"
    echo ""
    echo "Execute o schema com:"
    echo "  bash SCRIPTS/import-d1-schema.sh"
    exit 1
fi

echo "✅ $TABLE_COUNT tabelas encontradas:"
echo ""

# Listar cada tabela com contagem de registros
echo "$TABLES" | while read table; do
    COUNT=$(curl -s -X POST "https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database/$CLOUDFLARE_D1_DATABASE_ID/query" \
      -H "Authorization: Bearer $CLOUDFLARE_D1_API_TOKEN" \
      -H "Content-Type: application/json" \
      -d "{\"sql\": \"SELECT COUNT(*) as count FROM $table;\"}" | jq -r '.result[0].results[0].count')
    
    printf "  %-40s %s registros\n" "• $table" "$COUNT"
done

echo ""
echo "✅ Verificação concluída!"

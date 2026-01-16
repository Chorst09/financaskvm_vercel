#!/bin/bash

# Script para testar o cron job de verificação de licenças

echo "🔍 Testando Cron Job de Licenças..."
echo ""

# Tentar sem autenticação (vai retornar 401 mas confirma que está funcionando)
echo "1️⃣ Teste sem autenticação (esperado: 401 Unauthorized):"
curl -X GET https://financaszen.com.br/api/cron/check-licenses
echo ""
echo ""

# Se você tiver o CRON_SECRET, descomente e use:
# echo "2️⃣ Teste com autenticação:"
# curl -X GET \
#   -H "Authorization: Bearer SEU_CRON_SECRET_AQUI" \
#   https://financaszen.com.br/api/cron/check-licenses

echo "✅ Teste concluído!"
echo ""
echo "📝 Notas:"
echo "- Se retornou 401, o endpoint está funcionando corretamente"
echo "- Para testar com sucesso, você precisa do CRON_SECRET configurado no Vercel"
echo "- O cron roda automaticamente todos os dias às 9h UTC"

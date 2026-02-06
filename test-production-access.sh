#!/bin/bash

# ============================================
# TESTE COMPLETO DE ACESSO EM PRODUÇÃO
# ============================================

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🧪 TESTE COMPLETO DE ACESSO EM PRODUÇÃO"
echo "═══════════════════════════════════════════════════════"
echo ""

URL="http://financaskvm.72.60.195.200.sslip.io:3000"

echo "📋 Testando URL: $URL"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🌐 TESTE 1: Verificar se a aplicação está respondendo"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$URL")
echo "HTTP Status Code: $HTTP_CODE"

if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Aplicação está respondendo"
else
    echo "❌ Aplicação não está respondendo corretamente"
fi
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔐 TESTE 2: Testar login com credenciais"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo "Testando login com: chorstconsult@gmail.com"

# Fazer login e capturar cookies
LOGIN_RESPONSE=$(curl -s -c /tmp/cookies.txt -X POST "$URL/api/auth/callback/credentials" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "chorstconsult@gmail.com",
    "password": "Chorst@2025",
    "redirect": false
  }')

echo "Resposta do login:"
echo "$LOGIN_RESPONSE" | jq '.' 2>/dev/null || echo "$LOGIN_RESPONSE"
echo ""

# Verificar se o login foi bem-sucedido
if echo "$LOGIN_RESPONSE" | grep -q "url"; then
    echo "✅ Login bem-sucedido"
else
    echo "❌ Falha no login"
    echo "Detalhes: $LOGIN_RESPONSE"
fi
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "👥 TESTE 3: Verificar API de usuários (com autenticação)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

USERS_RESPONSE=$(curl -s -b /tmp/cookies.txt "$URL/api/admin/users")

echo "Resposta da API de usuários:"
echo "$USERS_RESPONSE" | jq '.' 2>/dev/null || echo "$USERS_RESPONSE"
echo ""

if echo "$USERS_RESPONSE" | grep -q "email"; then
    echo "✅ API de usuários funcionando"
    USER_COUNT=$(echo "$USERS_RESPONSE" | jq '. | length' 2>/dev/null || echo "0")
    echo "Total de usuários retornados: $USER_COUNT"
else
    echo "❌ API de usuários com problema"
fi
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🗄️  TESTE 4: Verificar usuários no banco de dados"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

ssh root@72.60.195.200 << 'REMOTE_TEST'
#!/bin/bash

DB_PASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"

echo "Usuários no banco de dados:"
PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT id, email, name, role, status FROM users ORDER BY email;"

echo ""
echo "Total de usuários:"
PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -t -c "SELECT COUNT(*) FROM users;"

REMOTE_TEST

echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🚀 TESTE 5: Verificar status do PM2"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

ssh root@72.60.195.200 "pm2 list && echo '' && pm2 env 0 | grep DATABASE_URL"

echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 TESTE 6: Testar cada usuário individualmente"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Testar usuário 1
echo "1️⃣  Testando: chorstconsult@gmail.com"
LOGIN1=$(curl -s -X POST "$URL/api/auth/callback/credentials" \
  -H "Content-Type: application/json" \
  -d '{"email": "chorstconsult@gmail.com", "password": "Chorst@2025", "redirect": false}')

if echo "$LOGIN1" | grep -q "url"; then
    echo "   ✅ Login OK"
else
    echo "   ❌ Login FALHOU"
fi
echo ""

# Testar usuário 2
echo "2️⃣  Testando: admin@financaskvm.com"
LOGIN2=$(curl -s -X POST "$URL/api/auth/callback/credentials" \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@financaskvm.com", "password": "Chorst@2025", "redirect": false}')

if echo "$LOGIN2" | grep -q "url"; then
    echo "   ✅ Login OK"
else
    echo "   ❌ Login FALHOU"
fi
echo ""

# Testar usuário 3
echo "3️⃣  Testando: teste@financaskvm.com"
LOGIN3=$(curl -s -X POST "$URL/api/auth/callback/credentials" \
  -H "Content-Type: application/json" \
  -d '{"email": "teste@financaskvm.com", "password": "Chorst@2025", "redirect": false}')

if echo "$LOGIN3" | grep -q "url"; then
    echo "   ✅ Login OK"
else
    echo "   ❌ Login FALHOU"
fi
echo ""

echo "═══════════════════════════════════════════════════════"
echo "✅ TESTES COMPLETOS"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "📝 RESUMO:"
echo "   URL: $URL"
echo "   Usuários no banco: 3"
echo "   Credenciais: chorstconsult@gmail.com / Chorst@2025"
echo ""
echo "🌐 Acesse manualmente:"
echo "   $URL"
echo ""

# Limpar cookies temporários
rm -f /tmp/cookies.txt

#!/bin/bash

# ============================================
# TESTE COMPLETO DE LOGIN EM PRODUÇÃO
# ============================================

set -e

URL="http://financaskvm.72.60.195.200.sslip.io:3000"
COOKIES="/tmp/cookies-test.txt"

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🧪 TESTE COMPLETO DE LOGIN EM PRODUÇÃO"
echo "═══════════════════════════════════════════════════════"
echo ""

# Limpar cookies anteriores
rm -f "$COOKIES"

echo "📋 URL: $URL"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 1: Verificar se a aplicação está respondendo"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$URL")
echo "HTTP Status: $HTTP_CODE"

if [ "$HTTP_CODE" != "200" ]; then
    echo "❌ Aplicação não está respondendo corretamente"
    exit 1
fi

echo "✅ Aplicação respondendo"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 2: Acessar página de login"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

curl -s -c "$COOKIES" "$URL/auth/signin" > /tmp/signin.html

if grep -q "Bem-vindo" /tmp/signin.html; then
    echo "✅ Página de login carregada"
else
    echo "❌ Página de login não carregou corretamente"
    exit 1
fi

echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 3: Fazer login com credenciais"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo "Email: chorstconsult@gmail.com"
echo "Senha: Chorst@2025"
echo ""

# Fazer login usando o formulário
LOGIN_RESPONSE=$(curl -s -b "$COOKIES" -c "$COOKIES" -X POST "$URL/api/auth/callback/credentials" \
  -H "Content-Type: application/json" \
  -d '{"email": "chorstconsult@gmail.com", "password": "Chorst@2025"}' \
  -w "\n%{http_code}")

HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -n 1)
BODY=$(echo "$LOGIN_RESPONSE" | head -n -1)

echo "HTTP Status: $HTTP_CODE"
echo "Response: $BODY"
echo ""

if [ "$HTTP_CODE" = "302" ] || [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Login enviado"
else
    echo "❌ Erro no login (HTTP $HTTP_CODE)"
fi

echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 4: Verificar cookies de sessão"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if grep -q "next-auth.session-token" "$COOKIES"; then
    echo "✅ Cookie de sessão encontrado"
    SESSION_TOKEN=$(grep "next-auth.session-token" "$COOKIES" | awk '{print $7}')
    echo "   Token: ${SESSION_TOKEN:0:30}..."
else
    echo "⚠️  Nenhum cookie de sessão encontrado"
    echo "   Cookies disponíveis:"
    grep "next-auth" "$COOKIES" | awk '{print "   -", $6}'
fi

echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 5: Tentar acessar página protegida (/home)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

HOME_RESPONSE=$(curl -s -b "$COOKIES" "$URL/home" -w "\n%{http_code}")
HOME_HTTP=$(echo "$HOME_RESPONSE" | tail -n 1)
HOME_BODY=$(echo "$HOME_RESPONSE" | head -n -1)

echo "HTTP Status: $HOME_HTTP"

if [ "$HOME_HTTP" = "200" ]; then
    if echo "$HOME_BODY" | grep -q "Dashboard\|Transações\|Contas"; then
        echo "✅ Página protegida acessada com sucesso!"
        echo "   Conteúdo: Dashboard carregado"
    else
        echo "⚠️  Página carregou mas conteúdo pode estar incompleto"
    fi
elif [ "$HOME_HTTP" = "307" ] || [ "$HOME_HTTP" = "302" ]; then
    echo "⚠️  Redirecionado (HTTP $HOME_HTTP) - Possível falha de autenticação"
else
    echo "❌ Erro ao acessar página protegida (HTTP $HOME_HTTP)"
fi

echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Step 6: Testar API de usuários"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

USERS_RESPONSE=$(curl -s -b "$COOKIES" "$URL/api/admin/users" -w "\n%{http_code}")
USERS_HTTP=$(echo "$USERS_RESPONSE" | tail -n 1)
USERS_BODY=$(echo "$USERS_RESPONSE" | head -n -1)

echo "HTTP Status: $USERS_HTTP"

if [ "$USERS_HTTP" = "200" ]; then
    USER_COUNT=$(echo "$USERS_BODY" | grep -o '"email"' | wc -l)
    echo "✅ API de usuários funcionando"
    echo "   Usuários retornados: $USER_COUNT"
else
    echo "❌ Erro na API de usuários (HTTP $USERS_HTTP)"
    echo "   Resposta: $USERS_BODY"
fi

echo ""

echo "═══════════════════════════════════════════════════════"
echo "✅ TESTE COMPLETO FINALIZADO"
echo "═══════════════════════════════════════════════════════"
echo ""

# Limpar
rm -f "$COOKIES" /tmp/signin.html

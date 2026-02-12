#!/bin/bash

echo "🚀 Iniciando servidor e testando correções de login"
echo "=================================================="

# Verificar se o Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não está instalado"
    exit 1
fi

echo "1. 📦 Instalando dependências..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Erro ao instalar dependências"
    exit 1
fi

echo "2. 🔨 Gerando cliente Prisma..."
npx prisma generate

if [ $? -ne 0 ]; then
    echo "❌ Erro ao gerar cliente Prisma"
    exit 1
fi

echo "3. 🗄️  Verificando banco de dados..."
npx prisma db push --force

if [ $? -ne 0 ]; then
    echo "❌ Erro ao atualizar banco de dados"
    exit 1
fi

echo "4. 🏗️  Construindo aplicação..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Erro ao construir aplicação"
    exit 1
fi

echo "5. 🚀 Iniciando servidor em background..."
# Iniciar servidor em background
npm start &
SERVER_PID=$!

# Aguardar servidor iniciar
echo "⏳ Aguardando servidor iniciar (15 segundos)..."
sleep 15

echo "6. 🧪 Testando servidor..."
# Testar endpoint de saúde
HEALTH_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/health || echo "000")

if [ "$HEALTH_RESPONSE" = "200" ]; then
    echo "✅ Servidor respondendo (status: $HEALTH_RESPONSE)"
else
    echo "❌ Servidor não responde (status: $HEALTH_RESPONSE)"
    echo "💡 Tentando obter mais informações..."
    curl -v http://localhost:3000/api/health || echo "Falha completa"
fi

echo ""
echo "7. 🔍 Testando configuração NextAuth..."
echo "   a) Verificando NEXTAUTH_URL:"
grep NEXTAUTH_URL .env.production

echo ""
echo "   b) Verificando cookie secure:"
grep -A2 "cookies:" src/lib/auth.ts | grep secure

echo ""
echo "   c) Testando endpoint de sessão:"
SESSION_RESPONSE=$(curl -s http://localhost:3000/api/auth/session || echo "ERRO")
echo "   Sessão: $SESSION_RESPONSE"

echo ""
echo "8. 🎯 Testando login manualmente:"
echo "   Para testar o login:"
echo "   1. Acesse: http://localhost:3000/auth/signin"
echo "   2. Use as credenciais:"
echo "      Email: admin@financas.com"
echo "      Senha: [verificar no banco]"
echo "   3. Verifique se:"
echo "      - Login é bem-sucedido"
echo "      - É redirecionado para /dashboard"
echo "      - Cookie 'next-auth.session-token' é criado"

echo ""
echo "9. 📋 Verificando problemas comuns:"
echo "   a) Cookie secure deve ser false para HTTP"
echo "   b) NEXTAUTH_URL deve ser http://localhost:3000 para desenvolvimento"
echo "   c) Banco deve ter usuários com status 'active'"
echo "   d) NextAuth secret deve estar configurado"

echo ""
echo "10. 🔧 Comandos para debug:"
echo "    # Ver logs do servidor"
echo "    tail -f npm.log 2>/dev/null || echo 'Sem logs'"
echo ""
echo "    # Testar endpoints"
echo "    curl -v http://localhost:3000/api/auth/providers"
echo "    curl -v http://localhost:3000/api/auth/csrf"
echo "    curl -v http://localhost:3000/api/debug-auth?token=debug-financas-zen-2025"
echo ""
echo "    # Verificar usuários no banco"
echo "    node -e \"const {PrismaClient} = require('@prisma/client'); const p = new PrismaClient(); p.user.findMany({take: 3}).then(users => { console.log(users.map(u => ({email: u.email, status: u.status}))); p.\$disconnect(); });\""

echo ""
echo "11. 🛑 Para parar o servidor:"
echo "    kill $SERVER_PID 2>/dev/null || echo 'Servidor já parado'"

echo ""
echo "=================================================="
echo "✅ Script concluído. Servidor rodando em: http://localhost:3000"
echo "   PID do servidor: $SERVER_PID"

# Manter script rodando para manter servidor ativo
wait $SERVER_PID
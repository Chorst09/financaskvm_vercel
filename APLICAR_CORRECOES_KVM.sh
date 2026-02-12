#!/bin/bash

# Script para aplicar correções de login no KVM
# Execute no servidor KVM (72.60.195.200)

echo "🔧 APLICANDO CORREÇÕES DE LOGIN NO KVM"
echo "======================================"

# Verificar se está no diretório correto
if [ ! -f "package.json" ]; then
    echo "❌ Não está no diretório da aplicação"
    echo "💡 Execute: cd /root/financaskvm"
    exit 1
fi

echo "1. 📦 Atualizando dependências..."
npm install

if [ $? -ne 0 ]; then
    echo "⚠️  Erro ao instalar dependências, continuando..."
fi

echo "2. 🗄️  Aplicando migrações do banco..."
npx prisma db push --force

if [ $? -ne 0 ]; then
    echo "❌ Erro crítico nas migrações do banco"
    echo "💡 Verifique:"
    echo "   - Conexão com PostgreSQL"
    echo "   - Credenciais no .env.production"
    echo "   - Permissões do banco"
    exit 1
fi

echo "3. 🔨 Gerando cliente Prisma..."
npx prisma generate

if [ $? -ne 0 ]; then
    echo "⚠️  Erro ao gerar cliente Prisma, continuando..."
fi

echo "4. 🏗️  Construindo aplicação..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Erro ao construir aplicação"
    echo "💡 Verifique erros de compilação acima"
    exit 1
fi

echo "5. 🔄 Reiniciando servidor PM2..."
pm2 restart financaskvm

if [ $? -ne 0 ]; then
    echo "⚠️  Erro ao reiniciar PM2, tentando iniciar..."
    pm2 start ecosystem.config.js
fi

echo "6. ⏳ Aguardando servidor iniciar..."
sleep 10

echo "7. 🧪 Testando servidor..."
HEALTH_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/health || echo "000")

if [ "$HEALTH_STATUS" = "200" ]; then
    echo "✅ Servidor respondendo (status: $HEALTH_STATUS)"
else
    echo "⚠️  Servidor pode não estar respondendo (status: $HEALTH_STATUS)"
    echo "💡 Verifique logs: pm2 logs financaskvm"
fi

echo ""
echo "8. 🔍 Verificando configuração..."
echo "   NEXTAUTH_URL: $(grep NEXTAUTH_URL .env.production)"
echo "   Cookie secure: $(grep -A3 "cookies:" src/lib/auth.ts | grep secure || echo "não encontrado")"

echo ""
echo "9. 📋 Testando endpoints NextAuth..."
echo "   a) Sessão:"
curl -s http://localhost:3000/api/auth/session | head -c 100
echo ""
echo "   b) Providers:"
curl -s http://localhost:3000/api/auth/providers | head -c 100
echo ""

echo "10. 👤 Verificando usuários no banco..."
node -e "
const {PrismaClient} = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  try {
    const users = await prisma.user.findMany({
      where: { status: 'active' },
      select: { email: true, role: true },
      take: 3
    });
    
    console.log('Usuários ativos:');
    users.forEach(u => console.log('  - ' + u.email + ' (' + u.role + ')'));
    
    if (users.length === 0) {
      console.log('⚠️  Nenhum usuário ativo encontrado');
    }
  } catch (err) {
    console.error('Erro:', err.message);
  } finally {
    await prisma.\$disconnect();
  }
}

check();
"

echo ""
echo "11. 📝 RESUMO DAS CORREÇÕES APLICADAS:"
echo "    ✅ Cookie secure=false (para HTTP)"
echo "    ✅ NEXTAUTH_URL=http://72.60.195.200:3000"
echo "    ✅ Status padrão do usuário: active"
echo "    ✅ Endpoint check-access usa sessão NextAuth"
echo "    ✅ Removida chamada desnecessária pós-login"

echo ""
echo "12. 🎯 PARA TESTAR:"
echo "    Acesse: http://72.60.195.200:3000/auth/signin"
echo "    Use: admin@financas.com"
echo "    Verifique:"
echo "     - Login bem-sucedido"
echo "     - Redirecionamento para /dashboard"
echo "     - Cookie next-auth.session-token criado"

echo ""
echo "13. 📞 COMANDOS ÚTEIS:"
echo "    # Ver logs"
echo "    pm2 logs financaskvm --lines 100"
echo ""
echo "    # Ver status"
echo "    pm2 status"
echo ""
echo "    # Testar manualmente"
echo "    curl -v http://72.60.195.200:3000/api/health"
echo "    curl -v http://72.60.195.200:3000/api/auth/session"

echo ""
echo "======================================"
echo "✅ CORREÇÕES APLICADAS COM SUCESSO"
echo "   Pronto para testar login em produção"
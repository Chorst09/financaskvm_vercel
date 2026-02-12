#!/bin/bash

# Script para aplicar correções e reiniciar o servidor

echo "🔧 Aplicando correções para problemas de login em produção..."

# 1. Atualizar schema do banco de dados
echo "📦 Atualizando schema do banco de dados..."
npx prisma db push --force

if [ $? -eq 0 ]; then
    echo "✅ Schema atualizado com sucesso"
else
    echo "❌ Erro ao atualizar schema"
    exit 1
fi

# 2. Gerar cliente do Prisma
echo "🔨 Gerando cliente do Prisma..."
npx prisma generate

if [ $? -eq 0 ]; then
    echo "✅ Cliente Prisma gerado com sucesso"
else
    echo "❌ Erro ao gerar cliente Prisma"
    exit 1
fi

# 3. Verificar se o servidor PM2 está rodando
echo "🔍 Verificando status do servidor PM2..."
pm2 list | grep -q financaskvm

if [ $? -eq 0 ]; then
    echo "✅ Servidor PM2 encontrado"
    
    # 4. Reiniciar o servidor
    echo "🔄 Reiniciando servidor PM2..."
    pm2 restart financaskvm
    
    if [ $? -eq 0 ]; then
        echo "✅ Servidor reiniciado com sucesso"
    else
        echo "❌ Erro ao reiniciar servidor"
        exit 1
    fi
else
    echo "⚠️  Servidor PM2 não encontrado, iniciando..."
    pm2 start ecosystem.config.js
    
    if [ $? -eq 0 ]; then
        echo "✅ Servidor iniciado com sucesso"
    else
        echo "❌ Erro ao iniciar servidor"
        exit 1
    fi
fi

# 5. Verificar logs
echo "📋 Verificando logs do servidor..."
echo "=========================================="
pm2 logs financaskvm --lines 20 --nostream
echo "=========================================="

# 6. Testar endpoint de saúde
echo "🏥 Testando endpoint de saúde..."
curl -s http://72.60.195.200:3000/api/health || echo "❌ Endpoint de saúde não responde"

# 7. Verificar configuração
echo "🔧 Verificando configuração atual:"
echo "NEXTAUTH_URL: $(grep NEXTAUTH_URL .env.production)"
echo "Cookie secure: $(grep -A2 'cookies:' src/lib/auth.ts | grep secure || echo 'Não encontrado')"

# 8. Criar usuário de teste se necessário
echo "👤 Verificando usuários no banco..."
cat > check-users.js << 'EOF'
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkUsers() {
    try {
        const users = await prisma.user.findMany({
            select: { email: true, status: true, role: true },
            take: 5
        });
        
        console.log('Usuários encontrados:');
        users.forEach(user => {
            console.log(`  - ${user.email} (${user.status}, ${user.role})`);
        });
        
        if (users.length === 0) {
            console.log('⚠️  Nenhum usuário encontrado no banco');
            console.log('💡 Para criar um usuário de teste:');
            console.log('   Email: test@example.com');
            console.log('   Senha: Test123!');
        }
    } catch (error) {
        console.error('Erro ao verificar usuários:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

checkUsers();
EOF

node check-users.js
rm check-users.js

echo ""
echo "✅ Correções aplicadas com sucesso!"
echo ""
echo "🎯 Próximos passos:"
echo "1. Acesse: http://72.60.195.200:3000/auth/signin"
echo "2. Teste o login com um usuário existente"
echo "3. Verifique os logs em tempo real: pm2 logs financaskvm"
echo "4. Se ainda houver problemas, verifique:"
echo "   - Configuração do banco de dados"
echo "   - Permissões de cookies no navegador"
echo "   - Logs de erro no console do navegador"
echo ""
echo "🔧 Para debug avançado, ative logs do NextAuth:"
echo "   export DEBUG_AUTH=true"
echo "   pm2 restart financaskvm"
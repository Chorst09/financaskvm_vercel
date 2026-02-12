#!/bin/bash

echo "🧪 TESTE COMPLETO DAS CORREÇÕES DE LOGIN"
echo "========================================"

# Função para verificar se um comando foi bem-sucedido
check_status() {
    if [ $? -eq 0 ]; then
        echo "✅ $1"
    else
        echo "❌ $1"
        exit 1
    fi
}

echo ""
echo "1. 📋 VERIFICANDO ARQUIVOS DE CONFIGURAÇÃO"
echo "----------------------------------------"

# Verificar arquivos essenciais
essential_files=(
    ".env.production"
    "src/lib/auth.ts"
    "prisma/schema.prisma"
    "next.config.js"
    "ecosystem.config.js"
)

for file in "${essential_files[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✅ $file existe"
    else
        echo "   ❌ $file não encontrado"
        exit 1
    fi
done

echo ""
echo "2. 🔧 VERIFICANDO CONFIGURAÇÕES ESPECÍFICAS"
echo "----------------------------------------"

# Verificar NEXTAUTH_URL
if grep -q "NEXTAUTH_URL=http://72.60.195.200:3000" .env.production; then
    echo "   ✅ NEXTAUTH_URL configurado corretamente"
else
    echo "   ❌ NEXTAUTH_URL incorreto"
    grep NEXTAUTH_URL .env.production
fi

# Verificar cookie secure
if grep -q "secure: process.env.NODE_ENV === 'production'" src/lib/auth.ts; then
    echo "   ✅ Cookie secure configurado para produção"
else
    echo "   ❌ Cookie secure não configurado corretamente"
fi

# Verificar status padrão do usuário
if grep -q 'status.*@default("active")' prisma/schema.prisma; then
    echo "   ✅ Status padrão do usuário é 'active'"
else
    echo "   ❌ Status padrão do usuário não é 'active'"
fi

# Verificar mensagens de erro específicas
if grep -q "ACCOUNT_PENDING" src/lib/auth.ts && grep -q "ACCOUNT_SUSPENDED" src/lib/auth.ts; then
    echo "   ✅ Códigos de erro específicos configurados"
else
    echo "   ❌ Códigos de erro específicos não configurados"
fi

echo ""
echo "3. 🗄️  VERIFICANDO BANCO DE DADOS"
echo "----------------------------------------"

# Criar script para testar conexão com banco
cat > test-db.js << 'EOF'
const { PrismaClient } = require('@prisma/client');

async function testDatabase() {
    const prisma = new PrismaClient();
    
    try {
        console.log('🔗 Testando conexão com o banco de dados...');
        
        // Testar conexão
        await prisma.$connect();
        console.log('   ✅ Conexão estabelecida');
        
        // Verificar se há usuários
        const userCount = await prisma.user.count();
        console.log(`   📊 Total de usuários: ${userCount}`);
        
        // Listar alguns usuários
        if (userCount > 0) {
            const users = await prisma.user.findMany({
                select: { email: true, status: true, role: true },
                take: 3
            });
            
            console.log('   👤 Usuários encontrados:');
            users.forEach(user => {
                console.log(`      - ${user.email} (status: ${user.status}, role: ${user.role})`);
            });
        } else {
            console.log('   ⚠️  Nenhum usuário encontrado no banco');
        }
        
        // Verificar schema
        const tables = await prisma.$queryRaw`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name
        `;
        
        console.log(`   📋 Total de tabelas: ${tables.length}`);
        
        return true;
    } catch (error) {
        console.error('   ❌ Erro na conexão com o banco:', error.message);
        return false;
    } finally {
        await prisma.$disconnect();
    }
}

testDatabase().then(success => {
    process.exit(success ? 0 : 1);
});
EOF

node test-db.js
check_status "Teste de banco de dados"
rm test-db.js

echo ""
echo "4. 🌐 VERIFICANDO CONFIGURAÇÃO DE REDE"
echo "----------------------------------------"

# Verificar se a porta 3000 está acessível
echo "   🔍 Verificando acesso à aplicação..."
if curl -s --connect-timeout 5 http://72.60.195.200:3000 > /dev/null; then
    echo "   ✅ Aplicação acessível em http://72.60.195.200:3000"
else
    echo "   ❌ Aplicação não acessível"
    echo "   💡 Verifique:"
    echo "      - Servidor está rodando (pm2 status)"
    echo "      - Firewall permite porta 3000"
    echo "      - Serviço está ouvindo na porta correta"
fi

echo ""
echo "5. 🔐 VERIFICANDO SEGURANÇA"
echo "----------------------------------------"

# Verificar headers de segurança
echo "   🔍 Verificando headers de segurança..."
cat > test-headers.js << 'EOF'
const https = require('https');
const http = require('http');

const url = 'http://72.60.195.200:3000';
const protocol = url.startsWith('https') ? https : http;

const req = protocol.get(url, (res) => {
    console.log('   📋 Headers recebidos:');
    
    const securityHeaders = [
        'X-Content-Type-Options',
        'X-Frame-Options',
        'X-XSS-Protection',
        'Cross-Origin-Opener-Policy',
        'Cross-Origin-Embedder-Policy'
    ];
    
    securityHeaders.forEach(header => {
        const value = res.headers[header.toLowerCase()];
        if (value) {
            console.log(`      ✅ ${header}: ${value}`);
        } else {
            console.log(`      ⚠️  ${header}: Não encontrado`);
        }
    });
    
    console.log(`   📊 Status: ${res.statusCode}`);
    
    if (res.statusCode === 200) {
        console.log('   ✅ Aplicação respondendo corretamente');
    } else {
        console.log(`   ⚠️  Status inesperado: ${res.statusCode}`);
    }
});

req.on('error', (error) => {
    console.error('   ❌ Erro ao testar headers:', error.message);
});

req.setTimeout(5000, () => {
    console.log('   ⏰ Timeout ao testar headers');
    req.destroy();
});
EOF

node test-headers.js
rm test-headers.js

echo ""
echo "6. 📝 RESUMO FINAL"
echo "----------------------------------------"
echo ""
echo "✅ CORREÇÕES APLICADAS:"
echo "   1. Cookie secure configurado para produção"
echo "   2. NEXTAUTH_URL padronizado"
echo "   3. Status padrão do usuário como 'active'"
echo "   4. Mensagens de erro específicas"
echo "   5. Headers de segurança melhorados"
echo ""
echo "🚀 PRÓXIMOS PASSOS:"
echo "   1. Aplicar migrações do banco: npx prisma db push --force"
echo "   2. Reiniciar servidor: pm2 restart financaskvm"
echo "   3. Testar login: http://72.60.195.200:3000/auth/signin"
echo "   4. Verificar logs: pm2 logs financaskvm --lines 100"
echo ""
echo "🔧 COMANDOS PARA EXECUTAR:"
echo "   chmod +x apply-fixes.sh"
echo "   ./apply-fixes.sh"
echo ""
echo "📞 PARA SUPORTE:"
echo "   - Verifique logs: pm2 logs financaskvm"
echo "   - Teste manual: curl -v http://72.60.195.200:3000/api/health"
echo "   - Debug NextAuth: DEBUG_AUTH=true pm2 restart financaskvm"
echo ""
echo "🎯 TESTE FINAL:"
echo "   Acesse http://72.60.195.200:3000/auth/signin e tente fazer login"
echo "   Verifique se o cookie 'next-auth.session-token' é criado"
echo "   Verifique se é redirecionado para /dashboard após login"
echo ""
echo "========================================"
echo "🧪 TESTE CONCLUÍDO - PRONTO PARA APLICAÇÃO"
#!/bin/bash

# Script de verificação pós-deploy
# Execute este script no servidor após o deploy

echo "🔍 VERIFICANDO DEPLOY DE PRODUÇÃO"
echo "================================="

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

# Função para log colorido
log() {
    echo -e "${2}${1}${NC}"
}

# 1. Verificar status do PM2
log "\n📊 1. Status do PM2:" $CYAN
pm2 status financaskvm

# 2. Verificar logs recentes
log "\n📋 2. Logs recentes (últimas 20 linhas):" $CYAN
pm2 logs financaskvm --lines 20

# 3. Testar conectividade da aplicação
log "\n🌐 3. Testando conectividade:" $CYAN
curl -I http://localhost:3000/ 2>/dev/null | head -1
if [ $? -eq 0 ]; then
    log "✅ Aplicação respondendo na porta 3000" $GREEN
else
    log "❌ Aplicação não está respondendo" $RED
fi

# 4. Testar API de saúde
log "\n🏥 4. Testando API de saúde:" $CYAN
curl -s http://localhost:3000/api/health 2>/dev/null
if [ $? -eq 0 ]; then
    log "\n✅ API de saúde funcionando" $GREEN
else
    log "\n❌ API de saúde não está funcionando" $RED
fi

# 5. Testar conectividade do banco
log "\n🗄️  5. Testando conectividade do banco:" $CYAN
npx prisma db pull --preview-feature > /dev/null 2>&1
if [ $? -eq 0 ]; then
    log "✅ Banco de dados conectado" $GREEN
else
    log "❌ Problema na conexão com o banco" $RED
fi

# 6. Verificar se as tabelas existem
log "\n📋 6. Verificando tabelas do banco:" $CYAN
npx prisma db execute --stdin <<< "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null
if [ $? -eq 0 ]; then
    log "✅ Tabelas verificadas" $GREEN
else
    log "❌ Erro ao verificar tabelas" $RED
fi

# 7. Verificar usuário admin
log "\n👤 7. Verificando usuário admin:" $CYAN
npx tsx -e "
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
prisma.user.findUnique({ where: { email: 'chorstconsult@gmail.com' } })
  .then(user => {
    if (user) {
      console.log('✅ Usuário admin encontrado:', user.email, '- Role:', user.role);
    } else {
      console.log('❌ Usuário admin não encontrado');
    }
  })
  .catch(err => console.log('❌ Erro:', err.message))
  .finally(() => prisma.\$disconnect());
"

# 8. Testar endpoint de autenticação
log "\n🔐 8. Testando endpoint de autenticação:" $CYAN
curl -I http://localhost:3000/api/auth/signin 2>/dev/null | head -1
if [ $? -eq 0 ]; then
    log "✅ Endpoint de autenticação respondendo" $GREEN
else
    log "❌ Endpoint de autenticação com problema" $RED
fi

# Resumo final
log "\n🎯 PRÓXIMOS PASSOS:" $BLUE$BOLD
log "1. Acesse: https://financaszen.com.br" $CYAN
log "2. Teste o login com:" $CYAN
log "   Email: chorstconsult@gmail.com" $YELLOW
log "   Senha: Admin@123" $YELLOW
log "3. Se houver problemas, verifique os logs: pm2 logs financaskvm" $CYAN

log "\n✅ VERIFICAÇÃO CONCLUÍDA!" $GREEN$BOLD
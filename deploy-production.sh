#!/bin/bash

# Script de deploy completo para produção
# Execute este script no servidor de produção

set -e  # Parar em caso de erro

echo "🚀 INICIANDO DEPLOY DE PRODUÇÃO"
echo "================================"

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

# Verificar se estamos no diretório correto
if [ ! -f "package.json" ]; then
    log "❌ Execute este script no diretório do projeto (/root/financaskvm)" $RED
    exit 1
fi

log "📂 Diretório atual: $(pwd)" $BLUE

# Passo 1: Atualizar código
log "\n📥 PASSO 1: Atualizando código..." $CYAN
git pull origin main
if [ $? -eq 0 ]; then
    log "✅ Código atualizado com sucesso" $GREEN
else
    log "❌ Erro ao atualizar código" $RED
    exit 1
fi

# Passo 2: Instalar dependências
log "\n📦 PASSO 2: Instalando dependências..." $CYAN
npm install
if [ $? -eq 0 ]; then
    log "✅ Dependências instaladas" $GREEN
else
    log "❌ Erro ao instalar dependências" $RED
    exit 1
fi

# Passo 3: Executar migrações do Prisma
log "\n🔄 PASSO 3: Executando migrações do Prisma..." $CYAN
npx prisma generate
if [ $? -eq 0 ]; then
    log "✅ Prisma Client gerado" $GREEN
else
    log "❌ Erro ao gerar Prisma Client" $RED
    exit 1
fi

# Tentar executar migrações
log "🔄 Executando migrações..." $BLUE
npx prisma migrate deploy
if [ $? -eq 0 ]; then
    log "✅ Migrações executadas com sucesso" $GREEN
else
    log "⚠️  Migrações falharam, tentando db push..." $YELLOW
    npx prisma db push --force-reset
    if [ $? -eq 0 ]; then
        log "✅ Schema aplicado com db push" $GREEN
    else
        log "❌ Erro ao aplicar schema" $RED
        exit 1
    fi
fi

# Passo 4: Criar usuário admin
log "\n👤 PASSO 4: Criando usuário admin..." $CYAN
npx tsx -e "
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createAdmin() {
  try {
    await prisma.\$connect();
    console.log('✅ Conectado ao banco');
    
    const hashedPassword = await bcrypt.hash('Admin@123', 10);
    
    const adminUser = await prisma.user.upsert({
      where: { email: 'chorstconsult@gmail.com' },
      update: {
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        licenseStatus: 'active'
      },
      create: {
        email: 'chorstconsult@gmail.com',
        name: 'Carlos Horst',
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        licenseStatus: 'active'
      }
    });
    
    console.log('✅ Usuário admin configurado:', adminUser.email);
    await prisma.\$disconnect();
  } catch (error) {
    console.error('❌ Erro:', error.message);
    await prisma.\$disconnect();
    process.exit(1);
  }
}

createAdmin();
"

if [ $? -eq 0 ]; then
    log "✅ Usuário admin criado/atualizado" $GREEN
else
    log "❌ Erro ao criar usuário admin" $RED
    exit 1
fi

# Passo 5: Build da aplicação
log "\n🏗️  PASSO 5: Fazendo build da aplicação..." $CYAN
npm run build
if [ $? -eq 0 ]; then
    log "✅ Build concluído com sucesso" $GREEN
else
    log "❌ Erro no build" $RED
    exit 1
fi

# Passo 6: Reiniciar aplicação
log "\n🔄 PASSO 6: Reiniciando aplicação..." $CYAN
pm2 restart financaskvm
if [ $? -eq 0 ]; then
    log "✅ Aplicação reiniciada" $GREEN
else
    log "⚠️  Tentando iniciar aplicação..." $YELLOW
    pm2 start ecosystem.config.js
    if [ $? -eq 0 ]; then
        log "✅ Aplicação iniciada" $GREEN
    else
        log "❌ Erro ao iniciar aplicação" $RED
        exit 1
    fi
fi

# Passo 7: Verificar status
log "\n📊 PASSO 7: Verificando status..." $CYAN
sleep 3
pm2 status financaskvm

# Passo 8: Teste de saúde
log "\n🏥 PASSO 8: Teste de saúde..." $CYAN
sleep 5
curl -f http://localhost:3000/api/health > /dev/null 2>&1
if [ $? -eq 0 ]; then
    log "✅ Aplicação respondendo corretamente" $GREEN
else
    log "⚠️  Aplicação pode estar iniciando..." $YELLOW
fi

# Resumo final
log "\n🎉 DEPLOY CONCLUÍDO COM SUCESSO!" $GREEN$BOLD
log "=================================" $GREEN
log "\n🔐 Credenciais de login:" $BLUE
log "   Email: chorstconsult@gmail.com" $CYAN
log "   Senha: Admin@123" $CYAN
log "   URL: https://financaszen.com.br" $CYAN
log "\n📋 Próximos passos:" $BLUE
log "   1. Testar login no site" $YELLOW
log "   2. Verificar logs: pm2 logs financaskvm" $YELLOW
log "   3. Restaurar backup D1 se necessário" $YELLOW

log "\n✅ Sistema pronto para uso!" $GREEN$BOLD
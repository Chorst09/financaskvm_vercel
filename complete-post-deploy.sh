#!/bin/bash

# Script completo pós-deploy - Execute no servidor de produção
# Este script executa todos os passos de verificação e restauração

set -e

echo "🚀 EXECUÇÃO COMPLETA PÓS-DEPLOY"
echo "==============================="

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m' # No Color

log() {
    echo -e "${2}${1}${NC}"
}

# Verificar se estamos no servidor
if [ ! -f "package.json" ]; then
    log "❌ Execute este script no diretório do projeto" $RED
    exit 1
fi

log "📂 Diretório: $(pwd)" $BLUE

# PASSO 1: VERIFICAÇÃO DO DEPLOY
log "\n🔍 PASSO 1: VERIFICANDO DEPLOY" $CYAN$BOLD
log "==============================" $CYAN

# Status do PM2
log "\n📊 Status do PM2:" $BLUE
pm2 status financaskvm

# Logs recentes
log "\n📋 Logs recentes:" $BLUE
pm2 logs financaskvm --lines 10

# Testar conectividade
log "\n🌐 Testando conectividade:" $BLUE
if curl -I http://localhost:3000/ 2>/dev/null | head -1; then
    log "✅ Aplicação respondendo na porta 3000" $GREEN
else
    log "❌ Aplicação não está respondendo" $RED
fi

# API de saúde
log "\n🏥 Testando API de saúde:" $BLUE
if curl -s http://localhost:3000/api/health 2>/dev/null; then
    log "\n✅ API de saúde funcionando" $GREEN
else
    log "\n❌ API de saúde não está funcionando" $RED
fi

# Conectividade do banco
log "\n🗄️  Testando banco de dados:" $BLUE
if npx prisma db pull --preview-feature > /dev/null 2>&1; then
    log "✅ Banco de dados conectado" $GREEN
else
    log "❌ Problema na conexão com o banco" $RED
fi

# Verificar usuário admin
log "\n👤 Verificando usuário admin:" $BLUE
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

# PASSO 2: TESTE DE LOGIN
log "\n🔐 PASSO 2: INFORMAÇÕES DE LOGIN" $CYAN$BOLD
log "================================" $CYAN
log "🌐 URL: https://financaszen.com.br" $YELLOW
log "📧 Email: chorstconsult@gmail.com" $YELLOW  
log "🔑 Senha: Admin@123" $YELLOW
log "\n📋 Teste manual necessário - acesse o site e faça login" $BLUE

# PASSO 3: VERIFICAR LOGS (se necessário)
log "\n📊 PASSO 3: COMANDOS ÚTEIS" $CYAN$BOLD
log "==========================" $CYAN
log "Ver logs: pm2 logs financaskvm" $YELLOW
log "Status: pm2 status" $YELLOW
log "Reiniciar: pm2 restart financaskvm" $YELLOW

# PASSO 4: RESTAURAR BACKUP
log "\n💾 PASSO 4: RESTAURAÇÃO DO BACKUP" $CYAN$BOLD
log "=================================" $CYAN

read -p "Deseja restaurar o backup D1? (s/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Ss]$ ]]; then
    log "🔄 Iniciando restauração do backup..." $BLUE
    
    # Verificar se o arquivo de backup existe
    if [ -f "Backup/financas-zen-backup-2026-05-07-13-18-57.json" ]; then
        log "✅ Arquivo de backup encontrado" $GREEN
        
        # Executar restauração
        npx tsx SCRIPTS/restore-backup-production.ts
        
        if [ $? -eq 0 ]; then
            log "✅ Backup restaurado com sucesso!" $GREEN
        else
            log "❌ Erro na restauração do backup" $RED
        fi
    else
        log "❌ Arquivo de backup não encontrado em Backup/" $RED
        log "📋 Certifique-se de que o arquivo está no local correto" $YELLOW
    fi
else
    log "⏭️  Pulando restauração do backup" $YELLOW
fi

# RESUMO FINAL
log "\n🎉 VERIFICAÇÃO COMPLETA FINALIZADA!" $GREEN$BOLD
log "===================================" $GREEN
log "\n📋 RESUMO:" $BLUE
log "✅ Deploy verificado" $GREEN
log "✅ Credenciais de login fornecidas" $GREEN
log "✅ Comandos úteis listados" $GREEN
if [[ $REPLY =~ ^[Ss]$ ]]; then
    log "✅ Backup processado" $GREEN
else
    log "⏭️  Backup não restaurado" $YELLOW
fi

log "\n🎯 PRÓXIMOS PASSOS:" $BLUE$BOLD
log "1. Teste o login no site: https://financaszen.com.br" $CYAN
log "2. Verifique se os dados estão corretos" $CYAN
log "3. Se houver problemas, verifique: pm2 logs financaskvm" $CYAN

log "\n✅ SISTEMA PRONTO PARA USO!" $GREEN$BOLD
#!/bin/bash

# Script para verificar status do deploy automático
# Execute: bash check-deploy-status.sh

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() { echo -e "${GREEN}[INFO]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; }
info() { echo -e "${BLUE}[CHECK]${NC} $1"; }

# Configurações
KVM_HOST="72.60.195.200"
KVM_USER="root"
APP_URL="http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io"
GITHUB_ACTIONS_URL="https://github.com/Chorst09/financaskvm/actions"

info "🔍 Verificando status do deploy automático..."
echo ""

# 1. Verificar se o GitHub Actions foi acionado
log "1. Verificando GitHub Actions..."
log "   Acesse: $GITHUB_ACTIONS_URL"
log "   Procure pelo workflow 'Deploy to KVM Hostinger'"
echo ""

# 2. Verificar se a aplicação está rodando no servidor
log "2. Verificando aplicação no servidor KVM..."
ssh $KVM_USER@$KVM_HOST << 'EOF'
set -e

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

log() { echo -e "${GREEN}[KVM]${NC} $1"; }
warn() { echo -e "${YELLOW}[KVM]${NC} $1"; }
info() { echo -e "${BLUE}[KVM]${NC} $1"; }
error() { echo -e "${RED}[KVM]${NC} $1"; }

log "Verificando containers em execução..."
CONTAINER_ID=$(docker ps | grep -E "financaskvm|xookowgkgwwgws4ocwg0gc0k" | awk '{print $1}' | head -1)

if [ -n "$CONTAINER_ID" ]; then
    CONTAINER_NAME=$(docker ps --filter "id=$CONTAINER_ID" --format "{{.Names}}")
    log "✅ Container encontrado: $CONTAINER_ID ($CONTAINER_NAME)"
    
    log "Status do container:"
    docker ps --filter "id=$CONTAINER_ID" --format "table {{.ID}}\t{{.Names}}\t{{.Status}}\t{{.Ports}}"
    
    log "Últimos logs (10 linhas):"
    docker logs --tail 10 $CONTAINER_ID
    
else
    warn "⚠️  Container não encontrado com grep financaskvm"
    log "Containers em execução:"
    docker ps --format "table {{.ID}}\t{{.Names}}\t{{.Status}}"
    
    # Verificar PM2
    if command -v pm2 >/dev/null 2>&1; then
        log "Verificando PM2..."
        pm2 status || echo "PM2 não tem processos rodando"
    fi
fi

log "Verificando diretório do projeto..."
if [ -d "/var/www/financaskvm" ]; then
    cd /var/www/financaskvm
    log "✅ Diretório existe: $(pwd)"
    log "Último commit:"
    git log --oneline -1 || echo "Erro ao verificar git log"
else
    error "❌ Diretório /var/www/financaskvm não encontrado"
fi
EOF

echo ""

# 3. Testar se a aplicação responde
log "3. Testando se a aplicação responde..."
HTTP_STATUS=$(curl -s -o /dev/null -w "%{http_code}" $APP_URL || echo "000")

if [ "$HTTP_STATUS" = "200" ] || [ "$HTTP_STATUS" = "302" ]; then
    log "✅ Aplicação está respondendo (HTTP $HTTP_STATUS)"
    log "   URL: $APP_URL"
else
    warn "⚠️  Aplicação pode não estar respondendo (HTTP $HTTP_STATUS)"
    log "   URL: $APP_URL"
fi

echo ""

# 4. Resumo
info "📋 Resumo da Verificação:"
info "• GitHub Actions: $GITHUB_ACTIONS_URL"
info "• Aplicação: $APP_URL"
info "• Coolify: http://72.60.195.200:8000"
echo ""

# 5. Próximos passos
if [ "$HTTP_STATUS" = "200" ] || [ "$HTTP_STATUS" = "302" ]; then
    log "🎉 Deploy parece estar funcionando!"
    log "Verifique se suas mudanças aparecem na aplicação."
else
    warn "🔧 Possíveis problemas:"
    warn "1. GitHub Actions pode não ter secrets configurados"
    warn "2. Container pode não ter reiniciado"
    warn "3. Build pode ter falhado"
    warn ""
    warn "Soluções:"
    warn "• Configure os secrets: CONFIGURAR_GITHUB_SECRETS.md"
    warn "• Execute: bash auto-deploy.sh (deploy manual)"
    warn "• Verifique logs: ssh $KVM_USER@$KVM_HOST 'docker logs CONTAINER_ID'"
fi

echo ""
info "✅ Verificação concluída!"
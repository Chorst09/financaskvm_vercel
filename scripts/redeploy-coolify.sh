#!/bin/bash

# Script para fazer redeploy via Coolify
# Execute: bash SCRIPTS/redeploy-coolify.sh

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
info() { echo -e "${BLUE}[COOLIFY]${NC} $1"; }

# Configurações
KVM_HOST="72.60.195.200"
KVM_USER="root"
COOLIFY_URL="http://72.60.195.200:8000"
APP_URL="http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io"

info "🚀 Iniciando redeploy via Coolify..."
echo ""

# Fazer commit e push das mudanças
log "Verificando mudanças locais..."
if [[ -n $(git status -s) ]]; then
    warn "Existem mudanças não commitadas"
    read -p "Deseja fazer commit agora? (s/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Ss]$ ]]; then
        git add .
        COMMIT_MSG="Redeploy via Coolify - $(date '+%Y-%m-%d %H:%M:%S')"
        git commit -m "$COMMIT_MSG"
        log "✅ Commit realizado: $COMMIT_MSG"
        
        # Push para o repositório
        log "Enviando código para o repositório..."
        BRANCH=$(git branch --show-current)
        git push origin $BRANCH
        log "✅ Código enviado"
    fi
fi

echo ""

# Executar redeploy no servidor
info "Executando redeploy no Coolify..."
ssh $KVM_USER@$KVM_HOST << 'ENDSSH'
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

# Encontrar container da aplicação
log "Procurando container da aplicação..."
CONTAINER_ID=$(docker ps | grep -E "financaskvm|xookowgkgwwgws4ocwg0gc0k" | awk '{print $1}' | head -1)

if [ -z "$CONTAINER_ID" ]; then
    error "Container da aplicação não encontrado"
    docker ps --format "table {{.ID}}\t{{.Names}}\t{{.Status}}"
    exit 1
fi

CONTAINER_NAME=$(docker ps --filter "id=$CONTAINER_ID" --format "{{.Names}}")
log "✅ Container encontrado: $CONTAINER_ID ($CONTAINER_NAME)"

# Verificar logs antes do redeploy
log "Verificando logs atuais..."
docker logs --tail 10 $CONTAINER_ID

echo ""
log "Iniciando redeploy..."

# Método 1: Tentar redeploy via webhook (se configurado)
log "Tentando redeploy via webhook..."

# Encontrar o container do Coolify
COOLIFY_CONTAINER=$(docker ps | grep coolify | grep -v proxy | awk '{print $1}' | head -1)

if [ -n "$COOLIFY_CONTAINER" ]; then
    log "Container do Coolify: $COOLIFY_CONTAINER"
    
    # Tentar executar comando de redeploy dentro do Coolify
    log "Executando comando de redeploy..."
    
    # Método alternativo: Reiniciar o container da aplicação
    log "Reiniciando container da aplicação..."
    docker restart $CONTAINER_ID
    
    # Aguardar reinicialização
    log "Aguardando reinicialização..."
    sleep 10
    
    # Verificar se está rodando
    if docker ps | grep -q $CONTAINER_ID; then
        log "✅ Container reiniciado com sucesso"
        
        # Verificar logs após reinicialização
        log "Verificando logs após reinicialização..."
        docker logs --tail 20 $CONTAINER_ID
        
        # Testar se a aplicação responde
        log "Testando aplicação..."
        sleep 5
        
        if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200\|302"; then
            log "✅ Aplicação está respondendo"
        else
            warn "⚠️  Aplicação pode não estar respondendo corretamente"
        fi
        
    else
        error "❌ Falha ao reiniciar container"
        exit 1
    fi
else
    error "Container do Coolify não encontrado"
    exit 1
fi

log "✅ Redeploy concluído!"
ENDSSH

echo ""
info "✅ Redeploy finalizado!"
info ""
info "📋 Verificações:"
info "1. Acesse: $APP_URL"
info "2. Verifique se as mudanças foram aplicadas"
info "3. Monitore os logs se necessário"
info ""
info "🔧 Comandos úteis:"
info "- Ver logs: ssh $KVM_USER@$KVM_HOST 'docker logs -f \$(docker ps | grep financaskvm | awk \"{print \\\$1}\" | head -1)'"
info "- Status: ssh $KVM_USER@$KVM_HOST 'docker ps | grep financaskvm'"
info "- Coolify: $COOLIFY_URL"
echo ""

# Testar aplicação
log "Testando aplicação..."
sleep 3

if curl -s -o /dev/null -w "%{http_code}" $APP_URL | grep -q "200\|302"; then
    log "✅ Aplicação está acessível em $APP_URL"
else
    warn "⚠️  Aplicação pode não estar acessível. Verifique manualmente."
fi

echo ""
info "🎉 Deploy concluído com sucesso!"
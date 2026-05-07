#!/bin/bash

# Script para forçar rebuild no Coolify
# Execute: bash SCRIPTS/force-rebuild-coolify.sh

set -e

# Cores
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() { echo -e "${GREEN}[INFO]${NC} $1"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
info() { echo -e "${BLUE}[REBUILD]${NC} $1"; }

info "🔄 Forçando rebuild no Coolify..."

# Fazer commit com mudança na versão
log "Fazendo commit para forçar rebuild..."
git add package.json
git commit -m "Force rebuild - version bump para aplicar mudanças do menu admin"
git push origin main

log "✅ Commit enviado"

# Conectar ao servidor e verificar se há webhook configurado
info "Verificando configuração do Coolify..."

ssh root@72.60.195.200 << 'ENDSSH'
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() { echo -e "${GREEN}[KVM]${NC} $1"; }
warn() { echo -e "${YELLOW}[KVM]${NC} $1"; }
info() { echo -e "${BLUE}[KVM]${NC} $1"; }

# Verificar container atual
CONTAINER_ID=$(docker ps | grep -E "financaskvm|xookowgkgwwgws4ocwg0gc0k" | awk '{print $1}' | head -1)

if [ -z "$CONTAINER_ID" ]; then
    warn "Container não encontrado"
    exit 1
fi

log "Container atual: $CONTAINER_ID"

# Verificar se há processo de build ativo
info "Verificando processos de build..."
docker ps | grep -i build || log "Nenhum build ativo"

# Tentar forçar rebuild parando e removendo container
warn "⚠️  ATENÇÃO: Vou parar o container para forçar rebuild"
warn "A aplicação ficará offline por alguns minutos"

read -p "Continuar? (s/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Ss]$ ]]; then
    log "Operação cancelada"
    exit 0
fi

info "Parando container..."
docker stop $CONTAINER_ID

info "Removendo container..."
docker rm $CONTAINER_ID

info "Removendo imagem antiga..."
docker rmi $(docker images | grep xookowgkgwwgws4ocwg0gc0k | awk '{print $3}') || warn "Imagem não removida"

log "✅ Container e imagem removidos"
log "O Coolify deve detectar e fazer rebuild automático"
log "Aguarde alguns minutos e verifique se a aplicação volta online"

ENDSSH

info "✅ Processo concluído!"
info ""
info "🔍 Próximos passos:"
info "1. Aguarde 2-3 minutos"
info "2. Verifique se aplicação voltou: http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io"
info "3. Faça login e teste o menu admin"
info "4. Se não funcionar, acesse Coolify: http://72.60.195.200:8000"
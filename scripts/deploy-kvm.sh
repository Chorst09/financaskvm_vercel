#!/bin/bash

# Script de Deploy para Servidor KVM (Coolify)
# Execute: bash SCRIPTS/deploy-kvm.sh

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
info() { echo -e "${BLUE}[DEPLOY]${NC} $1"; }

# Configurações do KVM
KVM_HOST="72.60.195.200"
KVM_USER="root"
APP_URL="http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io"
COOLIFY_URL="http://72.60.195.200:8000"

info "🚀 Iniciando deploy no servidor KVM..."
info "Servidor: $KVM_HOST"
info "URL da aplicação: $APP_URL"
echo ""

# Verificar se tem acesso SSH
log "Verificando conexão SSH..."
if ! ssh -o ConnectTimeout=5 -o BatchMode=yes $KVM_USER@$KVM_HOST exit 2>/dev/null; then
    error "Não foi possível conectar ao servidor KVM"
    error "Execute: ssh-copy-id $KVM_USER@$KVM_HOST"
    exit 1
fi

log "✅ Conexão SSH OK"
echo ""

# Fazer commit das mudanças locais
log "Verificando mudanças locais..."
if [[ -n $(git status -s) ]]; then
    warn "Existem mudanças não commitadas"
    read -p "Deseja fazer commit agora? (s/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Ss]$ ]]; then
        git add .
        COMMIT_MSG="Deploy para KVM - $(date '+%Y-%m-%d %H:%M:%S')"
        git commit -m "$COMMIT_MSG"
        log "✅ Commit realizado: $COMMIT_MSG"
    else
        warn "Continuando sem commit..."
    fi
fi

# Push para o repositório
log "Enviando código para o repositório..."
BRANCH=$(git branch --show-current)
git push origin $BRANCH || warn "Falha ao fazer push (pode já estar atualizado)"
log "✅ Código enviado"
echo ""

# Executar deploy no servidor
info "Executando deploy no servidor KVM..."
info "O deploy será feito através do Coolify (webhook ou manual)"
echo ""

# Verificar se o Coolify está configurado
log "Verificando configuração do Coolify..."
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

# Verificar se Coolify está rodando
log "Verificando Coolify..."
if docker ps | grep -q coolify; then
    log "✅ Coolify está rodando"
else
    error "❌ Coolify não está rodando"
    exit 1
fi

# Procurar container da aplicação
log "Procurando container da aplicação financaskvm..."
CONTAINER_ID=$(docker ps | grep -E "financaskvm|xookowgkgwwgws4ocwg0gc0k" | awk '{print $1}' | head -1)

if [ -z "$CONTAINER_ID" ]; then
    warn "Container da aplicação não encontrado"
    warn "Containers disponíveis:"
    docker ps --format "table {{.ID}}\t{{.Names}}\t{{.Status}}"
    echo ""
    warn "⚠️  A aplicação precisa ser deployada pelo Coolify primeiro"
    warn "Acesse: http://72.60.195.200:8000"
    exit 0
fi

log "✅ Container encontrado: $CONTAINER_ID"

# Verificar nome do container
CONTAINER_NAME=$(docker ps --filter "id=$CONTAINER_ID" --format "{{.Names}}")
log "Nome do container: $CONTAINER_NAME"

# Verificar se há um diretório de trabalho
log "Verificando diretório de trabalho do container..."
WORKDIR=$(docker inspect $CONTAINER_ID | grep -A 1 '"WorkingDir"' | tail -1 | cut -d'"' -f4)
log "WorkingDir: $WORKDIR"

# Tentar encontrar o repositório git dentro do container
log "Verificando repositório git no container..."
if docker exec $CONTAINER_ID test -d .git; then
    log "✅ Repositório git encontrado no container"
    
    # Atualizar código dentro do container
    log "Atualizando código..."
    docker exec $CONTAINER_ID git fetch origin || warn "Falha ao fazer fetch"
    docker exec $CONTAINER_ID git pull origin main || docker exec $CONTAINER_ID git pull origin master || warn "Falha ao fazer pull"
    
    # Instalar dependências
    log "Instalando dependências..."
    docker exec $CONTAINER_ID npm install || warn "Falha ao instalar dependências"
    
    # Build
    log "Fazendo build..."
    docker exec $CONTAINER_ID npm run build || warn "Falha no build"
    
    # Reiniciar container
    log "Reiniciando container..."
    docker restart $CONTAINER_ID
    
    sleep 5
    
    if docker ps | grep -q $CONTAINER_ID; then
        log "✅ Container reiniciado com sucesso"
    else
        error "❌ Falha ao reiniciar container"
    fi
else
    warn "Repositório git não encontrado no container"
    warn "O deploy deve ser feito através do Coolify"
    warn ""
    warn "Opções:"
    warn "1. Configure um webhook no GitHub para deploy automático"
    warn "2. Use o botão 'Redeploy' no painel do Coolify"
    warn "3. Configure o repositório no Coolify para pull automático"
fi

log "✅ Verificação concluída!"
ENDSSH

echo ""
info "✅ Deploy finalizado!"
info ""
info "📋 Próximos passos:"
info "1. Acesse: $APP_URL"
info "2. Verifique se a aplicação está funcionando"
info "3. Se necessário, acesse o Coolify: $COOLIFY_URL"
info ""
info "🔧 Comandos úteis:"
info "- Ver logs: ssh $KVM_USER@$KVM_HOST 'docker logs -f \$(docker ps | grep financaskvm | awk \"{print \\\$1}\" | head -1)'"
info "- Reiniciar: ssh $KVM_USER@$KVM_HOST 'docker restart \$(docker ps | grep financaskvm | awk \"{print \\\$1}\" | head -1)'"
info "- Status: ssh $KVM_USER@$KVM_HOST 'docker ps | grep financaskvm'"
echo ""

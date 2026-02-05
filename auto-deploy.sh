#!/bin/bash

# Script de deploy automático melhorado
# Execute: bash auto-deploy.sh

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

# Configurações
KVM_HOST="72.60.195.200"
KVM_USER="root"
APP_URL="http://xookowgkgwwgws4ocwg0gc0k.72.60.195.200.sslip.io"

info "🚀 Iniciando deploy automático..."
echo ""

# Verificar se há mudanças para commitar
log "Verificando mudanças locais..."
if [[ -n $(git status -s) ]]; then
    warn "Existem mudanças não commitadas"
    read -p "Deseja fazer commit agora? (s/n): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Ss]$ ]]; then
        git add .
        COMMIT_MSG="Deploy automático - $(date '+%Y-%m-%d %H:%M:%S')"
        git commit -m "$COMMIT_MSG"
        log "✅ Commit realizado: $COMMIT_MSG"
    fi
fi

# Fazer push para o GitHub
log "📤 Fazendo push para GitHub..."
BRANCH=$(git branch --show-current)
git push origin $BRANCH

if [ $? -eq 0 ]; then
    log "✅ Push realizado com sucesso!"
    
    # Deploy no servidor
    info "🔄 Fazendo deploy no servidor KVM..."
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
        
        log "📁 Navegando para o diretório do projeto..."
        cd /var/www/financaskvm
        
        log "📥 Fazendo pull do repositório..."
        git pull origin main
        
        log "📦 Instalando dependências..."
        npm install --production
        
        log "🔧 Gerando Prisma Client..."
        npx prisma generate
        
        log "🏗️ Fazendo build da aplicação..."
        npm run build
        
        log "🔄 Reiniciando aplicação..."
        
        # Encontrar container da aplicação
        CONTAINER_ID=$(docker ps | grep -E "financaskvm|xookowgkgwwgws4ocwg0gc0k" | awk '{print $1}' | head -1)
        
        if [ -n "$CONTAINER_ID" ]; then
            CONTAINER_NAME=$(docker ps --filter "id=$CONTAINER_ID" --format "{{.Names}}")
            log "Container encontrado: $CONTAINER_ID ($CONTAINER_NAME)"
            
            # Reiniciar container
            docker restart $CONTAINER_ID
            
            # Aguardar reinicialização
            log "Aguardando reinicialização..."
            sleep 10
            
            # Verificar se está rodando
            if docker ps | grep -q $CONTAINER_ID; then
                log "✅ Container reiniciado com sucesso!"
                
                # Verificar logs
                log "Verificando logs..."
                docker logs --tail 10 $CONTAINER_ID
                
                log "✅ Deploy concluído!"
            else
                error "❌ Container não está rodando após reinicialização"
                exit 1
            fi
        else
            # Fallback: tentar PM2
            warn "Container não encontrado, tentando PM2..."
            if command -v pm2 >/dev/null 2>&1; then
                pm2 restart financaskvm || pm2 start npm --name "financaskvm" -- start
                pm2 status financaskvm
                log "✅ Deploy via PM2 concluído!"
            else
                error "❌ Nem container nem PM2 encontrados"
                exit 1
            fi
        fi
EOF
    
    if [ $? -eq 0 ]; then
        info "🎉 Deploy realizado com sucesso!"
        info "🌐 Aplicação disponível em: $APP_URL"
        
        # Testar aplicação
        log "Testando aplicação..."
        sleep 3
        
        if curl -s -o /dev/null -w "%{http_code}" $APP_URL | grep -q "200\|302"; then
            log "✅ Aplicação está acessível!"
        else
            warn "⚠️  Aplicação pode não estar acessível. Verifique manualmente."
        fi
    else
        error "❌ Erro no deploy do servidor"
        exit 1
    fi
else
    error "❌ Erro no push para GitHub"
    exit 1
fi

echo ""
info "📋 Comandos úteis:"
info "- Ver logs: ssh $KVM_USER@$KVM_HOST 'docker logs -f \$(docker ps | grep financaskvm | awk \"{print \\\$1}\" | head -1)'"
info "- Status: ssh $KVM_USER@$KVM_HOST 'docker ps | grep financaskvm'"
echo ""
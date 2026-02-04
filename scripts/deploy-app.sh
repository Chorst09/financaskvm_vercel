#!/bin/bash

# Script de deploy da aplicação Finanças Zen
# Execute após configurar o servidor: bash deploy-app.sh

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para log colorido
log() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

info() {
    echo -e "${BLUE}[DEPLOY]${NC} $1"
}

# Verificar se está rodando como root
if [ "$EUID" -ne 0 ]; then
    error "Este script deve ser executado como root"
    exit 1
fi

# Configurações
APP_DIR="/var/www/financas-zen"
REPO_URL="https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git"  # Altere aqui
DOMAIN="seudominio.com"  # Altere aqui
DB_PASSWORD="financas_zen_2024!"  # Altere aqui

info "🚀 Iniciando deploy da aplicação Finanças Zen..."

# Solicitar informações do usuário
read -p "URL do repositório Git: " REPO_URL
read -p "Domínio (ex: financas.seudominio.com): " DOMAIN
read -s -p "Senha do banco de dados: " DB_PASSWORD
echo ""

# Parar aplicação se estiver rodando
if pm2 list | grep -q "financas-zen"; then
    log "Parando aplicação existente..."
    pm2 stop financas-zen || true
    pm2 delete financas-zen || true
fi

# Remover diretório existente se houver
if [ -d "$APP_DIR" ]; then
    log "Removendo instalação anterior..."
    rm -rf "$APP_DIR"
fi

# Clonar repositório
log "Clonando repositório..."
git clone "$REPO_URL" "$APP_DIR"
cd "$APP_DIR"

# Configurar permissões
chown -R www-data:www-data "$APP_DIR"

# Instalar dependências
log "Instalando dependências..."
npm install --production

# Gerar chave secreta para NextAuth
NEXTAUTH_SECRET=$(openssl rand -base64 32)

# Criar arquivo de ambiente
log "Configurando variáveis de ambiente..."
cat > .env.local << EOF
# Database
DATABASE_URL=postgresql://financas_user:${DB_PASSWORD}@localhost:5432/financas_zen

# NextAuth
NEXTAUTH_URL=https://${DOMAIN}
NEXTAUTH_SECRET=${NEXTAUTH_SECRET}

# Google Maps API Key (configure se necessário)
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=

# Google OAuth (configure se necessário)
NEXT_PUBLIC_GOOGLE_API_KEY=
NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID=
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Cron Job Secret
CRON_SECRET=$(openssl rand -base64 32)

# Admin Email
ADMIN_EMAIL=admin@${DOMAIN}

# Email Service (configure se necessário)
# RESEND_API_KEY=
EOF

# Gerar cliente Prisma e executar migrações
log "Configurando banco de dados..."
npx prisma generate
npx prisma db push

# Executar seed se existir
if [ -f "prisma/seed.ts" ]; then
    log "Executando seed do banco..."
    npx prisma db seed || warn "Seed falhou, continuando..."
fi

# Build da aplicação
log "Fazendo build da aplicação..."
npm run build

# Criar configuração do Nginx
log "Configurando Nginx..."
cat > /etc/nginx/sites-available/financas-zen << EOF
server {
    listen 80;
    server_name ${DOMAIN} www.${DOMAIN};

    # Redirecionar para HTTPS
    return 301 https://\$server_name\$request_uri;
}

server {
    listen 443 ssl http2;
    server_name ${DOMAIN} www.${DOMAIN};

    # SSL será configurado pelo Certbot
    
    # Configurações de segurança
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # Configurações de proxy
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
        proxy_read_timeout 86400;
        
        # Configurações de buffer
        proxy_buffering on;
        proxy_buffer_size 128k;
        proxy_buffers 4 256k;
        proxy_busy_buffers_size 256k;
    }

    # Cache para arquivos estáticos
    location /_next/static/ {
        proxy_pass http://localhost:3000;
        proxy_cache_valid 200 1y;
        add_header Cache-Control "public, immutable";
    }

    # Configurações para uploads
    client_max_body_size 10M;
    
    # Logs
    access_log /var/log/nginx/financas-zen.access.log;
    error_log /var/log/nginx/financas-zen.error.log;
}
EOF

# Ativar site
ln -sf /etc/nginx/sites-available/financas-zen /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Testar configuração do Nginx
nginx -t

# Recarregar Nginx
systemctl reload nginx

# Criar configuração do PM2
log "Configurando PM2..."
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'financas-zen',
    script: 'npm',
    args: 'start',
    cwd: '${APP_DIR}',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '${APP_DIR}/logs/err.log',
    out_file: '${APP_DIR}/logs/out.log',
    log_file: '${APP_DIR}/logs/combined.log',
    time: true
  }]
}
EOF

# Criar diretório de logs
mkdir -p "${APP_DIR}/logs"
chown -R www-data:www-data "${APP_DIR}/logs"

# Iniciar aplicação com PM2
log "Iniciando aplicação..."
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd -u root --hp /root

# Aguardar aplicação iniciar
sleep 10

# Verificar se aplicação está rodando
if pm2 list | grep -q "online.*financas-zen"; then
    log "✅ Aplicação iniciada com sucesso!"
else
    error "❌ Falha ao iniciar aplicação"
    pm2 logs financas-zen --lines 20
    exit 1
fi

# Configurar SSL com Let's Encrypt
log "Configurando SSL..."
if command -v certbot &> /dev/null; then
    certbot --nginx -d "$DOMAIN" -d "www.$DOMAIN" --non-interactive --agree-tos --email "admin@$DOMAIN" || warn "Falha ao configurar SSL automaticamente"
else
    warn "Certbot não encontrado. Configure SSL manualmente."
fi

# Criar script de atualização
log "Criando script de atualização..."
cat > /root/update-app.sh << 'EOF'
#!/bin/bash
set -e

APP_DIR="/var/www/financas-zen"
cd "$APP_DIR"

echo "Atualizando aplicação..."
git pull origin main
npm install --production
npm run build

echo "Reiniciando aplicação..."
pm2 restart financas-zen

echo "Aplicação atualizada com sucesso!"
EOF

chmod +x /root/update-app.sh

# Criar script de status
log "Criando script de status..."
cat > /root/app-status.sh << 'EOF'
#!/bin/bash

echo "=== Status da Aplicação Finanças Zen ==="
echo ""

echo "--- PM2 Status ---"
pm2 status

echo ""
echo "--- Últimos logs ---"
pm2 logs financas-zen --lines 10

echo ""
echo "--- Status dos Serviços ---"
systemctl status nginx --no-pager -l | head -10
systemctl status postgresql --no-pager -l | head -10

echo ""
echo "--- Uso de Recursos ---"
free -h
df -h /

echo ""
echo "--- Conexões de Rede ---"
ss -tuln | grep -E ':(80|443|3000|5432)'

echo ""
echo "--- Últimos acessos ---"
tail -5 /var/log/nginx/financas-zen.access.log
EOF

chmod +x /root/app-status.sh

info "✅ Deploy concluído com sucesso!"
info ""
info "🌐 Aplicação disponível em: https://$DOMAIN"
info ""
info "📋 Comandos úteis:"
info "- Ver status: /root/app-status.sh"
info "- Atualizar app: /root/update-app.sh"
info "- Backup DB: /root/backup-db.sh"
info "- Logs em tempo real: pm2 logs financas-zen"
info "- Reiniciar app: pm2 restart financas-zen"
info ""
info "📁 Arquivos importantes:"
info "- Aplicação: $APP_DIR"
info "- Configuração Nginx: /etc/nginx/sites-available/financas-zen"
info "- Logs da aplicação: $APP_DIR/logs/"
info "- Logs do Nginx: /var/log/nginx/financas-zen.*"
info ""
warn "🔒 IMPORTANTE:"
warn "1. Altere as senhas padrão do banco de dados"
warn "2. Configure as APIs do Google se necessário"
warn "3. Configure o email service (Resend/SendGrid)"
warn "4. Teste todas as funcionalidades"
warn "5. Configure monitoramento adicional se necessário"
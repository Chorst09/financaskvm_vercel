#!/bin/bash

# Script de Deploy para Novo Servidor KVM
# Uso: ./deploy-new-server.sh

set -e

echo "🚀 Iniciando deploy para novo servidor KVM..."

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Função para imprimir com cor
print_step() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# 1. Verificar pré-requisitos
echo ""
echo "📋 Verificando pré-requisitos..."

if ! command -v node &> /dev/null; then
    print_error "Node.js não está instalado"
    exit 1
fi
print_step "Node.js $(node -v) encontrado"

if ! command -v npm &> /dev/null; then
    print_error "npm não está instalado"
    exit 1
fi
print_step "npm $(npm -v) encontrado"

if ! command -v git &> /dev/null; then
    print_error "Git não está instalado"
    exit 1
fi
print_step "Git $(git -v | awk '{print $3}') encontrado"

# 2. Verificar arquivo .env.production
echo ""
echo "🔐 Verificando configuração de ambiente..."

if [ ! -f .env.production ]; then
    print_error ".env.production não encontrado"
    echo "Por favor, crie o arquivo .env.production baseado em .env.production.example"
    exit 1
fi
print_step ".env.production encontrado"

# Verificar variáveis críticas
if ! grep -q "DATABASE_URL" .env.production; then
    print_error "DATABASE_URL não configurado em .env.production"
    exit 1
fi
print_step "DATABASE_URL configurado"

if ! grep -q "NEXTAUTH_SECRET" .env.production; then
    print_error "NEXTAUTH_SECRET não configurado em .env.production"
    exit 1
fi
print_step "NEXTAUTH_SECRET configurado"

# 3. Instalar dependências
echo ""
echo "📦 Instalando dependências..."
npm ci --legacy-peer-deps
print_step "Dependências instaladas"

# 4. Gerar Prisma Client
echo ""
echo "🗄️  Configurando banco de dados..."
npx prisma generate
print_step "Prisma Client gerado"

# 5. Executar migrações
echo ""
echo "🔄 Executando migrações do banco..."
if npx prisma migrate deploy; then
    print_step "Migrações executadas com sucesso"
else
    print_warning "Migrate deploy falhou, tentando db push..."
    npx prisma db push
    print_step "Banco sincronizado com db push"
fi

# 6. Build
echo ""
echo "🔨 Compilando aplicação..."
npm run build
print_step "Build concluído"

# 7. Verificar PM2
echo ""
echo "⚙️  Configurando PM2..."

if ! command -v pm2 &> /dev/null; then
    print_warning "PM2 não está instalado globalmente, instalando..."
    npm install -g pm2
fi
print_step "PM2 disponível"

# 8. Iniciar com PM2
echo ""
echo "🚀 Iniciando aplicação com PM2..."

# Parar instância anterior se existir
pm2 delete financaskvm 2>/dev/null || true

# Criar arquivo ecosystem.config.js se não existir
if [ ! -f ecosystem.config.js ]; then
    cat > ecosystem.config.js << 'EOF'
module.exports = {
  apps: [{
    name: 'financaskvm',
    script: 'npm',
    args: 'start',
    cwd: process.cwd(),
    env: {
      NODE_ENV: 'production'
    },
    instances: 1,
    exec_mode: 'fork',
    max_memory_restart: '1G',
    error_file: './logs/error.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
};
EOF
    print_step "ecosystem.config.js criado"
fi

# Criar diretório de logs
mkdir -p logs

# Iniciar PM2
pm2 start ecosystem.config.js
print_step "Aplicação iniciada com PM2"

# Salvar configuração PM2
pm2 save
print_step "Configuração PM2 salva"

# 9. Verificar saúde
echo ""
echo "🏥 Verificando saúde da aplicação..."

sleep 3

if pm2 status | grep -q "online"; then
    print_step "Aplicação está online"
else
    print_error "Aplicação não está respondendo"
    pm2 logs financaskvm
    exit 1
fi

# 10. Resumo
echo ""
echo "════════════════════════════════════════"
echo -e "${GREEN}✓ Deploy concluído com sucesso!${NC}"
echo "════════════════════════════════════════"
echo ""
echo "📊 Status:"
pm2 status
echo ""
echo "📝 Próximos passos:"
echo "1. Verificar logs: pm2 logs financaskvm"
echo "2. Configurar Nginx como reverse proxy"
echo "3. Testar acesso: curl http://localhost:3000"
echo "4. Configurar SSL/TLS com Certbot"
echo ""
echo "🔗 Documentação: Veja MIGRATION_GUIDE.md para mais detalhes"

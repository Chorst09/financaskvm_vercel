#!/bin/bash
# ============================================================
# SCRIPT DE DEPLOY - FinancasZen no Servidor Integrator
# Porta: 3005
# Executar como root no servidor: bash deploy-servidor.sh
# ============================================================

set -e

APP_DIR="/var/www/financaszen"
APP_NAME="financaszen"
PORT=3005
DB_USER="Chorst"
DB_PASS='Double@@2026'
DB_NAME="financaszen"
DB_PORT="5432"
NEXTAUTH_URL="https://financas.chorstconsult.com.br"

echo "======================================"
echo "  DEPLOY FINANCASZEN - PORTA $PORT"
echo "======================================"

# 1. Criar diretório
echo "[1/8] Preparando diretório..."
mkdir -p $APP_DIR
cd $APP_DIR

# 2. Verificar se já existe e atualizar ou clonar
if [ -d ".git" ]; then
  echo "[2/8] Atualizando repositório..."
  git pull origin main
else
  echo "[2/8] Clonando repositório..."
  # Usar o token do GitHub se disponível
  if [ -n "$GITHUB_TOKEN" ]; then
    git clone https://$GITHUB_TOKEN@github.com/Chorst09/financaskvm_vercel.git .
  else
    echo "ERRO: Configure GITHUB_TOKEN antes de executar"
    echo "export GITHUB_TOKEN=seu_token_aqui"
    exit 1
  fi
fi

# 3. Criar .env.production
echo "[3/8] Configurando variáveis de ambiente..."
cat > .env.production << EOF
DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@localhost:${DB_PORT}/${DB_NAME}"
NEXTAUTH_URL=${NEXTAUTH_URL}
NEXTAUTH_SECRET=$(openssl rand -base64 32)
NODE_ENV=production
PORT=${PORT}
EOF

# 4. Instalar dependências com limite de memória
echo "[4/8] Instalando dependências..."
NODE_OPTIONS="--max-old-space-size=1024" npm install --production=false

# 5. Gerar Prisma Client
echo "[5/8] Gerando Prisma Client..."
npx prisma generate

# 6. Rodar migrations
echo "[6/8] Rodando migrations do banco..."
DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@localhost:${DB_PORT}/${DB_NAME}" \
  npx prisma migrate deploy

# 7. Build com limite de memória
echo "[7/8] Fazendo build (pode demorar 5-10 min)..."
NODE_OPTIONS="--max-old-space-size=2048" npm run build

# 8. Configurar PM2
echo "[8/8] Configurando PM2..."
pm2 delete $APP_NAME 2>/dev/null || true
pm2 start npm --name "$APP_NAME" -- start -- -p $PORT
pm2 save
pm2 startup

echo ""
echo "======================================"
echo "  DEPLOY CONCLUÍDO!"
echo "  App rodando em: http://localhost:$PORT"
echo "======================================"
echo ""
echo "Próximos passos:"
echo "1. Configure o Nginx (execute: bash /var/www/financaszen/SCRIPTS/setup-nginx.sh)"
echo "2. Acesse: $NEXTAUTH_URL"

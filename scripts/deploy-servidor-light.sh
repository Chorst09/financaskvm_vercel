#!/bin/bash
# ============================================================
# DEPLOY LEVE - Build local + Upload para servidor
# Evita build no servidor (economiza RAM)
# ============================================================

set -e

SERVER_IP="209.50.241.25"
SERVER_USER="root"
SERVER_DIR="/var/www/financaszen"
PORT=3005
DB_USER="Chorst"
DB_PASS='Double@@2026'
DB_NAME="financaszen"
NEXTAUTH_URL="https://financas.chorstconsult.com.br"

echo "======================================"
echo "  DEPLOY LEVE - FINANCASZEN"
echo "======================================"

# 1. Build local
echo "[1/6] Fazendo build local..."
npm install
npx prisma generate
NODE_OPTIONS="--max-old-space-size=4096" npm run build

# 2. Criar pacote para upload
echo "[2/6] Criando pacote..."
tar -czf /tmp/financaszen-build.tar.gz \
  .next \
  public \
  node_modules \
  package*.json \
  prisma \
  next.config.js

# 3. Enviar para servidor
echo "[3/6] Enviando para servidor..."
scp -o StrictHostKeyChecking=no /tmp/financaszen-build.tar.gz $SERVER_USER@$SERVER_IP:/tmp/

# 4. Descompactar e configurar no servidor
echo "[4/6] Configurando no servidor..."
ssh -o StrictHostKeyChecking=no $SERVER_USER@$SERVER_IP << ENDSSH
set -e

# Criar diretório
mkdir -p $SERVER_DIR
cd $SERVER_DIR

# Descompactar
tar -xzf /tmp/financaszen-build.tar.gz
rm /tmp/financaszen-build.tar.gz

# Criar .env.production
cat > .env.production << EOF
DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@localhost:${DB_PORT}/${DB_NAME}"
NEXTAUTH_URL=${NEXTAUTH_URL}
NEXTAUTH_SECRET=\$(openssl rand -base64 32)
NODE_ENV=production
PORT=${PORT}
EOF

# Rodar migrations
DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@localhost:${DB_PORT}/${DB_NAME}" \
  npx prisma migrate deploy

echo "Arquivos instalados!"
ENDSSH

# 5. Configurar PM2
echo "[5/6] Configurando PM2..."
ssh -o StrictHostKeyChecking=no $SERVER_USER@$SERVER_IP << 'ENDSSH'
cd /var/www/financaszen

# Parar processo antigo
pm2 delete financaszen 2>/dev/null || true

# Iniciar novo processo
pm2 start npm --name "financaszen" -- start -- -p 3005
pm2 save
pm2 startup

echo "PM2 configurado!"
ENDSSH

# 6. Limpar
echo "[6/6] Limpando arquivos temporários..."
rm /tmp/financaszen-build.tar.gz

echo ""
echo "======================================"
echo "  DEPLOY CONCLUÍDO!"
echo "  App rodando em: http://$SERVER_IP:$PORT"
echo "======================================"
echo ""
echo "Verificar status:"
echo "  ssh $SERVER_USER@$SERVER_IP 'pm2 status'"
echo ""
echo "Ver logs:"
echo "  ssh $SERVER_USER@$SERVER_IP 'pm2 logs financaszen'"

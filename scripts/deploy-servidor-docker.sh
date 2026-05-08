#!/bin/bash
# ============================================================
# DEPLOY OTIMIZADO COM DOCKER - FinancasZen
# Porta: 3005
# Build local + deploy no servidor
# ============================================================

set -e

APP_NAME="financaszen"
PORT=3005
SERVER_IP="209.50.241.25"
SERVER_USER="root"
SERVER_DIR="/var/www/financaszen"
DB_USER="Chorst"
DB_PASS='Double@@2026'
DB_NAME="financaszen"
DB_PORT="5432"
NEXTAUTH_URL="https://financas.chorstconsult.com.br"

echo "======================================"
echo "  DEPLOY DOCKER - FINANCASZEN"
echo "======================================"

# 1. Build local da imagem Docker
echo "[1/5] Fazendo build local da imagem Docker..."
docker build -t $APP_NAME:latest .

# 2. Salvar imagem em arquivo
echo "[2/5] Salvando imagem Docker..."
docker save $APP_NAME:latest | gzip > /tmp/$APP_NAME.tar.gz

# 3. Enviar para o servidor
echo "[3/5] Enviando imagem para o servidor..."
scp -o StrictHostKeyChecking=no /tmp/$APP_NAME.tar.gz $SERVER_USER@$SERVER_IP:/tmp/

# 4. Carregar e executar no servidor
echo "[4/5] Carregando imagem no servidor..."
ssh -o StrictHostKeyChecking=no $SERVER_USER@$SERVER_IP << 'ENDSSH'
set -e

# Carregar imagem
docker load < /tmp/financaszen.tar.gz

# Parar container antigo
docker stop financaszen 2>/dev/null || true
docker rm financaszen 2>/dev/null || true

# Executar novo container
docker run -d \
  --name financaszen \
  --restart unless-stopped \
  -p 3005:3000 \
  -e DATABASE_URL="postgresql://Chorst:Double@@2026@host.docker.internal:5432/financaszen" \
  -e NEXTAUTH_URL="https://financas.chorstconsult.com.br" \
  -e NEXTAUTH_SECRET="$(openssl rand -base64 32)" \
  -e NODE_ENV=production \
  --add-host=host.docker.internal:host-gateway \
  financaszen:latest

# Limpar
rm /tmp/financaszen.tar.gz

echo "Container iniciado!"
docker ps | grep financaszen
ENDSSH

# 5. Limpar arquivo local
echo "[5/5] Limpando arquivos temporários..."
rm /tmp/$APP_NAME.tar.gz

echo ""
echo "======================================"
echo "  DEPLOY CONCLUÍDO!"
echo "  App rodando em: http://$SERVER_IP:$PORT"
echo "======================================"
echo ""
echo "Verificar logs:"
echo "  ssh $SERVER_USER@$SERVER_IP 'docker logs -f financaszen'"

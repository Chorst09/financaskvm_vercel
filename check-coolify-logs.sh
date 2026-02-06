#!/bin/bash

# ============================================
# VERIFICAR LOGS DO COOLIFY
# ============================================

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🔍 VERIFICAR LOGS DO CONTAINER COOLIFY"
echo "═══════════════════════════════════════════════════════"
echo ""

SERVER="root@72.60.195.200"

ssh "$SERVER" << 'REMOTE_SCRIPT'
#!/bin/bash

set -e

echo "📋 Step 1: Listar containers do Coolify..."
docker ps | grep financaskvm || docker ps
echo ""

echo "📋 Step 2: Encontrar o container da aplicação..."
CONTAINER_ID=$(docker ps | grep financaskvm | grep -v helper | awk '{print $1}' | head -1)

if [ -z "$CONTAINER_ID" ]; then
    echo "❌ Container não encontrado!"
    echo "Containers disponíveis:"
    docker ps
    exit 1
fi

echo "✅ Container encontrado: $CONTAINER_ID"
echo ""

echo "📋 Step 3: Ver logs do container (últimas 50 linhas)..."
docker logs $CONTAINER_ID --tail 50
echo ""

echo "📋 Step 4: Verificar variáveis de ambiente..."
docker exec $CONTAINER_ID env | grep DATABASE_URL || echo "DATABASE_URL não encontrada"
echo ""

echo "📋 Step 5: Testar conexão com banco de dados..."
docker exec $CONTAINER_ID sh -c 'apk add --no-cache postgresql-client 2>/dev/null && psql "$DATABASE_URL" -c "SELECT version();"' || echo "Erro ao conectar ao banco"
echo ""

REMOTE_SCRIPT

echo ""
echo "═══════════════════════════════════════════════════════"
echo "✅ VERIFICAÇÃO COMPLETA"
echo "═══════════════════════════════════════════════════════"
echo ""

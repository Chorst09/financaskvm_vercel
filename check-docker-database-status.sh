#!/bin/bash

# ============================================
# VERIFICAR STATUS COMPLETO - DOCKER E DATABASE
# ============================================

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "🔍 VERIFICAÇÃO COMPLETA - DOCKER E DATABASE"
echo "═══════════════════════════════════════════════════════"
echo ""

SERVER="root@72.60.195.200"

ssh "$SERVER" << 'REMOTE_SCRIPT'
#!/bin/bash

set -e

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📦 PARTE 1: STATUS DOS CONTAINERS DOCKER"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo "📋 Containers em execução:"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""

echo "📋 Containers da aplicação financaskvm:"
docker ps | grep financaskvm || echo "❌ Nenhum container financaskvm encontrado"
echo ""

echo "📋 Uso de recursos dos containers:"
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🗄️  PARTE 2: STATUS DO POSTGRESQL"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo "📋 Status do serviço PostgreSQL:"
systemctl status postgresql --no-pager | head -5
echo ""

echo "📋 PostgreSQL está escutando em:"
sudo netstat -tlnp | grep 5432 || ss -tlnp | grep 5432
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 PARTE 3: VERIFICAR TABELAS DO BANCO DE DADOS"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

DB_PASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"

echo "📋 Listando todas as tabelas:"
PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -c "\dt" 2>/dev/null || echo "❌ Erro ao conectar ao banco"
echo ""

echo "📋 Contando registros em cada tabela:"
PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres << 'SQL'
SELECT 
    schemaname,
    tablename,
    (SELECT COUNT(*) FROM "User") as users_count,
    (SELECT COUNT(*) FROM "Account") as accounts_count,
    (SELECT COUNT(*) FROM "Session") as sessions_count,
    (SELECT COUNT(*) FROM "Transaction") as transactions_count,
    (SELECT COUNT(*) FROM "Category") as categories_count,
    (SELECT COUNT(*) FROM "Budget") as budgets_count,
    (SELECT COUNT(*) FROM "Goal") as goals_count,
    (SELECT COUNT(*) FROM "Vehicle") as vehicles_count,
    (SELECT COUNT(*) FROM "CreditCard") as credit_cards_count,
    (SELECT COUNT(*) FROM "LicensePlan") as license_plans_count
FROM pg_tables 
WHERE schemaname = 'public' 
LIMIT 1;
SQL
echo ""

echo "📋 Verificando usuários cadastrados:"
PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -c 'SELECT id, email, name, role, status FROM "User" LIMIT 10;' 2>/dev/null || echo "❌ Erro ao buscar usuários"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🔌 PARTE 4: VERIFICAR CONECTIVIDADE"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo "📋 Testar conexão do host para PostgreSQL:"
PGPASSWORD="$DB_PASSWORD" psql -h 127.0.0.1 -U postgres -d postgres -c "SELECT 'Conexão OK' as status;" 2>/dev/null && echo "✅ Conexão do host funcionando" || echo "❌ Erro na conexão do host"
echo ""

echo "📋 Testar conexão do Docker para PostgreSQL:"
CONTAINER_ID=$(docker ps | grep financaskvm | grep -v helper | awk '{print $1}' | head -1)
if [ ! -z "$CONTAINER_ID" ]; then
    echo "Container ID: $CONTAINER_ID"
    docker exec $CONTAINER_ID sh -c 'apk add --no-cache postgresql-client 2>/dev/null >/dev/null && echo "Cliente PostgreSQL instalado"'
    docker exec $CONTAINER_ID sh -c 'psql "postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@72.60.195.200:5432/postgres" -c "SELECT '\''Conexão do Docker OK'\'' as status;"' 2>/dev/null && echo "✅ Conexão do Docker funcionando" || echo "❌ Erro na conexão do Docker"
else
    echo "❌ Container não encontrado"
fi
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🚀 PARTE 5: STATUS DO PM2"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo "📋 Processos PM2:"
pm2 list || echo "❌ PM2 não está rodando ou não tem processos"
echo ""

REMOTE_SCRIPT

echo ""
echo "═══════════════════════════════════════════════════════"
echo "✅ VERIFICAÇÃO COMPLETA FINALIZADA"
echo "═══════════════════════════════════════════════════════"
echo ""

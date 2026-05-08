#!/bin/bash

# Script para criar tabelas no Cloudflare D1
# Usa curl para executar cada comando SQL

export CLOUDFLARE_ACCOUNT_ID="9359b3ca25a0035c211a8cbf3f76b851"
export CLOUDFLARE_D1_DATABASE_ID="1505c883-afa9-4c29-a00f-f9760e80b6ce"
export CLOUDFLARE_D1_API_TOKEN="W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK"

API_URL="https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/d1/database/$CLOUDFLARE_D1_DATABASE_ID/query"

echo "🚀 Criando tabelas no Cloudflare D1..."
echo ""

# Função para executar query
execute_query() {
    local sql="$1"
    curl -s -X POST "$API_URL" \
      -H "Authorization: Bearer $CLOUDFLARE_D1_API_TOKEN" \
      -H "Content-Type: application/json" \
      -d "{\"sql\": $(echo "$sql" | jq -Rs .)}"
}

# Criar tabelas principais
echo "📝 Criando tabelas..."
echo ""

# Tabelas de autenticação
echo "1️⃣  Tabelas de autenticação..."
execute_query "CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT, password TEXT, role TEXT DEFAULT 'user', status TEXT DEFAULT 'active', createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP);" > /dev/null
execute_query "CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, userId TEXT NOT NULL, type TEXT NOT NULL, provider TEXT NOT NULL, providerAccountId TEXT NOT NULL, UNIQUE(provider, providerAccountId), FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE);" > /dev/null
execute_query "CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, sessionToken TEXT UNIQUE NOT NULL, userId TEXT NOT NULL, expires TEXT NOT NULL, FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE);" > /dev/null
echo "   ✅ Concluído"

# Tabelas de contas bancárias
echo "2️⃣  Tabelas de contas bancárias..."
execute_query "CREATE TABLE IF NOT EXISTS bank_accounts (id TEXT PRIMARY KEY, userId TEXT NOT NULL, name TEXT NOT NULL, accountNumber TEXT NOT NULL, balance REAL DEFAULT 0, accountType TEXT NOT NULL, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(userId, accountNumber), FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE);" > /dev/null
echo "   ✅ Concluído"

# Tabelas de cartões de crédito
echo "3️⃣  Tabelas de cartões de crédito..."
execute_query "CREATE TABLE IF NOT EXISTS credit_cards (id TEXT PRIMARY KEY, userId TEXT NOT NULL, name TEXT NOT NULL, cardNumber TEXT NOT NULL, limit REAL DEFAULT 0, currentBalance REAL DEFAULT 0, dueDay INTEGER NOT NULL, closingDay INTEGER NOT NULL, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE);" > /dev/null
echo "   ✅ Concluído"

# Tabelas de categorias
echo "4️⃣  Tabelas de categorias..."
execute_query "CREATE TABLE IF NOT EXISTS categories (id TEXT PRIMARY KEY, userId TEXT NOT NULL, name TEXT NOT NULL, type TEXT NOT NULL, color TEXT DEFAULT '#3b82f6', createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE);" > /dev/null
echo "   ✅ Concluído"

# Tabelas de transações
echo "5️⃣  Tabelas de transações..."
execute_query "CREATE TABLE IF NOT EXISTS transactions (id TEXT PRIMARY KEY, userId TEXT NOT NULL, description TEXT NOT NULL, amount REAL NOT NULL, type TEXT NOT NULL, date TEXT NOT NULL, status TEXT DEFAULT 'completed', categoryId TEXT, bankAccountId TEXT, creditCardId TEXT, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY (categoryId) REFERENCES categories(id), FOREIGN KEY (bankAccountId) REFERENCES bank_accounts(id), FOREIGN KEY (creditCardId) REFERENCES credit_cards(id));" > /dev/null
echo "   ✅ Concluído"

# Tabelas de metas financeiras
echo "6️⃣  Tabelas de metas financeiras..."
execute_query "CREATE TABLE IF NOT EXISTS financial_goals (id TEXT PRIMARY KEY, userId TEXT NOT NULL, name TEXT NOT NULL, targetAmount REAL NOT NULL, currentAmount REAL DEFAULT 0, deadline TEXT NOT NULL, status TEXT DEFAULT 'active', createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE);" > /dev/null
echo "   ✅ Concluído"

# Tabelas de veículos
echo "7️⃣  Tabelas de veículos..."
execute_query "CREATE TABLE IF NOT EXISTS vehicles (id TEXT PRIMARY KEY, userId TEXT NOT NULL, name TEXT NOT NULL, brand TEXT NOT NULL, model TEXT NOT NULL, year INTEGER NOT NULL, licensePlate TEXT NOT NULL, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(userId, licensePlate), FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE);" > /dev/null
execute_query "CREATE TABLE IF NOT EXISTS vehicle_expenses (id TEXT PRIMARY KEY, userId TEXT NOT NULL, vehicleId TEXT NOT NULL, description TEXT NOT NULL, amount REAL NOT NULL, type TEXT NOT NULL, date TEXT NOT NULL, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON DELETE CASCADE);" > /dev/null
execute_query "CREATE TABLE IF NOT EXISTS vehicle_history (id TEXT PRIMARY KEY, userId TEXT NOT NULL, vehicleId TEXT NOT NULL, eventType TEXT NOT NULL, title TEXT NOT NULL, description TEXT, eventDate TEXT NOT NULL, odometer INTEGER, amount REAL, location TEXT, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY (vehicleId) REFERENCES vehicles(id) ON DELETE CASCADE);" > /dev/null
echo "   ✅ Concluído"

# Tabelas de previsões
echo "8️⃣  Tabelas de previsões..."
execute_query "CREATE TABLE IF NOT EXISTS forecast_items (id TEXT PRIMARY KEY, userId TEXT NOT NULL, description TEXT NOT NULL, amount REAL NOT NULL, type TEXT NOT NULL, category TEXT NOT NULL, date TEXT NOT NULL, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE);" > /dev/null
echo "   ✅ Concluído"

# Tabelas de licenças
echo "9️⃣  Tabelas de licenças..."
execute_query "CREATE TABLE IF NOT EXISTS license_plans (id TEXT PRIMARY KEY, name TEXT UNIQUE NOT NULL, displayName TEXT NOT NULL, durationDays INTEGER NOT NULL, price REAL NOT NULL, isActive INTEGER DEFAULT 1, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP);" > /dev/null
execute_query "CREATE TABLE IF NOT EXISTS licenses (id TEXT PRIMARY KEY, userId TEXT NOT NULL, planId TEXT NOT NULL, licenseKey TEXT UNIQUE NOT NULL, status TEXT DEFAULT 'active', expiryDate TEXT NOT NULL, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY (planId) REFERENCES license_plans(id));" > /dev/null
echo "   ✅ Concluído"

# Tabelas de famílias
echo "🔟 Tabelas de famílias..."
execute_query "CREATE TABLE IF NOT EXISTS families (id TEXT PRIMARY KEY, name TEXT NOT NULL, createdAt TEXT DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT DEFAULT CURRENT_TIMESTAMP);" > /dev/null
execute_query "CREATE TABLE IF NOT EXISTS family_members (id TEXT PRIMARY KEY, familyId TEXT, userId TEXT NOT NULL, role TEXT DEFAULT 'member', joinedAt TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(familyId, userId), FOREIGN KEY (familyId) REFERENCES families(id) ON DELETE CASCADE, FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE);" > /dev/null
echo "   ✅ Concluído"

echo ""
echo "=" * 70
echo "✅ Tabelas criadas com sucesso!"
echo "=" * 70
echo ""

# Verificar tabelas
echo "📋 Verificando tabelas..."
echo ""

RESULT=$(curl -s -X POST "$API_URL" \
  -H "Authorization: Bearer $CLOUDFLARE_D1_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"sql": "SELECT name FROM sqlite_master WHERE type='"'"'table'"'"' AND name NOT LIKE '"'"'_cf_%'"'"' ORDER BY name;"}')

TABLES=$(echo "$RESULT" | jq -r '.result[0].results[] | .name' 2>/dev/null)
TABLE_COUNT=$(echo "$TABLES" | grep -c . || echo 0)

echo "✅ $TABLE_COUNT tabelas criadas:"
echo ""

echo "$TABLES" | while read table; do
    if [ -n "$table" ]; then
        COUNT_RESULT=$(curl -s -X POST "$API_URL" \
          -H "Authorization: Bearer $CLOUDFLARE_D1_API_TOKEN" \
          -H "Content-Type: application/json" \
          -d "{\"sql\": \"SELECT COUNT(*) as count FROM $table;\"}")
        
        COUNT=$(echo "$COUNT_RESULT" | jq -r '.result[0].results[0].count' 2>/dev/null || echo "0")
        printf "  %-40s %s registros\n" "• $table" "$COUNT"
    fi
done

echo ""
echo "✅ Processo concluído!"
echo ""
echo "📝 Próximos passos:"
echo "1. Migre dados do PostgreSQL para D1"
echo "2. Adapte o código para usar D1"
echo "3. Teste todas as funcionalidades"
echo ""

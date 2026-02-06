#!/bin/bash

# Script para restaurar despesas de veículos no servidor KVM
# Execute este script via SSH no servidor KVM

echo "🚗 Restaurando despesas de veículos no servidor KVM..."
echo ""

# Credenciais do banco de dados
DB_URL="postgresql://postgres:00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7@127.0.0.1:5432/postgres"

# Navegar para o diretório do projeto
cd /home/financaskvm/app

# Executar o script TypeScript
echo "Executando script de restauração..."
npx tsx SCRIPTS/restore-vehicle-expenses.ts

echo ""
echo "✅ Restauração concluída!"
echo ""
echo "Para verificar o total de despesas:"
echo "  psql \"$DB_URL\" -c \"SELECT COUNT(*) as total FROM \\\"VehicleExpense\\\";\""
echo ""
echo "Para listar todas as despesas:"
echo "  psql \"$DB_URL\" -c \"SELECT id, description, amount, date, odometer FROM \\\"VehicleExpense\\\" ORDER BY date DESC;\""

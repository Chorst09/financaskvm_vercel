#!/bin/bash

# Script para restaurar despesas de veículos no servidor KVM
# Execute este script no servidor KVM

echo "🚗 Restaurando despesas de veículos..."
echo ""

# Navigate to project directory
cd /home/financaskvm/app

# Load environment variables
source .env.production

# Run the restore script
npx tsx SCRIPTS/restore-vehicle-expenses.ts

echo ""
echo "✅ Restauração concluída!"

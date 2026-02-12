#!/bin/bash

echo "🔍 Verificando dados restaurados diretamente no banco de dados..."
echo "=============================================================="
echo ""

ssh root@72.60.195.200 << 'EOF'

# Defina a senha do banco de dados para a sessão
export PGPASSWORD="00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"

echo "📊 Contagem de registros nas principais tabelas:"
echo "+-----------------------+----------+"
echo "| Tabela                | Contagem |"
echo "+-----------------------+----------+"

# Função para executar a contagem e formatar a saída
run_count() {
    TABLE_NAME=$1
    # Executa o psql, remove espaços em branco e pega o resultado
    COUNT=$(psql -h 127.0.0.1 -U postgres -d postgres -t -c "SELECT COUNT(*) FROM \"$TABLE_NAME\";" 2>/dev/null | xargs)
    printf "| %-21s | %-8s |\n" "$TABLE_NAME" "$COUNT"
}

run_count "User"
run_count "Transaction"
run_count "BankAccount"
run_count "CreditCard"
run_count "Category"
run_count "ForecastItem"
run_count "Vehicle"
run_count "VehicleExpense"

echo "+-----------------------+----------+"
echo ""
echo "✅ Verificação concluída. Compare os números acima com os esperados do seu backup."

EOF

echo ""
echo "Operação de verificação remota concluída."
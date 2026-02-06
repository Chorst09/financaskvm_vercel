#!/bin/bash

# ============================================
# RESTAURAR BACKUP PARA PRODUÇÃO (via SQL)
# ============================================

set -e

echo ""
echo "═══════════════════════════════════════════════════════"
echo "📥 RESTAURAR BACKUP PARA PRODUÇÃO"
echo "═══════════════════════════════════════════════════════"
echo ""

BACKUP_FILE="Backup/financas-zen-backup-2026-02-05.json"
SERVER="root@72.60.195.200"

echo "📋 Arquivo de backup: $BACKUP_FILE"
echo ""

# Verificar se o arquivo existe
if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Arquivo de backup não encontrado: $BACKUP_FILE"
    exit 1
fi

echo "✅ Arquivo de backup encontrado"
echo ""

# Copiar backup para o servidor
echo "📋 Step 1: Copiando backup para o servidor..."
scp "$BACKUP_FILE" "$SERVER:/tmp/backup.json"
echo "✅ Backup copiado"
echo ""

# Criar script Python para restauração
echo "📋 Step 2: Criando script de restauração..."

cat > /tmp/restore.py << 'PYTHON_SCRIPT'
#!/usr/bin/env python3

import json
import psycopg2
from psycopg2.extras import execute_values
import sys

# Configuração do banco
DB_HOST = "127.0.0.1"
DB_PORT = 5432
DB_NAME = "postgres"
DB_USER = "postgres"
DB_PASSWORD = "00Wab7mYk062ICGz0GFVKRD5D0sBj6vHiN41HGq5z6ONlEnlLVbI47lTpAwZKVt7"

try:
    # Conectar ao banco
    conn = psycopg2.connect(
        host=DB_HOST,
        port=DB_PORT,
        database=DB_NAME,
        user=DB_USER,
        password=DB_PASSWORD
    )
    cur = conn.cursor()
    
    print("✅ Conectado ao banco de dados")
    print("")
    
    # Ler backup
    with open('/tmp/backup.json', 'r') as f:
        backup = json.load(f)
    
    print("📊 Dados do backup:")
    print(f"   Usuário: {backup['metadata']['userEmail']}")
    print(f"   Data: {backup['metadata']['exportDate']}")
    print(f"   Transações: {backup['stats']['transactions']}")
    print(f"   Contas: {backup['stats']['bankAccounts']}")
    print(f"   Cartões: {backup['stats']['creditCards']}")
    print("")
    
    # Obter usuário admin
    cur.execute('SELECT id FROM users WHERE email = %s', ('chorstconsult@gmail.com',))
    result = cur.fetchone()
    
    if not result:
        print("❌ Usuário admin não encontrado")
        sys.exit(1)
    
    admin_id = result[0]
    print(f"✅ Usuário encontrado: {admin_id}")
    print("")
    
    # Restaurar transações
    if backup.get('transactions'):
        print(f"📋 Restaurando {len(backup['transactions'])} transações...")
        
        for trans in backup['transactions']:
            trans['userId'] = admin_id
            trans['familyId'] = None
            
            cur.execute('''
                INSERT INTO transactions (id, "userId", description, amount, type, date, status, "categoryId", "bankAccountId", "creditCardId", "createdAt", "updatedAt", "familyId")
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (id) DO UPDATE SET
                    description = EXCLUDED.description,
                    amount = EXCLUDED.amount,
                    type = EXCLUDED.type,
                    date = EXCLUDED.date,
                    status = EXCLUDED.status,
                    "updatedAt" = EXCLUDED."updatedAt"
            ''', (
                trans['id'], trans['userId'], trans['description'], trans['amount'],
                trans['type'], trans['date'], trans['status'], trans.get('categoryId'),
                trans.get('bankAccountId'), trans.get('creditCardId'),
                trans['createdAt'], trans['updatedAt'], trans.get('familyId')
            ))
        
        conn.commit()
        print(f"✅ {len(backup['transactions'])} transações restauradas")
    
    # Restaurar contas bancárias
    if backup.get('bankAccounts'):
        print(f"📋 Restaurando {len(backup['bankAccounts'])} contas bancárias...")
        
        for account in backup['bankAccounts']:
            account['userId'] = admin_id
            
            cur.execute('''
                INSERT INTO bank_accounts (id, "userId", name, balance, "createdAt", "updatedAt")
                VALUES (%s, %s, %s, %s, %s, %s)
                ON CONFLICT (id) DO UPDATE SET
                    name = EXCLUDED.name,
                    balance = EXCLUDED.balance,
                    "updatedAt" = EXCLUDED."updatedAt"
            ''', (
                account['id'], account['userId'], account['name'], account['balance'],
                account['createdAt'], account['updatedAt']
            ))
        
        conn.commit()
        print(f"✅ {len(backup['bankAccounts'])} contas restauradas")
    
    # Restaurar cartões de crédito
    if backup.get('creditCards'):
        print(f"📋 Restaurando {len(backup['creditCards'])} cartões de crédito...")
        
        for card in backup['creditCards']:
            card['userId'] = admin_id
            
            cur.execute('''
                INSERT INTO credit_cards (id, "userId", name, limit, "createdAt", "updatedAt")
                VALUES (%s, %s, %s, %s, %s, %s)
                ON CONFLICT (id) DO UPDATE SET
                    name = EXCLUDED.name,
                    limit = EXCLUDED.limit,
                    "updatedAt" = EXCLUDED."updatedAt"
            ''', (
                card['id'], card['userId'], card['name'], card['limit'],
                card['createdAt'], card['updatedAt']
            ))
        
        conn.commit()
        print(f"✅ {len(backup['creditCards'])} cartões restaurados")
    
    # Restaurar categorias
    if backup.get('categories'):
        print(f"📋 Restaurando {len(backup['categories'])} categorias...")
        
        for category in backup['categories']:
            category['userId'] = admin_id
            
            cur.execute('''
                INSERT INTO categories (id, "userId", name, color, icon, "createdAt", "updatedAt")
                VALUES (%s, %s, %s, %s, %s, %s, %s)
                ON CONFLICT (id) DO UPDATE SET
                    name = EXCLUDED.name,
                    color = EXCLUDED.color,
                    icon = EXCLUDED.icon,
                    "updatedAt" = EXCLUDED."updatedAt"
            ''', (
                category['id'], category['userId'], category['name'], category.get('color'),
                category.get('icon'), category['createdAt'], category['updatedAt']
            ))
        
        conn.commit()
        print(f"✅ {len(backup['categories'])} categorias restauradas")
    
    print("")
    print("═══════════════════════════════════════════════════════")
    print("✅ RESTAURAÇÃO COMPLETA COM SUCESSO!")
    print("═══════════════════════════════════════════════════════")
    print("")
    
    cur.close()
    conn.close()
    
except Exception as e:
    print(f"❌ Erro: {e}")
    sys.exit(1)

PYTHON_SCRIPT

echo "✅ Script criado"
echo ""

# Copiar script para o servidor
echo "📋 Step 3: Copiando script para o servidor..."
scp /tmp/restore.py "$SERVER:/tmp/restore.py"
echo "✅ Script copiado"
echo ""

# Executar restauração no servidor
echo "📋 Step 4: Executando restauração no servidor..."
ssh "$SERVER" "python3 /tmp/restore.py"
echo ""

# Limpar arquivos temporários
echo "📋 Step 5: Limpando arquivos temporários..."
ssh "$SERVER" "rm -f /tmp/backup.json /tmp/restore.py"
rm -f /tmp/restore.py
echo "✅ Limpeza concluída"
echo ""

echo "═══════════════════════════════════════════════════════"
echo "✅ BACKUP RESTAURADO COM SUCESSO!"
echo "═══════════════════════════════════════════════════════"
echo ""
echo "📝 Próximos passos:"
echo "   1. Acesse: http://financaskvm.72.60.195.200.sslip.io:3000/"
echo "   2. Faça login com: chorstconsult@gmail.com / Chorst@2025"
echo "   3. Verifique se os dados aparecem"
echo ""

/**
 * Script de Exemplo: Migrar dados do Google Drive para PostgreSQL
 * 
 * Este é um exemplo de como você pode migrar dados existentes.
 * Adapte conforme necessário para sua estrutura de dados.
 * 
 * Uso:
 * npx ts-node scripts/migrate-from-google-drive.example.ts
 */

import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

interface LegacyUser {
  id: string;
  email: string;
  name: string;
  imageUrl?: string;
}

interface LegacyTransaction {
  id: string;
  userId: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  categoryName?: string;
  accountName?: string;
}

interface LegacyCategory {
  id: string;
  userId: string;
  name: string;
  type: 'income' | 'expense';
  color?: string;
}

interface LegacyBankAccount {
  id: string;
  userId: string;
  name: string;
  accountNumber: string;
  balance: number;
}

async function migrateUsers(legacyUsers: LegacyUser[]) {
  console.log('📝 Migrando usuários...');

  const migratedUsers = new Map<string, string>(); // old id -> new id

  for (const legacyUser of legacyUsers) {
    try {
      const user = await prisma.user.upsert({
        where: { email: legacyUser.email },
        update: {
          name: legacyUser.name,
          imageUrl: legacyUser.imageUrl,
        },
        create: {
          email: legacyUser.email,
          name: legacyUser.name,
          imageUrl: legacyUser.imageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${legacyUser.email}`,
          password: await bcrypt.hash('migrated-user-' + Date.now(), 10),
        },
      });

      migratedUsers.set(legacyUser.id, user.id);
      console.log(`  ✅ ${legacyUser.email}`);
    } catch (error) {
      console.error(`  ❌ Erro ao migrar ${legacyUser.email}:`, error);
    }
  }

  return migratedUsers;
}

async function migrateCategories(
  legacyCategories: LegacyCategory[],
  userIdMap: Map<string, string>
) {
  console.log('📂 Migrando categorias...');

  const categoryMap = new Map<string, string>(); // old id -> new id

  for (const legacyCategory of legacyCategories) {
    try {
      const newUserId = userIdMap.get(legacyCategory.userId);
      if (!newUserId) {
        console.warn(`  ⚠️ Usuário não encontrado para categoria ${legacyCategory.name}`);
        continue;
      }

      const category = await prisma.category.upsert({
        where: {
          userId_name: {
            userId: newUserId,
            name: legacyCategory.name,
          },
        },
        update: {
          color: legacyCategory.color,
        },
        create: {
          userId: newUserId,
          name: legacyCategory.name,
          type: legacyCategory.type,
          color: legacyCategory.color || '#3b82f6',
        },
      });

      categoryMap.set(legacyCategory.id, category.id);
      console.log(`  ✅ ${legacyCategory.name}`);
    } catch (error) {
      console.error(`  ❌ Erro ao migrar categoria ${legacyCategory.name}:`, error);
    }
  }

  return categoryMap;
}

async function migrateBankAccounts(
  legacyAccounts: LegacyBankAccount[],
  userIdMap: Map<string, string>
) {
  console.log('🏦 Migrando contas bancárias...');

  const accountMap = new Map<string, string>(); // old id -> new id

  for (const legacyAccount of legacyAccounts) {
    try {
      const newUserId = userIdMap.get(legacyAccount.userId);
      if (!newUserId) {
        console.warn(`  ⚠️ Usuário não encontrado para conta ${legacyAccount.name}`);
        continue;
      }

      const account = await prisma.bankAccount.upsert({
        where: {
          userId_accountNumber: {
            userId: newUserId,
            accountNumber: legacyAccount.accountNumber,
          },
        },
        update: {
          balance: legacyAccount.balance,
        },
        create: {
          userId: newUserId,
          name: legacyAccount.name,
          accountNumber: legacyAccount.accountNumber,
          accountType: 'corrente',
          balance: legacyAccount.balance,
        },
      });

      accountMap.set(legacyAccount.id, account.id);
      console.log(`  ✅ ${legacyAccount.name}`);
    } catch (error) {
      console.error(`  ❌ Erro ao migrar conta ${legacyAccount.name}:`, error);
    }
  }

  return accountMap;
}

async function migrateTransactions(
  legacyTransactions: LegacyTransaction[],
  userIdMap: Map<string, string>,
  categoryMap: Map<string, string>,
  accountMap: Map<string, string>
) {
  console.log('💳 Migrando transações...');

  let count = 0;

  for (const legacyTransaction of legacyTransactions) {
    try {
      const newUserId = userIdMap.get(legacyTransaction.userId);
      if (!newUserId) {
        console.warn(`  ⚠️ Usuário não encontrado para transação ${legacyTransaction.description}`);
        continue;
      }

      const newCategoryId = legacyTransaction.categoryName
        ? Array.from(categoryMap.entries()).find(([_, v]) => v)?.[1]
        : undefined;

      const newAccountId = legacyTransaction.accountName
        ? Array.from(accountMap.entries()).find(([_, v]) => v)?.[1]
        : undefined;

      await prisma.transaction.create({
        data: {
          userId: newUserId,
          description: legacyTransaction.description,
          amount: legacyTransaction.amount,
          type: legacyTransaction.type,
          date: new Date(legacyTransaction.date),
          status: 'completed',
          categoryId: newCategoryId,
          bankAccountId: newAccountId,
        },
      });

      count++;
      if (count % 100 === 0) {
        console.log(`  ✅ ${count} transações migradas...`);
      }
    } catch (error) {
      console.error(`  ❌ Erro ao migrar transação:`, error);
    }
  }

  console.log(`  ✅ Total: ${count} transações migradas`);
}

async function main() {
  console.log('🚀 Iniciando migração de dados do Google Drive...\n');

  try {
    // 1. Carregar dados do arquivo JSON (você precisa exportar do Google Drive)
    const dataPath = path.join(process.cwd(), 'data', 'export.json');

    if (!fs.existsSync(dataPath)) {
      console.error(`❌ Arquivo não encontrado: ${dataPath}`);
      console.log('\nPor favor, exporte seus dados do Google Drive em formato JSON');
      console.log('e salve em: data/export.json');
      process.exit(1);
    }

    const data = JSON.parse(fs.readFileSync(dataPath, 'utf-8'));

    console.log('📊 Dados carregados:');
    console.log(`  - ${data.users?.length || 0} usuários`);
    console.log(`  - ${data.categories?.length || 0} categorias`);
    console.log(`  - ${data.bankAccounts?.length || 0} contas bancárias`);
    console.log(`  - ${data.transactions?.length || 0} transações\n`);

    // 2. Migrar usuários
    const userIdMap = await migrateUsers(data.users || []);
    console.log(`✅ ${userIdMap.size} usuários migrados\n`);

    // 3. Migrar categorias
    const categoryMap = await migrateCategories(data.categories || [], userIdMap);
    console.log(`✅ ${categoryMap.size} categorias migradas\n`);

    // 4. Migrar contas bancárias
    const accountMap = await migrateBankAccounts(data.bankAccounts || [], userIdMap);
    console.log(`✅ ${accountMap.size} contas migradas\n`);

    // 5. Migrar transações
    await migrateTransactions(
      data.transactions || [],
      userIdMap,
      categoryMap,
      accountMap
    );

    console.log('\n🎉 Migração concluída com sucesso!');
    console.log('\n📝 Próximos passos:');
    console.log('  1. Verificar dados em: npm run db:studio');
    console.log('  2. Testar aplicação: npm run dev');
    console.log('  3. Validar integridade dos dados');
  } catch (error) {
    console.error('❌ Erro durante migração:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

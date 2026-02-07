import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

function loadEnv() {
  // Prefer explicit config path, otherwise auto-pick production env when available.
  const explicit = process.env.DOTENV_CONFIG_PATH;
  if (explicit) {
    dotenv.config({ path: explicit });
    return;
  }

  const prodPath = path.join(process.cwd(), '.env.production');
  const devPath = path.join(process.cwd(), '.env');
  dotenv.config({ path: fs.existsSync(prodPath) ? prodPath : devPath });
}

loadEnv();

const prisma = new PrismaClient({
  datasourceUrl: process.env.DATABASE_URL,
});

type BackupForecastItem = {
  id: string;
  userId: string;
  description?: string;
  amount?: number | string;
  type?: string;
  category?: string;
  date?: string;
  dueDate?: string | null;
  creditCardId?: string | null;
  explicitBankName?: string | null;
  bankAccountId?: string | null;
  isFixed?: boolean | null;
  installmentId?: string | null;
  currentInstallment?: number | null;
  totalInstallments?: number | null;
  createdAt?: string;
  updatedAt?: string;
  familyId?: string | null;
};

async function restoreForecastItems() {
  console.log('🔮 Restaurando previsões (ForecastItem)...\n');

  const backupPath =
    process.env.BACKUP_PATH ||
    path.join(__dirname, '..', 'Backup', 'financas-zen-backup-2026-02-05.json');
  const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));
  const forecastItems: BackupForecastItem[] = backupData.forecastItems || [];

  console.log(`📋 Total de previsões no backup: ${forecastItems.length}`);

  if (forecastItems.length === 0) {
    console.log('⚠️ Nenhuma previsão encontrada no backup.');
    return;
  }

  const targetEmail = process.env.TARGET_EMAIL;
  let userIdOverride: string | null = null;

  if (targetEmail) {
    const u = await prisma.user.findUnique({
      where: { email: targetEmail },
      select: { id: true, email: true },
    });
    if (!u) {
      throw new Error(`TARGET_EMAIL não encontrado no banco: ${targetEmail}`);
    }
    userIdOverride = u.id;
    console.log(`👤 Restaurando previsões para usuário: ${u.email} (id=${u.id})`);
  } else {
    console.log('👤 TARGET_EMAIL não informado; mantendo userId do backup.');
  }

  const cardIds = new Set((await prisma.creditCard.findMany({ select: { id: true } })).map((c) => c.id));
  const bankAccountIds = new Set(
    (await prisma.bankAccount.findMany({ select: { id: true } })).map((a) => a.id)
  );
  const familyIds = new Set((await prisma.families.findMany({ select: { id: true } })).map((f) => f.id));

  let created = 0;
  let updated = 0;
  let skipped = 0;
  let errors = 0;

  for (const item of forecastItems) {
    try {
      if (!item.id || !item.userId || !item.date) {
        skipped++;
        console.log(`   ⚠️ Ignorado (dados obrigatórios ausentes): ${item.id || 'sem-id'}`);
        continue;
      }

      const parsedAmount = Number(item.amount ?? 0);
      if (!Number.isFinite(parsedAmount)) {
        skipped++;
        console.log(`   ⚠️ Ignorado (amount inválido): ${item.id}`);
        continue;
      }

      const creditCardId =
        item.creditCardId && cardIds.has(item.creditCardId) ? item.creditCardId : null;
      const bankAccountId =
        item.bankAccountId && bankAccountIds.has(item.bankAccountId) ? item.bankAccountId : null;
      const familyId = item.familyId && familyIds.has(item.familyId) ? item.familyId : null;

      const existing = await prisma.forecastItem.findUnique({
        where: { id: item.id },
        select: { id: true },
      });

      const data = {
        userId: userIdOverride || item.userId,
        description: item.description || 'Previsão',
        amount: parsedAmount,
        type: item.type || 'expense',
        category: item.category || 'Outros',
        date: new Date(item.date),
        dueDate: item.dueDate ? new Date(item.dueDate) : null,
        creditCardId,
        explicitBankName: item.explicitBankName || null,
        bankAccountId,
        isFixed: item.isFixed ?? false,
        installmentId: item.installmentId || null,
        currentInstallment: item.currentInstallment ?? null,
        totalInstallments: item.totalInstallments ?? null,
        familyId,
        updatedAt: item.updatedAt ? new Date(item.updatedAt) : new Date(),
      };

      if (existing) {
        await prisma.forecastItem.update({
          where: { id: item.id },
          data,
        });
        updated++;
      } else {
        await prisma.forecastItem.create({
          data: {
            id: item.id,
            ...data,
            createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
          },
        });
        created++;
      }
    } catch (error: any) {
      errors++;
      console.log(`   ✗ Erro em ${item.id}: ${error.message}`);
    }
  }

  const totalInDb = await prisma.forecastItem.count();

  console.log('\n📊 Resumo:');
  console.log(`   - Criadas: ${created}`);
  console.log(`   - Atualizadas: ${updated}`);
  console.log(`   - Ignoradas: ${skipped}`);
  console.log(`   - Erros: ${errors}`);
  console.log(`   - Total no banco agora: ${totalInDb}`);
}

restoreForecastItems()
  .catch((e) => {
    console.error('Erro fatal:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

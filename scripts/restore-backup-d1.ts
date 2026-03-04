#!/usr/bin/env tsx

import { readFileSync } from 'fs';

import { importBackupData } from '../src/lib/backup-d1';
import { executeD1, queryD1One } from '../src/lib/d1-client';

type CountTarget = {
  key: string;
  table: string;
};

const COUNT_TARGETS: CountTarget[] = [
  { key: 'bankAccounts', table: 'bank_accounts' },
  { key: 'creditCards', table: 'credit_cards' },
  { key: 'vehicles', table: 'vehicles' },
  { key: 'forecasts', table: 'forecast_items' },
  { key: 'transactions', table: 'transactions' },
  { key: 'vehicleExpenses', table: 'vehicle_expenses' },
  { key: 'categories', table: 'categories' },
  { key: 'investments', table: 'investments' },
  { key: 'financialGoals', table: 'financial_goals' },
  { key: 'goalContributions', table: 'financial_goal_contributions' },
  { key: 'scheduledMaintenances', table: 'scheduled_maintenances' },
  { key: 'renovations', table: 'renovations' },
  { key: 'renovationExpenses', table: 'renovation_expenses' },
  { key: 'suppliers', table: 'suppliers' },
  { key: 'materials', table: 'materials' },
  { key: 'simulatedRoutes', table: 'simulated_routes' },
  { key: 'travels', table: 'travels' },
];

function parseArgs() {
  const args = process.argv.slice(2);
  if (!args[0]) {
    console.error('Uso: npx tsx SCRIPTS/restore-backup-d1.ts <arquivo-backup.json> [--email email] [--no-clear]');
    process.exit(1);
  }

  const backupFile = args[0];
  let emailArg: string | null = null;
  let clearExisting = true;

  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--email' && args[i + 1]) {
      emailArg = args[i + 1];
      i++;
      continue;
    }
    if (arg === '--no-clear') {
      clearExisting = false;
    }
  }

  return { backupFile, emailArg, clearExisting };
}

async function countByUser(table: string, userId: string): Promise<number> {
  const row = await queryD1One(`SELECT COUNT(*) as c FROM ${table} WHERE userId = ?`, [userId]);
  return Number(row?.c || 0);
}

async function snapshotCounts(userId: string) {
  const snapshot: Record<string, number> = {};
  for (const target of COUNT_TARGETS) {
    snapshot[target.key] = await countByUser(target.table, userId);
  }
  return snapshot;
}

function asArray<T = any>(value: any): T[] {
  return Array.isArray(value) ? value : [];
}

async function findOrCreateTargetUser(data: any, emailArg: string | null) {
  const metadataEmail = typeof data?.metadata?.userEmail === 'string' ? data.metadata.userEmail : null;
  const metadataUserId = typeof data?.metadata?.userId === 'string' ? data.metadata.userId : null;
  const targetEmail = emailArg || metadataEmail;

  let user: any = null;

  if (targetEmail) {
    user = await queryD1One('SELECT id, email, name, status FROM users WHERE email = ? LIMIT 1', [targetEmail]);
  }

  if (!user && metadataUserId) {
    user = await queryD1One('SELECT id, email, name, status FROM users WHERE id = ? LIMIT 1', [metadataUserId]);
  }

  if (user) return user;

  if (!targetEmail) {
    throw new Error('Usuário alvo não encontrado e metadata.userEmail ausente no backup');
  }

  const now = new Date().toISOString();
  const newUserId = metadataUserId || crypto.randomUUID();
  const create = await executeD1(
    `INSERT INTO users (id, email, name, role, status, licenseStatus, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [newUserId, targetEmail, data?.metadata?.userName || 'Usuário Importado', 'user', 'active', 'active', now, now]
  );

  if (!create.success) {
    throw new Error(create.error || 'Falha ao criar usuário alvo para restauração');
  }

  const created = await queryD1One('SELECT id, email, name, status FROM users WHERE id = ? LIMIT 1', [newUserId]);
  if (!created) {
    throw new Error('Usuário criado, mas não localizado para continuar restauração');
  }

  return created;
}

function sanitizeForecastBankAccountLinks(data: any) {
  const bankIds = new Set(
    asArray(data?.bankAccounts)
      .map((a: any) => a?.id)
      .filter((id: any) => typeof id === 'string' && id)
  );

  const forecastItems = asArray(data?.forecastItems);
  let fixed = 0;

  const nextForecastItems = forecastItems.map((item: any) => {
    const bankAccountId = item?.bankAccountId;
    if (!bankAccountId) return item;
    if (bankIds.has(bankAccountId)) return item;
    fixed++;
    return {
      ...item,
      bankAccountId: null,
    };
  });

  return {
    data: {
      ...data,
      forecastItems: nextForecastItems,
    },
    fixed,
  };
}

async function main() {
  const { backupFile, emailArg, clearExisting } = parseArgs();
  const raw = readFileSync(backupFile, 'utf8');
  const parsed = JSON.parse(raw);

  const user = await findOrCreateTargetUser(parsed, emailArg);
  const before = await snapshotCounts(user.id);
  const sanitized = sanitizeForecastBankAccountLinks(parsed);

  const stats = await importBackupData(user.id, sanitized.data, { clearExisting });
  const after = await snapshotCounts(user.id);

  console.log(JSON.stringify(
    {
      ok: true,
      backupFile,
      clearExisting,
      targetUser: user,
      normalized: {
        forecastItemsBankAccountIdFixed: sanitized.fixed,
      },
      before,
      importStats: stats,
      after,
    },
    null,
    2
  ));
}

main().catch((error) => {
  console.error(
    JSON.stringify(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      null,
      2
    )
  );
  process.exit(1);
});

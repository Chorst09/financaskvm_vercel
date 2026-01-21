# 📁 Pasta de Backups

Esta pasta contém todos os backups do sistema Finanças Zen.

## 📋 Arquivos de Backup

### 🗄️ Backups Completos (JSON)
- **`backup-full-2026-01-20T13-39-14.json`** - Backup mais recente (746KB, 439 registros)
- **`backup-full-2026-01-16T14-11-28.json`** - Backup anterior (217KB)
- **`backup-complete.json`** - Backup completo antigo (159KB)
- **`test-real-backup-1768591768087.json`** - Backup de teste (214KB)

### 🚗 Backups de Veículos
- **`vehicle-backup-restore.json`** - Backup específico de veículos (10KB)
- **`vehicle-expenses-backup.json`** - Backup de despesas de veículos (6KB)

### 🗃️ Backups SQL
- **`backup_20260116_085516.sql`** - Backup SQL (vazio)
- **`backup_20260116_085530.sql`** - Backup SQL (vazio)

## 🔄 Como Usar os Backups

### Restaurar Backup Completo
```bash
npx tsx scripts/import-backup.ts Backup/backup-full-2026-01-20T13-39-14.json [USER_ID]
```

### Restaurar Apenas Veículos
```bash
npx tsx scripts/restore-vehicles-from-backup.ts
```

## 📊 Backup Mais Recente (2026-01-20)

**Total de registros**: 439
- 👥 5 usuários
- 👨‍👩‍👧‍👦 9 famílias
- 👥 6 membros de família
- 📋 4 planos de licença
- 🏦 5 contas bancárias
- 💳 5 cartões de crédito
- 🏷️ 22 categorias
- 💰 67 transações
- 📅 296 previsões
- 🚗 1 veículo
- ⛽ 18 despesas de veículos
- 🎯 1 meta financeira

## ⚠️ Importante

- **Sempre faça backup antes de restaurar**
- **Teste restaurações em ambiente de desenvolvimento primeiro**
- **Mantenha múltiplas versões de backup**
- **Verifique a integridade dos dados após restauração**

## 🛠️ Scripts Relacionados

- `scripts/create-full-backup.ts` - Criar novo backup completo
- `scripts/import-backup.ts` - Importar backup
- `scripts/restore-vehicles-from-backup.ts` - Restaurar veículos
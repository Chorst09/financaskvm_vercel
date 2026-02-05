# Migração de Dados - Backup 2026-01-26

## Visão Geral

Este documento descreve o processo de migração dos dados do backup do dia **2026-01-26** para o sistema Finanças Zen.

## Arquivos do Backup

O backup está localizado em: `Backup/financas-zen-backup-2026-01-26.json`

### Estatísticas do Backup
- **Data de Exportação:** 2026-01-26T20:41:55.251Z
- **Usuário:** chorstconsult@gmail.com
- **User ID:** cmkrbddme0000uszr3dhih381

### Dados Incluídos

| Tipo de Dado | Quantidade |
|--------------|------------|
| Transações | 48 |
| Contas Bancárias | 2 |
| Cartões de Crédito | 3 |
| Veículos | 1 |
| Previsões (Forecasts) | 296 |
| Despesas de Veículos | 18 |
| Categorias | 10 |
| Metas Financeiras | 1 |

## Opções de Migração

### Opção 1: Script de Migração (Backend)

Para migrar os dados diretamente para o banco de dados usando o script TypeScript:

```bash
cd backend
npx ts-node scripts/migrate-backup-2026-01-26.ts
```

**Pré-requisitos:**
- Node.js 18+ instalado
- Dependências instaladas (`npm install`)
- Banco de dados PostgreSQL configurado
- Variáveis de ambiente configuradas (`.env`)

### Opção 2: Página de Restauração (Frontend)

Para migrar os dados através da interface web:

1. Acesse a página de restauração:
   ```
   http://localhost:3000/restore-backup.html
   ```

2. Selecione a aba **"📥 Novo Formato"**

3. Carregue o arquivo `Backup/financas-zen-backup-2026-01-26.json`:
   - Clique em **"📁 Carregar do Arquivo"**
   - Selecione o arquivo de backup

4. Clique em **"🔍 Validar Backup"** para verificar os dados

5. Selecione o usuário de destino na lista

6. Clique em **"📥 Restaurar Dados"** para iniciar a migração

## Estrutura do Backup

```json
{
  "metadata": {
    "exportDate": "2026-01-26T20:41:55.251Z",
    "userId": "cmkrbddme0000uszr3dhih381",
    "userEmail": "chorstconsult@gmail.com",
    "version": "3.0",
    "source": "database-direct"
  },
  "stats": {
    "bankAccounts": 2,
    "creditCards": 3,
    "vehicles": 1,
    "forecasts": 296,
    "transactions": 48,
    "vehicleExpenses": 18,
    "categories": 10,
    "financialGoals": 1
  },
  "transactions": [...],
  "bankAccounts": [...],
  "creditCards": [...],
  "forecastItems": [...],
  "categories": [...],
  "vehicles": [...],
  "vehicleExpenses": [...],
  "financialGoals": [...]
}
```

## Migração de IDs

**Importante:** O backup contém IDs originais do banco de dados. Durante a migração:

- **Categorias:** Serão recriadas para o novo usuário (verificação por nome)
- **Contas Bancárias:** Usam IDs originais
- **Cartões de Crédito:** Usam IDs originais
- **Veículos:** Usam IDs originais
- **Transações:** Usam IDs originais
- **Previsões:** Usam IDs originais

## Scripts Disponíveis

### Backend Script
- **Localização:** `backend/scripts/migrate-backup-2026-01-26.ts`
- **Funcão:** Migração direta via Prisma ORM

## Verificação Pós-Migração

Após a migração, verifique:

1. ✅ Categorias criadas corretamente
2. ✅ Contas bancárias com saldos corretos
3. ✅ Cartões de crédito com limites
4. ✅ Veículos cadastrados
5. ✅ Transações históricas presentes
6. ✅ Previsões de futuros meses
7. ✅ Metas financeiras configuradas

## Problemas Conhecidos

1. **Categorias Duplicadas:** O script verifica se a categoria já existe antes de criar
2. **Transações com IDs Existentes:** O script ignora erros de unique constraint para transações
3. **Fotos em Base64:** Cartões de crédito contêm fotos em base64 que podem aumentar o tamanho do backup

## Rollback (Se Necessário)

Para reverter a migração:

1. Delete os dados do usuário no banco:
```sql
DELETE FROM transactions WHERE userId = 'cmkrbddme0000uszr3dhih381';
DELETE FROM forecast_items WHERE userId = 'cmkrbddme0000uszr3dhih381';
DELETE FROM vehicle_expenses WHERE userId = 'cmkrbddme0000uszr3dhih381';
DELETE FROM vehicles WHERE userId = 'cmkrbddme0000uszr3dhih381';
DELETE FROM credit_cards WHERE userId = 'cmkrbddme0000uszr3dhih381';
DELETE FROM bank_accounts WHERE userId = 'cmkrbddme0000uszr3dhih381';
DELETE FROM categories WHERE userId = 'cmkrbddme0000uszr3dhih381';
DELETE FROM financial_goals WHERE userId = 'cmkrbddme0000uszr3dhih381';
```

## Suporte

Em caso de problemas durante a migração:
1. Verifique os logs do console do navegador
2. Verifique os logs do servidor backend
3. Confirme que o banco de dados está acessível
4. Verifique as permissões do usuário no banco

---

**Data de Criação:** 2026-02-04
**Versão:** 1.0

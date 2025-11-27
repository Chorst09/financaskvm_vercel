# Guia de Migração: Google Drive → PostgreSQL + Prisma

## 📋 Visão Geral

Este guia detalha a refatoração completa da camada de dados e autenticação do projeto Finanças Zen, migrando de Google Drive para PostgreSQL com Prisma ORM e implementando autenticação própria com NextAuth.js.

## 🎯 Objetivos Alcançados

✅ Banco de dados PostgreSQL hospedado no Neon  
✅ ORM Prisma para modelagem e interação com dados  
✅ Autenticação híbrida (Email/Senha + Google OAuth)  
✅ Script de seed robusto com dados de teste  
✅ Remoção de dependência exclusiva do Google Drive  
✅ API routes refatoradas para usar Prisma  

---

## 🚀 Passo 1: Configurar Banco de Dados Neon

### 1.1 Criar Conta e Projeto no Neon

1. Acesse [neon.tech](https://neon.tech)
2. Crie uma conta (pode usar GitHub)
3. Crie um novo projeto
4. Copie a connection string

### 1.2 Configurar Variáveis de Ambiente

Edite `.env.local` com suas credenciais:

```bash
# Database
DATABASE_URL=postgresql://user:password@host/database

# NextAuth
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=http://localhost:3000

# Google OAuth (opcional)
GOOGLE_CLIENT_ID=seu-client-id
GOOGLE_CLIENT_SECRET=seu-client-secret
```

**Gerar NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

---

## 🗄️ Passo 2: Entender o Schema Prisma

### Entidades Principais

```
User (Usuário)
├── BankAccount (Contas Bancárias)
├── CreditCard (Cartões de Crédito)
├── Category (Categorias)
├── Transaction (Transações)
├── FinancialGoal (Metas Financeiras)
├── Investment (Investimentos)
├── Vehicle (Veículos)
├── Renovation (Renovações)
└── Travel (Viagens)
```

### Arquivo: `prisma/schema.prisma`

Define toda a estrutura do banco de dados com relacionamentos, validações e índices.

**Principais características:**
- Relacionamentos em cascata (onDelete: Cascade)
- Índices para performance em queries frequentes
- Constraints únicos para evitar duplicatas
- Timestamps automáticos (createdAt, updatedAt)

---

## 🌱 Passo 3: Executar Migrations e Seed

### 3.1 Instalar Dependências

```bash
npm install
```

### 3.2 Criar Banco de Dados

```bash
npm run db:push
```

Isso cria todas as tabelas baseado no schema.prisma.

### 3.3 Popular com Dados de Teste

```bash
npm run db:seed
```

**Dados criados:**
- 2 usuários de teste
- 7 categorias padrão
- 2 contas bancárias
- 1 cartão de crédito
- 5 transações de exemplo
- 1 meta financeira
- 1 investimento
- 1 veículo
- 1 renovação
- 1 viagem

**Credenciais de teste:**
```
Email: usuario1@example.com
Senha: senha123

Email: usuario2@example.com
Senha: senha123
```

### 3.4 Visualizar Dados (Prisma Studio)

```bash
npm run db:studio
```

Abre interface web para gerenciar dados: http://localhost:5555

---

## 🔐 Passo 4: Autenticação com NextAuth.js

### 4.1 Arquivo: `src/lib/auth.ts`

Configura NextAuth com dois provedores:

**Credentials Provider (Email/Senha):**
- Valida email e senha
- Compara com hash bcrypt
- Retorna usuário autenticado

**Google Provider:**
- OAuth 2.0 com Google
- Cria usuário automaticamente se não existir
- Usa PrismaAdapter para persistência

### 4.2 Fluxo de Autenticação

```
Login com Email/Senha
    ↓
Validar credenciais
    ↓
Comparar senha com bcrypt
    ↓
Gerar JWT token
    ↓
Salvar sessão

---

Login com Google
    ↓
Redirecionar para Google
    ↓
Retornar com código
    ↓
Trocar código por token
    ↓
Criar/atualizar usuário no BD
    ↓
Gerar JWT token
```

---

## 📝 Passo 5: Rotas de API Refatoradas

### 5.1 Registro de Usuário

**Endpoint:** `POST /api/auth/register`

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "novo@example.com",
    "name": "Novo Usuário",
    "password": "senha123"
  }'
```

**Resposta:**
```json
{
  "message": "Usuário registrado com sucesso",
  "user": {
    "id": "cuid123",
    "email": "novo@example.com",
    "name": "Novo Usuário"
  }
}
```

**O que acontece:**
1. Valida dados com Zod
2. Verifica se email já existe
3. Hash da senha com bcrypt
4. Cria usuário no banco
5. Cria 7 categorias padrão automaticamente

### 5.2 Listar Transações

**Endpoint:** `GET /api/transactions`

```bash
curl -H "Authorization: Bearer token" \
  http://localhost:3000/api/transactions?startDate=2024-01-01&endDate=2024-12-31
```

**Filtros disponíveis:**
- `startDate` - Data inicial (ISO 8601)
- `endDate` - Data final (ISO 8601)
- `categoryId` - ID da categoria

### 5.3 Criar Transação

**Endpoint:** `POST /api/transactions`

```bash
curl -X POST http://localhost:3000/api/transactions \
  -H "Authorization: Bearer token" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Supermercado",
    "amount": 150.50,
    "type": "expense",
    "date": "2024-11-27T10:30:00Z",
    "categoryId": "cat123",
    "bankAccountId": "acc123",
    "status": "completed"
  }'
```

### 5.4 Contas Bancárias

**Endpoint:** `GET /api/bank-accounts`  
**Endpoint:** `POST /api/bank-accounts`

```bash
curl -X POST http://localhost:3000/api/bank-accounts \
  -H "Authorization: Bearer token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Conta Corrente",
    "accountNumber": "123456",
    "accountType": "corrente",
    "balance": 5000
  }'
```

### 5.5 Cartões de Crédito

**Endpoint:** `GET /api/credit-cards`  
**Endpoint:** `POST /api/credit-cards`

```bash
curl -X POST http://localhost:3000/api/credit-cards \
  -H "Authorization: Bearer token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Cartão Principal",
    "cardNumber": "1234",
    "limit": 10000,
    "dueDay": 10,
    "closingDay": 5
  }'
```

### 5.6 Categorias

**Endpoint:** `GET /api/categories`  
**Endpoint:** `POST /api/categories`

```bash
curl -X POST http://localhost:3000/api/categories \
  -H "Authorization: Bearer token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alimentação",
    "type": "expense",
    "color": "#ef4444"
  }'
```

---

## 🔄 Passo 6: Migração de Dados Existentes

Se você tem dados no Google Drive, siga este processo:

### 6.1 Exportar Dados do Google Drive

1. Acesse Google Drive
2. Exporte dados em CSV ou JSON
3. Salve em `data/export.json`

### 6.2 Criar Script de Importação

```typescript
// scripts/import-from-drive.ts
import { prisma } from '@/lib/prisma';
import fs from 'fs';

async function importData() {
  const data = JSON.parse(fs.readFileSync('data/export.json', 'utf-8'));
  
  for (const transaction of data.transactions) {
    await prisma.transaction.create({
      data: {
        userId: 'user-id',
        description: transaction.description,
        amount: transaction.amount,
        type: transaction.type,
        date: new Date(transaction.date),
        categoryId: transaction.categoryId,
      },
    });
  }
  
  console.log('✅ Importação concluída');
}

importData().catch(console.error);
```

### 6.3 Executar Importação

```bash
npx ts-node scripts/import-from-drive.ts
```

---

## 🧹 Passo 7: Remover Código Legado

### 7.1 Remover Dependências do Google Drive

```bash
npm uninstall googleapis gapi-script
```

### 7.2 Remover Arquivos Legados

```bash
rm -rf src/lib/google-drive.ts
rm -rf src/hooks/useGoogleDrive.ts
rm -rf src/app/api/google-drive/*
```

### 7.3 Atualizar Imports

Procure por:
```typescript
import { useGoogleDrive } from '@/hooks/useGoogleDrive';
```

E remova ou substitua por Prisma.

---

## 🔍 Passo 8: Validação e Testes

### 8.1 Verificar Conexão com Banco

```bash
npm run db:studio
```

Deve abrir Prisma Studio sem erros.

### 8.2 Testar Registro

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@example.com",
    "name": "Teste",
    "password": "senha123"
  }'
```

### 8.3 Testar Transações

```bash
# Listar
curl http://localhost:3000/api/transactions \
  -H "Authorization: Bearer seu-token"

# Criar
curl -X POST http://localhost:3000/api/transactions \
  -H "Authorization: Bearer seu-token" \
  -H "Content-Type: application/json" \
  -d '{"description":"Teste","amount":100,"type":"expense","date":"2024-11-27T10:00:00Z"}'
```

---

## 📊 Estrutura de Pastas

```
projeto/
├── prisma/
│   ├── schema.prisma          # Definição do banco
│   └── seed.ts                # Script de seed
├── src/
│   ├── lib/
│   │   ├── auth.ts            # Configuração NextAuth
│   │   └── prisma.ts          # Cliente Prisma
│   ├── app/
│   │   └── api/
│   │       ├── auth/
│   │       │   └── register/  # Registro de usuário
│   │       ├── transactions/  # CRUD de transações
│   │       ├── bank-accounts/ # CRUD de contas
│   │       ├── credit-cards/  # CRUD de cartões
│   │       └── categories/    # CRUD de categorias
│   └── ...
├── .env.local                 # Variáveis de ambiente
└── package.json
```

---

## 🐛 Troubleshooting

### Erro: "Can't reach database server"

**Solução:**
1. Verifique DATABASE_URL em .env.local
2. Teste conexão: `psql <DATABASE_URL>`
3. Verifique firewall/IP whitelist no Neon

### Erro: "Unique constraint failed"

**Solução:**
1. Limpe dados: `npm run db:push -- --force-reset`
2. Re-execute seed: `npm run db:seed`

### Erro: "NextAuth session not found"

**Solução:**
1. Verifique NEXTAUTH_SECRET em .env.local
2. Verifique NEXTAUTH_URL (deve ser http://localhost:3000 em dev)
3. Limpe cookies do navegador

### Erro: "Prisma Client not initialized"

**Solução:**
1. Execute: `npm install`
2. Execute: `npx prisma generate`
3. Reinicie servidor

---

## 📚 Referências

- [Prisma Docs](https://www.prisma.io/docs/)
- [NextAuth.js Docs](https://next-auth.js.org/)
- [Neon Docs](https://neon.tech/docs/)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)

---

## ✅ Checklist de Implementação

- [ ] Criar conta no Neon
- [ ] Configurar DATABASE_URL em .env.local
- [ ] Gerar NEXTAUTH_SECRET
- [ ] Executar `npm install`
- [ ] Executar `npm run db:push`
- [ ] Executar `npm run db:seed`
- [ ] Testar registro em `/api/auth/register`
- [ ] Testar login
- [ ] Testar CRUD de transações
- [ ] Remover código legado do Google Drive
- [ ] Atualizar componentes frontend para usar novas APIs
- [ ] Fazer backup de dados antigos
- [ ] Deploy em produção

---

**Última atualização:** 27 de Novembro de 2024

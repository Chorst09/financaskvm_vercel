# 📚 Exemplos de Queries Prisma

Referência rápida para operações comuns com Prisma.

## 🔐 Usuários

### Criar Usuário
```typescript
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

const user = await prisma.user.create({
  data: {
    email: 'usuario@example.com',
    name: 'João Silva',
    password: await bcrypt.hash('senha123', 10),
    imageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=joao',
  },
});
```

### Buscar Usuário por Email
```typescript
const user = await prisma.user.findUnique({
  where: { email: 'usuario@example.com' },
});
```

### Buscar Usuário com Todas as Relações
```typescript
const user = await prisma.user.findUnique({
  where: { id: 'user-id' },
  include: {
    bankAccounts: true,
    creditCards: true,
    transactions: true,
    categories: true,
    financialGoals: true,
    investments: true,
    vehicles: true,
    renovations: true,
    travels: true,
  },
});
```

### Atualizar Usuário
```typescript
const user = await prisma.user.update({
  where: { id: 'user-id' },
  data: {
    name: 'Novo Nome',
    imageUrl: 'https://...',
  },
});
```

### Deletar Usuário (e todos os dados relacionados)
```typescript
const user = await prisma.user.delete({
  where: { id: 'user-id' },
});
```

---

## 💳 Transações

### Criar Transação
```typescript
const transaction = await prisma.transaction.create({
  data: {
    userId: 'user-id',
    description: 'Supermercado',
    amount: 150.50,
    type: 'expense',
    date: new Date('2024-11-27'),
    status: 'completed',
    categoryId: 'category-id',
    bankAccountId: 'account-id',
  },
  include: {
    category: true,
    bankAccount: true,
    creditCard: true,
  },
});
```

### Listar Transações do Mês
```typescript
const now = new Date();
const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

const transactions = await prisma.transaction.findMany({
  where: {
    userId: 'user-id',
    date: {
      gte: startOfMonth,
      lte: endOfMonth,
    },
  },
  include: {
    category: true,
    bankAccount: true,
    creditCard: true,
  },
  orderBy: { date: 'desc' },
});
```

### Listar Transações por Categoria
```typescript
const transactions = await prisma.transaction.findMany({
  where: {
    userId: 'user-id',
    categoryId: 'category-id',
  },
  orderBy: { date: 'desc' },
});
```

### Listar Apenas Despesas
```typescript
const expenses = await prisma.transaction.findMany({
  where: {
    userId: 'user-id',
    type: 'expense',
  },
  orderBy: { date: 'desc' },
});
```

### Listar Apenas Receitas
```typescript
const income = await prisma.transaction.findMany({
  where: {
    userId: 'user-id',
    type: 'income',
  },
  orderBy: { date: 'desc' },
});
```

### Calcular Total de Despesas
```typescript
const result = await prisma.transaction.aggregate({
  where: {
    userId: 'user-id',
    type: 'expense',
  },
  _sum: {
    amount: true,
  },
});

const totalExpenses = result._sum.amount || 0;
```

### Calcular Total de Receitas
```typescript
const result = await prisma.transaction.aggregate({
  where: {
    userId: 'user-id',
    type: 'income',
  },
  _sum: {
    amount: true,
  },
});

const totalIncome = result._sum.amount || 0;
```

### Agrupar Transações por Categoria
```typescript
const byCategory = await prisma.transaction.groupBy({
  by: ['categoryId'],
  where: {
    userId: 'user-id',
    type: 'expense',
  },
  _sum: {
    amount: true,
  },
  _count: true,
});

// Resultado:
// [
//   { categoryId: 'cat1', _sum: { amount: 500 }, _count: 5 },
//   { categoryId: 'cat2', _sum: { amount: 300 }, _count: 3 },
// ]
```

### Atualizar Transação
```typescript
const transaction = await prisma.transaction.update({
  where: { id: 'transaction-id' },
  data: {
    description: 'Novo nome',
    amount: 200,
    status: 'pending',
  },
});
```

### Deletar Transação
```typescript
await prisma.transaction.delete({
  where: { id: 'transaction-id' },
});
```

---

## 🏦 Contas Bancárias

### Criar Conta
```typescript
const account = await prisma.bankAccount.create({
  data: {
    userId: 'user-id',
    name: 'Conta Corrente',
    accountNumber: '123456',
    accountType: 'corrente',
    balance: 5000,
  },
});
```

### Listar Contas do Usuário
```typescript
const accounts = await prisma.bankAccount.findMany({
  where: { userId: 'user-id' },
  include: {
    transactions: {
      select: { id: true, amount: true, type: true },
    },
  },
});
```

### Buscar Conta Específica
```typescript
const account = await prisma.bankAccount.findUnique({
  where: { id: 'account-id' },
  include: {
    transactions: true,
  },
});
```

### Atualizar Saldo
```typescript
const account = await prisma.bankAccount.update({
  where: { id: 'account-id' },
  data: {
    balance: 7500,
  },
});
```

### Deletar Conta
```typescript
await prisma.bankAccount.delete({
  where: { id: 'account-id' },
});
```

---

## 💰 Cartões de Crédito

### Criar Cartão
```typescript
const card = await prisma.creditCard.create({
  data: {
    userId: 'user-id',
    name: 'Cartão Principal',
    cardNumber: '1234',
    limit: 10000,
    currentBalance: 2500,
    dueDay: 10,
    closingDay: 5,
  },
});
```

### Listar Cartões
```typescript
const cards = await prisma.creditCard.findMany({
  where: { userId: 'user-id' },
});
```

### Calcular Disponível
```typescript
const card = await prisma.creditCard.findUnique({
  where: { id: 'card-id' },
});

const available = card.limit - card.currentBalance;
```

### Atualizar Saldo
```typescript
const card = await prisma.creditCard.update({
  where: { id: 'card-id' },
  data: {
    currentBalance: 3000,
  },
});
```

---

## 📂 Categorias

### Criar Categoria
```typescript
const category = await prisma.category.create({
  data: {
    userId: 'user-id',
    name: 'Alimentação',
    type: 'expense',
    color: '#ef4444',
  },
});
```

### Listar Categorias de Despesa
```typescript
const categories = await prisma.category.findMany({
  where: {
    userId: 'user-id',
    type: 'expense',
  },
  orderBy: { name: 'asc' },
});
```

### Listar Categorias de Receita
```typescript
const categories = await prisma.category.findMany({
  where: {
    userId: 'user-id',
    type: 'income',
  },
  orderBy: { name: 'asc' },
});
```

### Atualizar Categoria
```typescript
const category = await prisma.category.update({
  where: { id: 'category-id' },
  data: {
    color: '#3b82f6',
  },
});
```

### Deletar Categoria
```typescript
await prisma.category.delete({
  where: { id: 'category-id' },
});
```

---

## 🎯 Metas Financeiras

### Criar Meta
```typescript
const goal = await prisma.financialGoal.create({
  data: {
    userId: 'user-id',
    name: 'Fundo de Emergência',
    targetAmount: 20000,
    currentAmount: 5000,
    deadline: new Date('2025-12-31'),
    category: 'savings',
  },
});
```

### Listar Metas
```typescript
const goals = await prisma.financialGoal.findMany({
  where: { userId: 'user-id' },
  orderBy: { deadline: 'asc' },
});
```

### Calcular Progresso
```typescript
const goal = await prisma.financialGoal.findUnique({
  where: { id: 'goal-id' },
});

const progress = (goal.currentAmount / goal.targetAmount) * 100;
```

### Atualizar Progresso
```typescript
const goal = await prisma.financialGoal.update({
  where: { id: 'goal-id' },
  data: {
    currentAmount: 10000,
  },
});
```

---

## 📈 Investimentos

### Criar Investimento
```typescript
const investment = await prisma.investment.create({
  data: {
    userId: 'user-id',
    name: 'Tesouro Direto - IPCA+',
    type: 'renda_fixa',
    initialAmount: 5000,
    currentAmount: 5250,
    purchaseDate: new Date('2024-08-27'),
  },
});
```

### Listar Investimentos
```typescript
const investments = await prisma.investment.findMany({
  where: { userId: 'user-id' },
});
```

### Calcular Rentabilidade
```typescript
const investment = await prisma.investment.findUnique({
  where: { id: 'investment-id' },
});

const return_value = investment.currentAmount - investment.initialAmount;
const return_percentage = (return_value / investment.initialAmount) * 100;
```

---

## 🚗 Veículos

### Criar Veículo
```typescript
const vehicle = await prisma.vehicle.create({
  data: {
    userId: 'user-id',
    name: 'Carro Principal',
    brand: 'Toyota',
    model: 'Corolla',
    year: 2022,
    licensePlate: 'ABC1234',
  },
});
```

### Listar Veículos
```typescript
const vehicles = await prisma.vehicle.findMany({
  where: { userId: 'user-id' },
});
```

---

## 🏠 Renovações

### Criar Renovação
```typescript
const renovation = await prisma.renovation.create({
  data: {
    userId: 'user-id',
    name: 'Reforma da Cozinha',
    description: 'Renovação completa',
    budget: 15000,
    spent: 8500,
    status: 'in_progress',
    startDate: new Date('2024-10-01'),
  },
});
```

### Listar Renovações
```typescript
const renovations = await prisma.renovation.findMany({
  where: { userId: 'user-id' },
});
```

### Calcular Progresso
```typescript
const renovation = await prisma.renovation.findUnique({
  where: { id: 'renovation-id' },
});

const progress = (renovation.spent / renovation.budget) * 100;
const remaining = renovation.budget - renovation.spent;
```

---

## ✈️ Viagens

### Criar Viagem
```typescript
const travel = await prisma.travel.create({
  data: {
    userId: 'user-id',
    name: 'Férias em Florianópolis',
    destination: 'Florianópolis, SC',
    budget: 5000,
    spent: 2300,
    startDate: new Date('2024-12-20'),
    endDate: new Date('2024-12-27'),
  },
});
```

### Listar Viagens
```typescript
const travels = await prisma.travel.findMany({
  where: { userId: 'user-id' },
  orderBy: { startDate: 'asc' },
});
```

### Calcular Progresso
```typescript
const travel = await prisma.travel.findUnique({
  where: { id: 'travel-id' },
});

const progress = (travel.spent / travel.budget) * 100;
const remaining = travel.budget - travel.spent;
```

---

## 🔍 Queries Avançadas

### Transações com Todas as Relações
```typescript
const transactions = await prisma.transaction.findMany({
  where: { userId: 'user-id' },
  include: {
    category: true,
    bankAccount: true,
    creditCard: true,
  },
  orderBy: { date: 'desc' },
  take: 10, // Limitar a 10 resultados
  skip: 0,  // Paginação
});
```

### Buscar com Múltiplos Filtros
```typescript
const transactions = await prisma.transaction.findMany({
  where: {
    AND: [
      { userId: 'user-id' },
      { type: 'expense' },
      { date: { gte: new Date('2024-01-01') } },
      { amount: { gt: 100 } },
    ],
  },
});
```

### Buscar com OR
```typescript
const transactions = await prisma.transaction.findMany({
  where: {
    OR: [
      { description: { contains: 'Uber' } },
      { description: { contains: 'Taxi' } },
    ],
  },
});
```

### Contar Registros
```typescript
const count = await prisma.transaction.count({
  where: { userId: 'user-id' },
});
```

### Deletar Múltiplos Registros
```typescript
const deleted = await prisma.transaction.deleteMany({
  where: {
    userId: 'user-id',
    status: 'cancelled',
  },
});

console.log(`${deleted.count} transações deletadas`);
```

---

## 🔄 Transações (Database Transactions)

### Múltiplas Operações Atômicas
```typescript
const result = await prisma.$transaction(async (tx) => {
  // Criar transação
  const transaction = await tx.transaction.create({
    data: {
      userId: 'user-id',
      description: 'Compra',
      amount: 100,
      type: 'expense',
      date: new Date(),
    },
  });

  // Atualizar saldo da conta
  const account = await tx.bankAccount.update({
    where: { id: 'account-id' },
    data: {
      balance: {
        decrement: 100,
      },
    },
  });

  return { transaction, account };
});
```

---

## 📊 Relatórios

### Resumo Mensal
```typescript
const now = new Date();
const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

const [income, expenses] = await Promise.all([
  prisma.transaction.aggregate({
    where: {
      userId: 'user-id',
      type: 'income',
      date: { gte: startOfMonth, lte: endOfMonth },
    },
    _sum: { amount: true },
  }),
  prisma.transaction.aggregate({
    where: {
      userId: 'user-id',
      type: 'expense',
      date: { gte: startOfMonth, lte: endOfMonth },
    },
    _sum: { amount: true },
  }),
]);

const balance = (income._sum.amount || 0) - (expenses._sum.amount || 0);

console.log({
  income: income._sum.amount || 0,
  expenses: expenses._sum.amount || 0,
  balance,
});
```

---

**Dica:** Use `npx prisma studio` para explorar dados visualmente!

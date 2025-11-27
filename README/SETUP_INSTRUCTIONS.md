# 🚀 Instruções de Setup - Refatoração PostgreSQL + Prisma

## ⚡ Quick Start (5 minutos)

### 1. Instalar Dependências
```bash
npm install
```

### 2. Configurar Banco de Dados

#### Opção A: Neon (Recomendado - Cloud)
1. Acesse [neon.tech](https://neon.tech)
2. Crie uma conta e projeto
3. Copie a connection string
4. Edite `.env.local`:
```bash
DATABASE_URL=postgresql://user:password@host/database
NEXTAUTH_SECRET=seu-secret-aqui
NEXTAUTH_URL=http://localhost:3000
```

#### Opção B: PostgreSQL Local
```bash
# Instalar PostgreSQL (macOS)
brew install postgresql@15

# Iniciar serviço
brew services start postgresql@15

# Criar banco
createdb fiancas_zen

# Configurar .env.local
DATABASE_URL=postgresql://localhost/fiancas_zen
```

### 3. Criar Banco de Dados
```bash
npm run db:push
```

### 4. Popular com Dados de Teste
```bash
npm run db:seed
```

### 5. Iniciar Servidor
```bash
npm run dev
```

Acesse: http://localhost:3000

---

## 🔑 Credenciais de Teste

Após executar seed:

```
Email: usuario1@example.com
Senha: senha123

Email: usuario2@example.com
Senha: senha123
```

---

## 📊 Visualizar Dados

```bash
npm run db:studio
```

Abre: http://localhost:5555

---

## 🔄 Comandos Úteis

```bash
# Criar nova migration
npm run db:migrate

# Resetar banco (CUIDADO!)
npx prisma db push --force-reset

# Gerar tipos Prisma
npx prisma generate

# Validar schema
npx prisma validate
```

---

## 📝 Exemplo de Uso no Frontend

### Listar Transações
```typescript
import { useTransactions } from '@/hooks/useTransactions';

export function TransactionsList() {
  const { transactions, loading, error } = useTransactions();

  if (loading) return <div>Carregando...</div>;
  if (error) return <div>Erro: {error}</div>;

  return (
    <ul>
      {transactions.map((t) => (
        <li key={t.id}>
          {t.description} - R$ {t.amount}
        </li>
      ))}
    </ul>
  );
}
```

### Criar Transação
```typescript
import { useTransactions } from '@/hooks/useTransactions';

export function AddTransaction() {
  const { addTransaction } = useTransactions();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const success = await addTransaction(
      'Supermercado',
      150.50,
      'expense',
      new Date().toISOString(),
      'category-id',
      'account-id'
    );

    if (success) {
      alert('Transação criada!');
    }
  };

  return <form onSubmit={handleSubmit}>...</form>;
}
```

### Listar Categorias
```typescript
import { useCategories } from '@/hooks/useCategories';

export function CategoriesList() {
  const { categories, loading } = useCategories('expense');

  return (
    <select>
      {categories.map((cat) => (
        <option key={cat.id} value={cat.id}>
          {cat.name}
        </option>
      ))}
    </select>
  );
}
```

---

## 🔐 Autenticação

### Registrar Novo Usuário
```typescript
import { registerUser } from '@/lib/api-client';

const result = await registerUser(
  'novo@example.com',
  'Novo Usuário',
  'senha123'
);

if (result.error) {
  console.error(result.error);
} else {
  console.log('Usuário criado:', result.data);
}
```

### Login com NextAuth
```typescript
import { signIn } from 'next-auth/react';

// Email/Senha
await signIn('credentials', {
  email: 'usuario@example.com',
  password: 'senha123',
  redirect: false,
});

// Google
await signIn('google');
```

### Acessar Sessão
```typescript
import { useSession } from 'next-auth/react';

export function Profile() {
  const { data: session } = useSession();

  return <div>Olá, {session?.user?.name}</div>;
}
```

---

## 🐛 Troubleshooting

### "Can't reach database server"
```bash
# Verificar conexão
psql $DATABASE_URL

# Ou testar com Prisma
npx prisma db execute --stdin < /dev/null
```

### "Unique constraint failed"
```bash
# Limpar dados
npx prisma db push --force-reset

# Re-executar seed
npm run db:seed
```

### "NextAuth session not found"
1. Verificar `.env.local`:
   - `NEXTAUTH_SECRET` deve estar preenchido
   - `NEXTAUTH_URL=http://localhost:3000`
2. Limpar cookies do navegador
3. Reiniciar servidor

### "Prisma Client not initialized"
```bash
npm install
npx prisma generate
npm run dev
```

---

## 📚 Documentação Completa

Veja [DATABASE_MIGRATION_GUIDE.md](./DATABASE_MIGRATION_GUIDE.md) para:
- Arquitetura detalhada
- Schema Prisma completo
- Todas as rotas de API
- Exemplos de requisições
- Migração de dados existentes

---

## ✅ Checklist

- [ ] Dependências instaladas (`npm install`)
- [ ] `.env.local` configurado
- [ ] Banco criado (`npm run db:push`)
- [ ] Dados de teste inseridos (`npm run db:seed`)
- [ ] Servidor rodando (`npm run dev`)
- [ ] Consegue acessar http://localhost:3000
- [ ] Consegue fazer login com usuario1@example.com / senha123
- [ ] Consegue visualizar dados em http://localhost:5555 (Prisma Studio)

---

**Pronto para começar!** 🎉

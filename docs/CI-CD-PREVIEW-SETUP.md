# Guia Completo: CI/CD com Ambiente de Testes Isolado

## 📋 Visão Geral

Este guia configura um fluxo de CI/CD robusto com:
- **Ambiente de Produção**: Dados reais, protegido
- **Ambiente de Preview**: Dados de teste, isolado, com seed automático
- **Neon Branching**: Banco de dados isolado para cada ambiente
- **Automação completa**: Migrações e seed automáticos

## 🎯 Objetivo

Evitar perda de dados em produção criando um ambiente de testes onde você pode:
- Testar mudanças antes de ir para produção
- Ter dados de teste previsíveis e frescos
- Isolar completamente os ambientes
- Promover mudanças testadas para produção com segurança

---

## 📦 Parte 1: Configurar Neon Branching

### 1.1. Criar Branch de Preview no Neon

1. Acesse o [Neon Console](https://console.neon.tech)
2. Selecione seu projeto
3. Vá em **Branches** no menu lateral
4. Clique em **Create Branch**
5. Configure:
   - **Name**: `preview` (ou `staging`)
   - **Parent Branch**: `main` (sua branch de produção)
   - **Type**: Development
6. Clique em **Create**

> 💡 **Importante**: O Neon cria uma cópia instantânea do seu banco de produção. Isso é rápido e não consome espaço extra inicialmente.

### 1.2. Obter Connection Strings

Após criar a branch, você terá duas connection strings:

**Produção (main branch):**
```
postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require
```

**Preview (preview branch):**
```
postgresql://user:pass@ep-yyy-pooler.region.aws.neon.tech/neondb?sslmode=require
```

> 📝 **Nota**: A única diferença é o endpoint (`ep-xxx` vs `ep-yyy`)

---

## 🔧 Parte 2: Configurar Variáveis de Ambiente na Vercel

### 2.1. Acessar Configurações da Vercel

1. Acesse [Vercel Dashboard](https://vercel.com/dashboard)
2. Selecione seu projeto
3. Vá em **Settings** → **Environment Variables**

### 2.2. Configurar DATABASE_URL

Você precisa configurar a mesma variável com valores diferentes para cada ambiente:

#### Para Produção:
- **Key**: `DATABASE_URL`
- **Value**: `postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require`
- **Environment**: ✅ Production (marque apenas Production)

#### Para Preview:
- **Key**: `DATABASE_URL`
- **Value**: `postgresql://user:pass@ep-yyy-pooler.region.aws.neon.tech/neondb?sslmode=require`
- **Environment**: ✅ Preview (marque apenas Preview)

#### Para Development (opcional):
- **Key**: `DATABASE_URL`
- **Value**: Sua connection string local ou de desenvolvimento
- **Environment**: ✅ Development

### 2.3. Configurar DIRECT_URL (se necessário)

Se você usa Prisma Migrate, também configure:

#### Para Produção:
- **Key**: `DIRECT_URL`
- **Value**: `postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require`
- **Environment**: ✅ Production

#### Para Preview:
- **Key**: `DIRECT_URL`
- **Value**: `postgresql://user:pass@ep-yyy.region.aws.neon.tech/neondb?sslmode=require`
- **Environment**: ✅ Preview

> 💡 **Diferença**: DIRECT_URL não usa `-pooler` no endpoint. É usado para migrações.

### 2.4. Configurar Variável de Controle de Seed

Adicione uma variável para controlar quando o seed deve rodar:

- **Key**: `ENABLE_SEED`
- **Value**: `true`
- **Environment**: ✅ Preview (apenas Preview!)

---

## 🚀 Parte 3: Configurar Build Command

### 3.1. Atualizar package.json

Adicione scripts para build e seed:

```json
{
  "scripts": {
    "build": "npm run db:migrate && npm run db:seed:preview && next build",
    "db:migrate": "prisma migrate deploy",
    "db:seed:preview": "node scripts/seed-preview.js",
    "vercel-build": "npm run build"
  }
}
```

### 3.2. Criar Script de Seed Condicional

Crie o arquivo `scripts/seed-preview.js`:

```javascript
#!/usr/bin/env node

/**
 * Script de seed condicional para Preview Deployments
 * Só roda se ENABLE_SEED=true (configurado apenas em Preview)
 */

const { execSync } = require('child_process');

const shouldSeed = process.env.ENABLE_SEED === 'true';
const isProduction = process.env.VERCEL_ENV === 'production';

console.log('🌱 Verificando se deve rodar seed...');
console.log(`   ENABLE_SEED: ${process.env.ENABLE_SEED}`);
console.log(`   VERCEL_ENV: ${process.env.VERCEL_ENV}`);

if (isProduction) {
  console.log('⚠️  Ambiente de PRODUÇÃO detectado - SEED BLOQUEADO por segurança');
  process.exit(0);
}

if (shouldSeed) {
  console.log('✅ Rodando seed para ambiente de Preview...');
  try {
    execSync('npx prisma db seed', { stdio: 'inherit' });
    console.log('✅ Seed concluído com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao rodar seed:', error.message);
    process.exit(1);
  }
} else {
  console.log('⏭️  Seed desabilitado (ENABLE_SEED não está true)');
}
```

Torne o script executável:
```bash
chmod +x scripts/seed-preview.js
```

---

## 🌱 Parte 4: Configurar Seed de Dados de Teste

### 4.1. Atualizar prisma/seed.ts

Crie um seed robusto com dados de teste previsíveis:

```typescript
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Limpar dados existentes (apenas em preview!)
  if (process.env.VERCEL_ENV !== 'production') {
    console.log('🧹 Limpando dados existentes...');
    await prisma.transaction.deleteMany();
    await prisma.category.deleteMany();
    await prisma.creditCard.deleteMany();
    await prisma.bankAccount.deleteMany();
    await prisma.familyMember.deleteMany();
    await prisma.family.deleteMany();
    await prisma.user.deleteMany();
  }

  // 1. Criar usuário de teste
  console.log('👤 Criando usuário de teste...');
  const hashedPassword = await bcrypt.hash('teste123', 10);
  
  const testUser = await prisma.user.upsert({
    where: { email: 'teste@financaszen.com.br' },
    update: {},
    create: {
      email: 'teste@financaszen.com.br',
      name: 'Usuário Teste',
      password: hashedPassword,
      role: 'admin',
      status: 'active',
      licenseStatus: 'active',
      licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 ano
    },
  });

  // 2. Criar família de teste
  console.log('👨‍👩‍👧‍👦 Criando família de teste...');
  const testFamily = await prisma.family.create({
    data: {
      name: 'Família Teste',
      description: 'Família para testes e desenvolvimento',
    },
  });

  // 3. Adicionar usuário à família
  await prisma.familyMember.create({
    data: {
      familyId: testFamily.id,
      userId: testUser.id,
      role: 'owner',
    },
  });

  // 4. Criar contas bancárias
  console.log('🏦 Criando contas bancárias...');
  const bankAccount = await prisma.bankAccount.create({
    data: {
      userId: testUser.id,
      familyId: testFamily.id,
      name: 'Conta Corrente Teste',
      accountNumber: '12345-6',
      agency: '0001',
      balance: 5000.00,
      accountType: 'corrente',
      logoKey: 'nubank',
    },
  });

  // 5. Criar cartões de crédito
  console.log('💳 Criando cartões de crédito...');
  const creditCard = await prisma.creditCard.create({
    data: {
      userId: testUser.id,
      familyId: testFamily.id,
      name: 'Cartão Teste',
      cardNumber: '****1234',
      limit: 10000.00,
      currentBalance: 2500.00,
      dueDay: 10,
      closingDay: 5,
      logoKey: 'mastercard',
    },
  });

  // 6. Criar categorias
  console.log('📁 Criando categorias...');
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        userId: testUser.id,
        familyId: testFamily.id,
        name: 'Alimentação',
        type: 'expense',
        color: '#ef4444',
        icon: 'UtensilsCrossed',
      },
    }),
    prisma.category.create({
      data: {
        userId: testUser.id,
        familyId: testFamily.id,
        name: 'Transporte',
        type: 'expense',
        color: '#3b82f6',
        icon: 'Car',
      },
    }),
    prisma.category.create({
      data: {
        userId: testUser.id,
        familyId: testFamily.id,
        name: 'Salário',
        type: 'income',
        color: '#10b981',
        icon: 'DollarSign',
      },
    }),
  ]);

  // 7. Criar transações de exemplo
  console.log('💰 Criando transações de exemplo...');
  const now = new Date();
  await Promise.all([
    // Receitas
    prisma.transaction.create({
      data: {
        userId: testUser.id,
        familyId: testFamily.id,
        description: 'Salário Janeiro',
        amount: 5000.00,
        type: 'income',
        date: new Date(now.getFullYear(), now.getMonth(), 5),
        status: 'completed',
        categoryId: categories[2].id,
        bankAccountId: bankAccount.id,
      },
    }),
    // Despesas
    prisma.transaction.create({
      data: {
        userId: testUser.id,
        familyId: testFamily.id,
        description: 'Supermercado',
        amount: 450.00,
        type: 'expense',
        date: new Date(now.getFullYear(), now.getMonth(), 10),
        status: 'completed',
        categoryId: categories[0].id,
        creditCardId: creditCard.id,
      },
    }),
    prisma.transaction.create({
      data: {
        userId: testUser.id,
        familyId: testFamily.id,
        description: 'Combustível',
        amount: 250.00,
        type: 'expense',
        date: new Date(now.getFullYear(), now.getMonth(), 12),
        status: 'completed',
        categoryId: categories[1].id,
        bankAccountId: bankAccount.id,
      },
    }),
  ]);

  // 8. Criar planos de licença
  console.log('📋 Criando planos de licença...');
  await prisma.licensePlan.createMany({
    data: [
      {
        name: '30_days',
        displayName: '30 Dias',
        durationDays: 30,
        price: 29.90,
        features: ['Acesso completo', 'Suporte por email'],
      },
      {
        name: '12_months',
        displayName: '12 Meses',
        durationDays: 365,
        price: 299.90,
        features: ['Acesso completo', 'Suporte prioritário', '2 meses grátis'],
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Seed concluído com sucesso!');
  console.log('\n📊 Dados criados:');
  console.log(`   👤 Usuário: teste@financaszen.com.br`);
  console.log(`   🔑 Senha: teste123`);
  console.log(`   👨‍👩‍👧‍👦 Família: ${testFamily.name}`);
  console.log(`   🏦 Contas: 1`);
  console.log(`   💳 Cartões: 1`);
  console.log(`   📁 Categorias: ${categories.length}`);
  console.log(`   💰 Transações: 3`);
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

---

## ⚙️ Parte 5: Configurar Build Settings na Vercel

### 5.1. Atualizar vercel.json

```json
{
  "buildCommand": "npm run vercel-build",
  "installCommand": "npm install",
  "framework": "nextjs",
  "build": {
    "env": {
      "SKIP_ENV_VALIDATION": "true"
    }
  }
}
```

### 5.2. Configurar na Interface da Vercel

1. Vá em **Settings** → **General**
2. Em **Build & Development Settings**:
   - **Framework Preset**: Next.js
   - **Build Command**: `npm run vercel-build`
   - **Install Command**: `npm install`
   - **Output Directory**: `.next` (padrão)

---

## 🔄 Parte 6: Fluxo de Trabalho

### 6.1. Desenvolvimento Local

```bash
# 1. Criar uma branch para sua feature
git checkout -b feature/nova-funcionalidade

# 2. Fazer suas alterações
# ... código ...

# 3. Testar localmente
npm run dev

# 4. Commit e push
git add .
git commit -m "feat: adiciona nova funcionalidade"
git push origin feature/nova-funcionalidade
```

### 6.2. Preview Deployment (Automático)

Quando você faz push, a Vercel automaticamente:

1. ✅ Detecta o push
2. ✅ Cria um Preview Deployment
3. ✅ Usa a DATABASE_URL do Preview (Neon branch)
4. ✅ Roda `prisma migrate deploy` (aplica migrações)
5. ✅ Roda `prisma db seed` (popula dados de teste)
6. ✅ Faz o build do Next.js
7. ✅ Disponibiliza URL de preview

Você receberá um comentário no PR com a URL do preview:
```
✅ Preview deployment ready!
🔗 https://seu-app-git-feature-nova-funcionalidade.vercel.app
```

### 6.3. Testar no Preview

1. Acesse a URL do preview
2. Faça login com: `teste@financaszen.com.br` / `teste123`
3. Teste sua funcionalidade com dados frescos
4. Verifique se tudo funciona

### 6.4. Promover para Produção

Quando estiver satisfeito:

```bash
# 1. Merge para main
git checkout main
git merge feature/nova-funcionalidade
git push origin main
```

A Vercel automaticamente:
1. ✅ Detecta o push para main
2. ✅ Usa a DATABASE_URL de Produção
3. ✅ Roda `prisma migrate deploy` (aplica migrações)
4. ✅ **NÃO roda seed** (protegido!)
5. ✅ Faz deploy em produção

---

## 🛡️ Parte 7: Proteções de Segurança

### 7.1. Proteção Contra Seed em Produção

O script `seed-preview.js` tem múltiplas camadas de proteção:

```javascript
// 1. Verifica se é produção
if (isProduction) {
  console.log('⚠️  PRODUÇÃO - SEED BLOQUEADO');
  process.exit(0);
}

// 2. Verifica se ENABLE_SEED está true
if (shouldSeed) {
  // Só roda se explicitamente habilitado
}
```

### 7.2. Proteção no Seed

O próprio `seed.ts` também verifica:

```typescript
// Limpar dados apenas se NÃO for produção
if (process.env.VERCEL_ENV !== 'production') {
  await prisma.transaction.deleteMany();
  // ...
}
```

### 7.3. Checklist de Segurança

- ✅ `ENABLE_SEED=true` configurado APENAS em Preview
- ✅ Verificação de `VERCEL_ENV` no script
- ✅ Verificação de `VERCEL_ENV` no seed
- ✅ DATABASE_URL diferentes para cada ambiente
- ✅ Neon branches isoladas

---

## 📊 Parte 8: Monitoramento e Logs

### 8.1. Ver Logs do Build

1. Acesse a Vercel Dashboard
2. Clique no deployment
3. Vá em **Build Logs**

Você verá:
```
🌱 Verificando se deve rodar seed...
   ENABLE_SEED: true
   VERCEL_ENV: preview
✅ Rodando seed para ambiente de Preview...
🌱 Iniciando seed do banco de dados...
👤 Criando usuário de teste...
✅ Seed concluído com sucesso!
```

### 8.2. Ver Logs do Neon

1. Acesse o Neon Console
2. Vá em **Monitoring**
3. Selecione a branch (main ou preview)
4. Veja queries, conexões, etc.

---

## 🔧 Parte 9: Troubleshooting

### Problema: Seed não está rodando no Preview

**Solução:**
1. Verifique se `ENABLE_SEED=true` está configurado para Preview na Vercel
2. Verifique os logs do build
3. Confirme que o script `seed-preview.js` existe e é executável

### Problema: Migrações falhando

**Solução:**
1. Verifique se `DIRECT_URL` está configurado
2. Confirme que a connection string está correta
3. Teste a conexão localmente:
```bash
DATABASE_URL="sua-url-preview" npx prisma migrate deploy
```

### Problema: Preview usando banco de produção

**Solução:**
1. Verifique as variáveis de ambiente na Vercel
2. Confirme que Preview tem sua própria `DATABASE_URL`
3. Verifique se marcou apenas "Preview" no checkbox

### Problema: Dados de produção aparecendo no Preview

**Solução:**
1. A branch do Neon foi criada a partir da produção (normal)
2. O seed deve limpar e recriar os dados
3. Verifique se o seed está rodando (veja logs)

---

## 🎯 Parte 10: Boas Práticas

### 10.1. Gestão de Branches do Neon

- Mantenha apenas 1-2 branches de preview ativas
- Delete branches antigas periodicamente
- Use a mesma branch de preview para todos os PRs

### 10.2. Dados de Teste

- Mantenha o seed simples e rápido
- Use dados realistas mas não sensíveis
- Documente as credenciais de teste

### 10.3. Migrações

- Sempre teste migrações no preview primeiro
- Use `prisma migrate deploy` (não `dev`) em produção
- Mantenha migrações reversíveis quando possível

### 10.4. Workflow

```
feature branch → push → preview deploy → teste → merge → production deploy
```

---

## 📝 Resumo dos Comandos

```bash
# Criar branch de feature
git checkout -b feature/nome

# Desenvolver e testar localmente
npm run dev

# Push (cria preview automático)
git push origin feature/nome

# Após aprovação, merge para main
git checkout main
git merge feature/nome
git push origin main
```

---

## ✅ Checklist Final

Antes de considerar a configuração completa, verifique:

- [ ] Branch de preview criada no Neon
- [ ] `DATABASE_URL` configurada para Production e Preview na Vercel
- [ ] `DIRECT_URL` configurada (se necessário)
- [ ] `ENABLE_SEED=true` configurado APENAS para Preview
- [ ] Script `seed-preview.js` criado e executável
- [ ] `prisma/seed.ts` atualizado com dados de teste
- [ ] `package.json` com scripts corretos
- [ ] `vercel.json` atualizado
- [ ] Testado um preview deployment
- [ ] Verificado que seed NÃO roda em produção
- [ ] Documentado credenciais de teste

---

## 🎉 Pronto!

Agora você tem um ambiente de CI/CD robusto que:

✅ Isola completamente produção e preview
✅ Popula dados de teste automaticamente
✅ Protege contra mudanças acidentais em produção
✅ Permite testar mudanças antes de ir para produção
✅ Facilita code review com URLs de preview

**Credenciais de Teste:**
- Email: `teste@financaszen.com.br`
- Senha: `teste123`

---

## 📚 Recursos Adicionais

- [Neon Branching Docs](https://neon.tech/docs/guides/branching)
- [Vercel Preview Deployments](https://vercel.com/docs/concepts/deployments/preview-deployments)
- [Prisma Migrate](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [Prisma Seeding](https://www.prisma.io/docs/guides/database/seed-database)

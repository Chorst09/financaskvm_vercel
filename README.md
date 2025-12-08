# 💰 Finanças em Mãos - Gestão Financeira Pessoal

Uma aplicação completa de gestão financeira pessoal construída com Next.js, Prisma, PostgreSQL e NextAuth.

## 🎯 Características

- ✅ **Autenticação Segura** - Email/Senha + Google OAuth
- ✅ **Gestão de Transações** - Receitas e despesas
- ✅ **Contas Bancárias** - Múltiplas contas
- ✅ **Cartões de Crédito** - Controle de limite
- ✅ **Categorias** - Organize suas transações
- ✅ **Metas Financeiras** - Defina objetivos
- ✅ **Investimentos** - Acompanhe seus ativos
- ✅ **Dashboard** - Visão geral de suas finanças
- ✅ **Interface Moderna** - Tailwind CSS + Shadcn UI

## 🚀 Quick Start

### 1. Clonar o Repositório
```bash
git clone https://github.com/Chorst09/FinancasNeon.git
cd FinancasNeon
```

### 2. Instalar Dependências
```bash
npm install
```

### 3. Configurar Variáveis de Ambiente
Crie um arquivo `.env.local`:
```bash
# Database
DATABASE_URL=postgresql://user:password@host/database

# NextAuth
NEXTAUTH_SECRET=openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=seu-client-id
GOOGLE_CLIENT_SECRET=seu-client-secret
```

### 4. Criar Banco de Dados
```bash
npm run db:push
npm run db:seed
```

### 5. Iniciar Servidor
```bash
npm run dev
```

Acesse: http://localhost:3000

**Credenciais de Teste:**
- Email: `usuario1@example.com`
- Senha: `senha123`

## 📁 Estrutura do Projeto

```
FinancasNeon/
├── prisma/
│   ├── schema.prisma          # Schema do banco de dados
│   └── seed.ts                # Script de seed
├── src/
│   ├── app/
│   │   ├── auth/              # Páginas de autenticação
│   │   ├── dashboard/         # Dashboard principal
│   │   ├── transactions/      # Gestão de transações
│   │   ├── bank-accounts/     # Gestão de contas
│   │   └── api/               # API Routes
│   ├── components/
│   │   ├── layout/            # Componentes de layout
│   │   └── ui/                # Componentes UI
│   ├── hooks/                 # Hooks React customizados
│   ├── lib/
│   │   ├── auth.ts            # Configuração NextAuth
│   │   ├── prisma.ts          # Cliente Prisma
│   │   └── api-client.ts      # Cliente HTTP
│   └── styles/                # Estilos globais
├── README/                    # Documentação
└── package.json
```

## 🔐 Segurança

- ✅ Hash de senha com bcryptjs (10 rounds)
- ✅ JWT sessions com NextAuth
- ✅ Validação de dados com Zod
- ✅ Verificação de propriedade de dados
- ✅ Proteção contra SQL injection (Prisma)
- ✅ CORS automático

## 📚 Documentação

### 🚀 Início Rápido
- **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - ⚡ Referência rápida de comandos
- **[START_HERE.md](./README/START_HERE.md)** - Comece aqui
- **[COMO_INICIAR.md](./README/COMO_INICIAR.md)** - Guia de início

### 🛠️ Configuração
- **[SETUP_INSTRUCTIONS.md](./README/SETUP_INSTRUCTIONS.md)** - Setup completo
- **[CONFIGURAR_EMAIL.md](./README/CONFIGURAR_EMAIL.md)** - Configurar envio de emails
- **[GOOGLE_OAUTH_SETUP.md](./README/GOOGLE_OAUTH_SETUP.md)** - Configurar Google OAuth

### 📥 Importação de Dados
- **[COMO_IMPORTAR_BACKUP.md](./README/COMO_IMPORTAR_BACKUP.md)** - 📥 Importar backup JSON
- **[SCRIPTS_DISPONIVEIS.md](./README/SCRIPTS_DISPONIVEIS.md)** - 🛠️ Todos os scripts disponíveis

### 🗄️ Banco de Dados
- **[DATABASE_MIGRATION_GUIDE.md](./README/DATABASE_MIGRATION_GUIDE.md)** - Guia de migrations
- **[PRISMA_QUERIES_EXAMPLES.md](./README/PRISMA_QUERIES_EXAMPLES.md)** - Exemplos de queries
- **[RESET_DATABASE_INFO.md](./README/RESET_DATABASE_INFO.md)** - Como resetar o banco

### 🎫 Sistema de Licenças
- **[README_SISTEMA_LICENCAS.md](./README/README_SISTEMA_LICENCAS.md)** - Sistema completo de licenças

### 🚀 Deploy
- **[DEPLOY_VERCEL.md](./README/DEPLOY_VERCEL.md)** - Deploy na Vercel
- **[DEPLOY_NETLIFY.md](./README/DEPLOY_NETLIFY.md)** - Deploy na Netlify
- **[DEPLOY_CLOUDFLARE.md](./README/DEPLOY_CLOUDFLARE.md)** - Deploy na Cloudflare

### 📋 Outros
- **[IMPLEMENTATION_CHECKLIST.md](./README/IMPLEMENTATION_CHECKLIST.md)** - Checklist de implementação
- **[TROUBLESHOOTING_IMPORTACAO.md](./README/TROUBLESHOOTING_IMPORTACAO.md)** - Solução de problemas

## 🛠️ Comandos Úteis

```bash
# Desenvolvimento
npm run dev                 # Iniciar servidor (porta 3003)
npm run db:studio          # Abrir Prisma Studio

# Banco de Dados
npm run db:push            # Criar/atualizar banco
npm run db:migrate         # Criar nova migration
npm run db:seed            # Popular com dados de teste

# Administração
npm run create-admin       # Criar usuário admin
npm run list-users         # Listar todos os usuários
npm run reset-admin        # Resetar senha do admin

# Importação de Dados
npm run import-backup <arquivo> <userId>  # Importar backup
npm run validate-import <userId>          # Validar importação
./scripts/full-import.sh <userId>         # Importação completa

# Validação
npm run lint               # Executar linter
npm run typecheck          # Verificar tipos TypeScript

# Produção
npm run build              # Build para produção
npm start                  # Iniciar em produção
```

📖 **Ver todos os scripts:** [SCRIPTS_DISPONIVEIS.md](./README/SCRIPTS_DISPONIVEIS.md)

## 📊 Entidades do Banco de Dados

- **User** - Usuários da aplicação
- **BankAccount** - Contas bancárias
- **CreditCard** - Cartões de crédito
- **Category** - Categorias de transações
- **Transaction** - Transações (receitas/despesas)
- **FinancialGoal** - Metas financeiras
- **Investment** - Investimentos
- **Vehicle** - Veículos
- **Renovation** - Renovações
- **Travel** - Viagens

## 🔗 Rotas de API

### Autenticação
- `POST /api/auth/register` - Registrar novo usuário

### Transações
- `GET /api/transactions` - Listar transações
- `POST /api/transactions` - Criar transação

### Contas Bancárias
- `GET /api/bank-accounts` - Listar contas
- `POST /api/bank-accounts` - Criar conta

### Cartões de Crédito
- `GET /api/credit-cards` - Listar cartões
- `POST /api/credit-cards` - Criar cartão

### Categorias
- `GET /api/categories` - Listar categorias
- `POST /api/categories` - Criar categoria

## 🎣 Hooks React

- `useTransactions()` - Gerenciar transações
- `useCategories()` - Gerenciar categorias
- `useBankAccounts()` - Gerenciar contas
- `useCreditCards()` - Gerenciar cartões

## 📈 Próximos Passos

1. ✅ Setup inicial
2. ✅ Testar autenticação
3. ✅ Criar primeira transação
4. ✅ Adicionar contas bancárias
5. ✅ Configurar categorias
6. ✅ Deploy em produção

## 🐛 Troubleshooting

### "Can't reach database server"
```bash
psql $DATABASE_URL
```

### "Unique constraint failed"
```bash
npx prisma db push --force-reset
npm run db:seed
```

### "NextAuth session not found"
1. Verificar `.env.local` (NEXTAUTH_SECRET, NEXTAUTH_URL)
2. Limpar cookies do navegador
3. Reiniciar servidor

## 📞 Suporte

- **Prisma**: https://www.prisma.io/docs/
- **NextAuth**: https://next-auth.js.org/
- **Neon**: https://neon.tech/docs/
- **PostgreSQL**: https://www.postgresql.org/docs/

## 📝 Licença

MIT

## 👨‍💻 Autor

Carlos Horst

---

**Desenvolvido com ❤️ usando Next.js, Prisma e PostgreSQL**

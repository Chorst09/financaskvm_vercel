# 🚀 Como Iniciar o Projeto

## ⚠️ Erro: EADDRINUSE: address already in use :::3000

Se você receber este erro, significa que já existe um processo usando a porta 3000.

### Solução Rápida

#### macOS/Linux
```bash
# Matar processo na porta 3000
kill -9 $(lsof -t -i :3000)

# Ou usar uma porta diferente
npm run dev -- -p 3001
```

#### Windows
```bash
# Encontrar processo na porta 3000
netstat -ano | findstr :3000

# Matar processo (substitua PID pelo número encontrado)
taskkill /PID <PID> /F

# Ou usar uma porta diferente
npm run dev -- -p 3001
```

---

## 📋 Pré-requisitos

- Node.js 18+ instalado
- npm ou yarn
- PostgreSQL (ou Neon para cloud)
- Git

---

## 🔧 Setup Completo

### 1. Clonar Repositório
```bash
git clone https://github.com/Chorst09/GestaoFinBK_NEON.git
cd GestaoFinBK_NEON
```

### 2. Instalar Dependências
```bash
npm install
```

### 3. Configurar Variáveis de Ambiente

Crie arquivo `.env.local` na raiz do projeto:

```bash
# Database (Neon)
DATABASE_URL=postgresql://user:password@host/database

# NextAuth
NEXTAUTH_SECRET=openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000

# Google OAuth (opcional)
GOOGLE_CLIENT_ID=seu-client-id
GOOGLE_CLIENT_SECRET=seu-client-secret
```

**Gerar NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### 4. Criar Banco de Dados

```bash
# Criar tabelas
npm run db:push

# Popular com dados de teste
npm run db:seed
```

### 5. Iniciar Servidor

```bash
npm run dev
```

**Acesse:** http://localhost:3000

---

## 🔑 Credenciais de Teste

Após executar `npm run db:seed`:

**Email:** `usuario1@example.com`  
**Senha:** `senha123`

---

## 📊 Fluxo de Inicialização

```
1. npm install
   ↓
2. Configurar .env.local
   ↓
3. npm run db:push
   ↓
4. npm run db:seed
   ↓
5. npm run dev
   ↓
6. Acessar http://localhost:3000
   ↓
7. Fazer login
```

---

## 🛠️ Comandos Úteis

```bash
# Desenvolvimento
npm run dev                 # Iniciar servidor (porta 3000)
npm run dev -- -p 3001     # Iniciar em porta diferente

# Banco de Dados
npm run db:push            # Criar/atualizar tabelas
npm run db:migrate         # Criar nova migration
npm run db:seed            # Popular com dados de teste
npm run db:studio          # Abrir Prisma Studio

# Validação
npm run lint               # Executar linter
npm run typecheck          # Verificar tipos TypeScript

# Produção
npm run build              # Build para produção
npm start                  # Iniciar em produção
```

---

## 🔍 Verificar Instalação

### Verificar Node.js
```bash
node --version
npm --version
```

### Verificar Dependências
```bash
npm list next
npm list next-auth
npm list prisma
```

### Verificar Banco de Dados
```bash
npm run db:studio
```

Deve abrir: http://localhost:5555

---

## 🐛 Troubleshooting

### Erro: "Module not found"
```bash
npm install
npm run build
```

### Erro: "EADDRINUSE"
```bash
# macOS/Linux
kill -9 $(lsof -t -i :3000)

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Erro: "DATABASE_URL not found"
Verificar se `.env.local` existe e tem `DATABASE_URL` configurado.

### Erro: "Prisma Client not initialized"
```bash
npm install
npx prisma generate
npm run dev
```

### Erro: "NextAuth session not found"
1. Verificar `.env.local` (NEXTAUTH_SECRET, NEXTAUTH_URL)
2. Limpar cookies do navegador
3. Reiniciar servidor

---

## 📱 Acessar Aplicação

### Desenvolvimento
- **URL:** http://localhost:3000
- **Porta:** 3000
- **Hot Reload:** Ativado

### Produção
```bash
npm run build
npm start
```

---

## 🔐 Segurança

### Variáveis de Ambiente
- Nunca commitar `.env.local`
- Usar `.env.local.example` como template
- Gerar novo NEXTAUTH_SECRET para produção

### Banco de Dados
- Usar conexão segura (SSL)
- Não expor DATABASE_URL
- Fazer backups regulares

---

## 📚 Documentação

- [START_HERE.md](./START_HERE.md) - Comece aqui
- [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md) - Setup rápido
- [DATABASE_MIGRATION_GUIDE.md](./DATABASE_MIGRATION_GUIDE.md) - Guia do banco
- [CORRECAO_NEXTAUTH.md](./CORRECAO_NEXTAUTH.md) - Correção NextAuth

---

## ✅ Checklist

- [ ] Node.js 18+ instalado
- [ ] Repositório clonado
- [ ] Dependências instaladas (`npm install`)
- [ ] `.env.local` configurado
- [ ] Banco de dados criado (`npm run db:push`)
- [ ] Dados de teste inseridos (`npm run db:seed`)
- [ ] Servidor iniciado (`npm run dev`)
- [ ] Consegue acessar http://localhost:3000
- [ ] Consegue fazer login

---

## 🎉 Pronto!

Se tudo funcionou, você deve ver:
- ✅ Servidor rodando em http://localhost:3000
- ✅ Página de login carregando
- ✅ Conseguir fazer login com usuario1@example.com / senha123

---

**Data:** 27 de Novembro de 2024  
**Status:** ✅ Pronto para Usar

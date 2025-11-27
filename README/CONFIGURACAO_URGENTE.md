# ⚠️ CONFIGURAÇÃO URGENTE - DATABASE_URL

## 🚨 Problema Identificado

O arquivo `.env.local` está com valores de exemplo. Você precisa configurar suas credenciais reais!

---

## 🔧 Passo a Passo para Configurar

### 1. Criar Conta no Neon

1. Acesse: https://neon.tech
2. Clique em "Sign Up"
3. Crie uma conta (pode usar GitHub)

### 2. Criar Projeto

1. Clique em "Create Project"
2. Escolha um nome (ex: "financas-zen")
3. Escolha a região mais próxima
4. Clique em "Create Project"

### 3. Copiar Connection String

1. Na página do projeto, clique em "Connection Details"
2. Copie a "Connection String"
3. Deve ser algo como:
   ```
   postgresql://user:password@ep-xxx-xxx.us-east-2.aws.neon.tech/neondb
   ```

### 4. Atualizar .env.local

Edite o arquivo `.env.local` e substitua:

```bash
# ANTES (exemplo)
DATABASE_URL=postgresql://user:password@host/database

# DEPOIS (sua connection string real)
DATABASE_URL=postgresql://seu-usuario:sua-senha@ep-xxx-xxx.us-east-2.aws.neon.tech/neondb
```

### 5. Gerar NEXTAUTH_SECRET

Execute no terminal:

```bash
openssl rand -base64 32
```

Copie o resultado e cole em `.env.local`:

```bash
# ANTES
NEXTAUTH_SECRET=your-secret-key-here-generate-with-openssl-rand-base64-32

# DEPOIS
NEXTAUTH_SECRET=sua-chave-gerada-aqui
```

---

## 📝 Exemplo de .env.local Correto

```bash
# Database (Neon) - SUBSTITUA COM SUAS CREDENCIAIS
DATABASE_URL=postgresql://neondb_owner:npg_xxx@ep-xxx-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require

# NextAuth - GERE UMA CHAVE REAL
NEXTAUTH_SECRET=abc123xyz789...
NEXTAUTH_URL=http://localhost:3003

# Google OAuth (opcional)
GOOGLE_CLIENT_ID=821215759239-quu004lb7km7g9t0vv3ngaqdaajm711v.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=seu-client-secret-real
```

---

## 🚀 Após Configurar

### 1. Criar Banco de Dados
```bash
npm run db:push
```

### 2. Popular com Dados de Teste
```bash
npm run db:seed
```

### 3. Iniciar Servidor
```bash
npm run dev
```

### 4. Fazer Login
- URL: http://localhost:3003
- Email: usuario1@example.com
- Senha: senha123

---

## ⚠️ IMPORTANTE

**SEM O DATABASE_URL CORRETO, NADA VAI FUNCIONAR!**

O erro "Erro ao fazer login" acontece porque:
1. DATABASE_URL não está configurado
2. Prisma não consegue conectar ao banco
3. Não consegue buscar usuário
4. Login falha

---

## 🔍 Verificar Configuração

### Testar Conexão com Banco
```bash
npx prisma db push
```

Se funcionar, está configurado corretamente!

### Verificar Variáveis
```bash
echo $DATABASE_URL
```

Deve mostrar sua connection string real.

---

## 📞 Precisa de Ajuda?

### Opção 1: Usar Neon (Recomendado - Cloud)
- Gratuito até 10GB
- Fácil de configurar
- Sem instalação local
- Link: https://neon.tech

### Opção 2: PostgreSQL Local
```bash
# macOS
brew install postgresql@15
brew services start postgresql@15
createdb financas_zen

# .env.local
DATABASE_URL=postgresql://localhost/financas_zen
```

---

## ✅ Checklist

- [ ] Conta no Neon criada
- [ ] Projeto no Neon criado
- [ ] Connection string copiada
- [ ] DATABASE_URL atualizado em .env.local
- [ ] NEXTAUTH_SECRET gerado e atualizado
- [ ] npm run db:push executado com sucesso
- [ ] npm run db:seed executado com sucesso
- [ ] npm run dev funcionando
- [ ] Login funcionando

---

## 🎯 Próximos Passos

1. **URGENTE:** Configurar DATABASE_URL em .env.local
2. Gerar NEXTAUTH_SECRET
3. Executar npm run db:push
4. Executar npm run db:seed
5. Executar npm run dev
6. Testar login

---

**Sem DATABASE_URL configurado, o projeto não funciona!**

Configure agora e depois tente novamente.

# 🚀 Deploy no Netlify - Guia Completo

## ✅ Configuração Aplicada

O projeto está configurado para deploy no Netlify com:
- Build command otimizado com Prisma
- Node.js 20
- Plugin Next.js do Netlify
- Variáveis de ambiente configuradas

## 📋 Pré-requisitos

1. Conta no Netlify (https://netlify.com)
2. Banco de dados PostgreSQL (Neon, Supabase ou Railway)
3. Projeto conectado ao GitHub

## 🔐 Variáveis de Ambiente Obrigatórias

Configure no Netlify Dashboard → Site settings → Environment variables:

```bash
# Database (obrigatório)
DATABASE_URL=postgresql://user:password@host/database?sslmode=require

# NextAuth (obrigatório)
NEXTAUTH_URL=https://seu-dominio.netlify.app
NEXTAUTH_SECRET=gere-uma-chave-secreta-forte-aqui

# Cron Job Protection (obrigatório)
CRON_SECRET=gere-outra-chave-secreta-aqui
```

### Como gerar secrets seguros:

```bash
# No terminal
openssl rand -base64 32
```

## 🎯 Variáveis Opcionais (Google)

```bash
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=sua-chave-aqui
NEXT_PUBLIC_GOOGLE_API_KEY=sua-chave-aqui
NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID=seu-client-id
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu-client-id
```

## 🚀 Passos para Deploy

### 1. Conectar ao Netlify

**Via Dashboard:**
1. Acesse https://app.netlify.com/start
2. Clique em "Import from Git"
3. Selecione GitHub
4. Escolha seu repositório
5. Configure as variáveis de ambiente
6. Clique em "Deploy site"

**Via CLI (opcional):**
```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod
```

### 2. Configurar Variáveis de Ambiente

No Netlify Dashboard:
1. Vá em Site settings → Environment variables
2. Clique em "Add a variable"
3. Adicione todas as variáveis obrigatórias
4. Clique em "Save"

### 3. Configurar Domínio (Opcional)

1. Vá em Domain settings
2. Clique em "Add custom domain"
3. Siga as instruções para configurar DNS

## 🗄️ Configurar Banco de Dados

### Opção 1: Neon (Recomendado - Grátis)

1. Crie conta em https://neon.tech
2. Crie um novo projeto
3. Copie a **Connection String** (com pooling)
4. Adicione ao Netlify como `DATABASE_URL`

### Opção 2: Supabase

1. Crie conta em https://supabase.com
2. Crie um novo projeto
3. Vá em Settings → Database
4. Copie a connection string (Transaction mode)
5. Adicione ao Netlify como `DATABASE_URL`

### Executar Migrations

Após configurar o banco:

```bash
# Configurar DATABASE_URL local para produção
export DATABASE_URL="sua-url-de-producao"

# Aplicar migrations
npx prisma migrate deploy

# Ou fazer push do schema
npx prisma db push
```

## 👤 Criar Usuário Admin

### Via Script Local

```bash
# Configurar DATABASE_URL local para produção
export DATABASE_URL="sua-url-de-producao"

# Executar script
npm run create-admin
```

### Via Prisma Studio

```bash
npx prisma studio
```

## ✅ Verificar Deploy

1. Acesse sua URL do Netlify
2. Teste o login
3. Verifique os logs no Dashboard
4. Teste as funcionalidades principais

## 🔧 Troubleshooting

### Erro: "Can't reach database server"

**Solução:**
- Verifique se `DATABASE_URL` está correta
- Use connection string com pooling (Neon)
- Certifique-se de que `sslmode=require` está presente

### Erro: "Prisma Client not generated"

**Solução:**
- O comando de build já inclui `prisma generate`
- Limpe o cache: Netlify Dashboard → Deploys → Clear cache and retry deploy

### Erro: "NEXTAUTH_URL is not set"

**Solução:**
- Configure `NEXTAUTH_URL` com sua URL completa
- Exemplo: `https://seu-app.netlify.app`

### Erro: "Function bundling failed"

**Solução:**
- Verifique se o plugin `@netlify/plugin-nextjs` está instalado
- Já está configurado no `netlify.toml`

### Build muito lento

**Normal:** Primeiro deploy pode levar 3-5 minutos
- Prisma precisa gerar o client
- Next.js precisa fazer build completo
- Deploys subsequentes são mais rápidos (cache)

## 📊 Cron Jobs / Scheduled Functions

O Netlify não suporta cron jobs nativamente. Opções:

### Opção 1: Netlify Scheduled Functions (Recomendado)

Crie `netlify/functions/check-licenses.ts`:

```typescript
import { schedule } from '@netlify/functions';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const handler = schedule('0 9 * * *', async () => {
  // Lógica de verificação de licenças
  console.log('Verificando licenças...');
  
  return {
    statusCode: 200,
  };
});
```

### Opção 2: Serviço Externo (EasyCron, Cron-job.org)

1. Crie uma conta em https://cron-job.org
2. Configure um job para chamar:
   ```
   POST https://seu-dominio.netlify.app/api/cron/check-licenses
   Header: Authorization: Bearer SEU_CRON_SECRET
   ```
3. Configure para rodar diariamente às 9h

## 🔄 Atualizações Automáticas

Configurado automaticamente:
- Push para `main` → Deploy em produção
- Pull Request → Deploy de preview
- Rollback disponível no Dashboard

## 📈 Monitoramento

No Netlify Dashboard:
- **Logs**: Ver erros em tempo real
- **Analytics**: Tráfego e performance (plano pago)
- **Functions**: Monitorar execução de funções

## 💰 Limites do Plano Gratuito

- 100 GB de bandwidth/mês
- 300 minutos de build/mês
- 125k invocações de functions/mês
- Sites ilimitados

## 🎉 Pronto!

Seu sistema está no ar no Netlify. Próximos passos:

1. Configure domínio customizado (opcional)
2. SSL é automático no Netlify ✅
3. Configure alertas de erro
4. Monitore uso do banco de dados
5. Configure scheduled functions para cron jobs

## 📞 Suporte

Se precisar de ajuda:
- Logs do Netlify: Dashboard → Deploys → Deploy log
- Documentação Netlify: https://docs.netlify.com
- Documentação Next.js: https://nextjs.org/docs

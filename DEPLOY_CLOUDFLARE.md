# 🚀 Deploy no Cloudflare Pages - Guia Completo

## ✅ Pré-requisitos

1. Conta no Cloudflare (https://dash.cloudflare.com)
2. Banco de dados PostgreSQL (Neon, Supabase ou Railway)
3. Repositório no GitHub: `GestaoFinBK_NEON`

## 📋 Configuração do Next.js para Cloudflare

### 1. Instalar o adaptador do Cloudflare

```bash
npm install @cloudflare/next-on-pages
```

### 2. Atualizar package.json

Adicione os scripts:

```json
{
  "scripts": {
    "pages:build": "npx @cloudflare/next-on-pages",
    "pages:dev": "npx @cloudflare/next-on-pages --watch",
    "pages:deploy": "npm run pages:build && wrangler pages deploy .vercel/output/static"
  }
}
```

### 3. Criar wrangler.toml

Crie o arquivo `wrangler.toml` na raiz:

```toml
name = "financas-em-maos"
compatibility_date = "2024-01-01"
pages_build_output_dir = ".vercel/output/static"

[env.production]
vars = { NODE_ENV = "production" }
```

### 4. Atualizar next.config.ts

Adicione a configuração para Cloudflare:

```typescript
const nextConfig: NextConfig = {
  // ... outras configurações
  
  // Para Cloudflare Pages
  ...(process.env.CF_PAGES && {
    output: 'export',
    images: {
      unoptimized: true,
    },
  }),
};
```

## 🗄️ Configurar Banco de Dados

### Opção 1: Neon (Recomendado)

1. Acesse https://neon.tech
2. Crie um novo projeto
3. Copie a **Connection String** (com pooling)
4. Guarde para usar nas variáveis de ambiente

### Opção 2: Supabase

1. Acesse https://supabase.com
2. Crie um novo projeto
3. Vá em Settings → Database
4. Copie a connection string (Transaction mode)

## 🚀 Deploy no Cloudflare Pages

### Via Dashboard (Recomendado)

1. **Acesse o Dashboard**
   - https://dash.cloudflare.com
   - Vá em "Workers & Pages"
   - Clique em "Create application"
   - Selecione "Pages"

2. **Conectar ao GitHub**
   - Clique em "Connect to Git"
   - Selecione seu repositório: `GestaoFinBK_NEON`
   - Clique em "Begin setup"

3. **Configurar Build**
   - **Project name**: `financas-em-maos`
   - **Production branch**: `main`
   - **Framework preset**: `Next.js`
   - **Build command**: `npx @cloudflare/next-on-pages`
   - **Build output directory**: `.vercel/output/static`

4. **Variáveis de Ambiente**

   Clique em "Environment variables" e adicione:

   ```bash
   # Database
   DATABASE_URL=postgresql://user:password@host/database?sslmode=require
   
   # NextAuth
   NEXTAUTH_URL=https://seu-dominio.pages.dev
   NEXTAUTH_SECRET=gere-uma-chave-secreta-forte
   
   # Cron Secret
   CRON_SECRET=gere-outra-chave-secreta
   
   # Google OAuth (opcional)
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=sua-chave
   NEXT_PUBLIC_GOOGLE_API_KEY=sua-chave
   NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID=seu-client-id
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu-client-id
   GOOGLE_CLIENT_ID=seu-client-id
   GOOGLE_CLIENT_SECRET=seu-client-secret
   
   # Build
   NODE_VERSION=20
   SKIP_ENV_VALIDATION=true
   ```

5. **Deploy**
   - Clique em "Save and Deploy"
   - Aguarde o build completar (3-5 minutos)

### Via CLI (Alternativo)

```bash
# Instalar Wrangler CLI
npm install -g wrangler

# Login no Cloudflare
wrangler login

# Build
npm run pages:build

# Deploy
wrangler pages deploy .vercel/output/static --project-name=financas-em-maos
```

## 🔐 Gerar Secrets

```bash
# No terminal
openssl rand -base64 32
```

Execute duas vezes para gerar:
- `NEXTAUTH_SECRET`
- `CRON_SECRET`

## 🗄️ Aplicar Migrations do Prisma

Após o primeiro deploy:

```bash
# Configure a DATABASE_URL de produção
export DATABASE_URL="sua-url-de-producao"

# Aplique as migrations
npx prisma migrate deploy

# Ou faça push do schema
npx prisma db push
```

## 👤 Criar Usuário Admin

```bash
# Com DATABASE_URL de produção configurada
npm run create-admin
```

Ou use o Prisma Studio:

```bash
npx prisma studio
```

## 🌐 Configurar Domínio Customizado (Opcional)

1. No Dashboard do Cloudflare Pages
2. Vá em "Custom domains"
3. Clique em "Set up a custom domain"
4. Siga as instruções para configurar DNS

## 🔄 Atualizações Automáticas

Configurado automaticamente:
- Push para `main` → Deploy em produção
- Pull Request → Deploy de preview
- Rollback disponível no Dashboard

## ⚙️ Configurar Google OAuth

No Google Cloud Console:

1. **Authorized JavaScript origins**:
   ```
   https://seu-dominio.pages.dev
   https://seu-dominio-customizado.com
   ```

2. **Authorized redirect URIs**:
   ```
   https://seu-dominio.pages.dev/api/auth/callback/google
   https://seu-dominio-customizado.com/api/auth/callback/google
   ```

## 📊 Cron Jobs / Scheduled Tasks

O Cloudflare Pages não suporta cron jobs nativamente. Opções:

### Opção 1: Cloudflare Workers Cron Triggers

Crie um Worker separado:

```javascript
// worker.js
export default {
  async scheduled(event, env, ctx) {
    // Chamar sua API
    await fetch('https://seu-dominio.pages.dev/api/cron/check-licenses', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.CRON_SECRET}`
      }
    });
  }
};
```

Configure no `wrangler.toml`:

```toml
[triggers]
crons = ["0 9 * * *"]
```

### Opção 2: Serviço Externo (EasyCron)

1. Crie conta em https://cron-job.org
2. Configure um job para chamar:
   ```
   POST https://seu-dominio.pages.dev/api/cron/check-licenses
   Header: Authorization: Bearer SEU_CRON_SECRET
   ```
3. Configure para rodar diariamente às 9h

## 🔧 Troubleshooting

### Erro: "Can't reach database server"

**Solução:**
- Verifique se `DATABASE_URL` está correta
- Use connection string com pooling (Neon)
- Certifique-se de que `sslmode=require` está presente

### Erro: "Prisma Client not generated"

**Solução:**
- O build command já inclui `prisma generate`
- Verifique se o Prisma está nas dependencies (não devDependencies)

### Erro: "NEXTAUTH_URL is not set"

**Solução:**
- Configure `NEXTAUTH_URL` com sua URL completa
- Exemplo: `https://seu-app.pages.dev`

### Build muito lento

**Normal:** Primeiro deploy pode levar 3-5 minutos
- Prisma precisa gerar o client
- Next.js precisa fazer build completo
- Deploys subsequentes são mais rápidos (cache)

## 📈 Monitoramento

No Dashboard do Cloudflare:
- **Analytics**: Tráfego e performance
- **Logs**: Ver erros em tempo real
- **Deployments**: Histórico de deploys

## 💰 Limites do Plano Gratuito

- 500 builds/mês
- Unlimited requests
- Unlimited bandwidth
- 100 custom domains

## 🎯 Diferenças vs Vercel/Netlify

### Vantagens:
- ✅ Mais rápido (edge network global)
- ✅ Unlimited bandwidth
- ✅ Melhor para tráfego internacional
- ✅ Integração com Cloudflare Workers

### Desvantagens:
- ❌ Cron jobs requerem Workers separados
- ❌ Menos integrações nativas
- ❌ Curva de aprendizado maior

## 🎉 Pronto!

Seu sistema está no ar no Cloudflare Pages!

### Próximos Passos:

1. ✅ Configure domínio customizado
2. ✅ SSL é automático
3. ✅ Configure cron jobs (Workers)
4. ✅ Monitore analytics
5. ✅ Configure alertas

## 📞 Suporte

- Documentação Cloudflare: https://developers.cloudflare.com/pages
- Documentação Next.js: https://nextjs.org/docs
- Documentação Prisma: https://pris.ly/d/cloudflare

## 🔗 Links Úteis

- Dashboard: https://dash.cloudflare.com
- Workers: https://dash.cloudflare.com/workers
- Analytics: https://dash.cloudflare.com/analytics

# 🚀 Deploy no Vercel - Guia Completo e Atualizado

## ✅ Projeto Pronto para Deploy

O projeto está 100% configurado e pronto para deploy no Vercel! Todas as correções foram aplicadas:

1. ✅ **Prisma Client** configurado para gerar automaticamente
2. ✅ **Build command** otimizado com DATABASE_URL dummy
3. ✅ **Cron jobs** configurados para verificação de licenças
4. ✅ **Variáveis de ambiente** documentadas

## 📋 Variáveis de Ambiente Obrigatórias

Configure no Vercel Dashboard → Settings → Environment Variables:

### Essenciais:

```bash
# Database (PostgreSQL - Neon recomendado)
DATABASE_URL=postgresql://user:password@host/database?sslmode=require

# NextAuth
NEXTAUTH_URL=https://seu-dominio.vercel.app
NEXTAUTH_SECRET=gere-uma-chave-secreta-forte-aqui

# Cron Job Protection
CRON_SECRET=gere-outra-chave-secreta-aqui
```

### Opcionais (Google):

```bash
# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=sua-chave-aqui

# Google OAuth (backup no Drive)
NEXT_PUBLIC_GOOGLE_API_KEY=sua-chave-aqui
NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID=seu-client-id-aqui
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu-client-id-aqui
```

## 🔑 Gerar Chaves Secretas

```bash
# No terminal, execute duas vezes:
openssl rand -base64 32

# Ou use Node.js:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Use uma chave para `NEXTAUTH_SECRET` e outra para `CRON_SECRET`.

## 🗄️ Configurar Banco de Dados

### Opção 1: Neon (Recomendado - Grátis)

1. Acesse https://neon.tech
2. Crie um novo projeto
3. Copie a **Connection String** (com pooling)
4. Adicione ao Vercel como `DATABASE_URL`

### Opção 2: Supabase

1. Acesse https://supabase.com
2. Crie um novo projeto
3. Vá em Settings → Database
4. Copie a connection string (Transaction mode)
5. Adicione ao Vercel como `DATABASE_URL`

## 📝 Passos para Deploy

### 1. Commit e Push

```bash
git add .
git commit -m "fix: corrige build do Prisma no Vercel"
git push origin main
```

### 2. Configurar Vercel

Se ainda não configurou:

1. Acesse https://vercel.com/new
2. Importe seu repositório do GitHub
3. Configure as variáveis de ambiente
4. Clique em "Deploy"

Se já está configurado:
- O Vercel fará deploy automaticamente após o push

### 3. Aplicar Migrations

Após o primeiro deploy bem-sucedido:

```bash
# Configure a DATABASE_URL de produção localmente
export DATABASE_URL="sua-url-de-producao"

# Aplique as migrations
npx prisma migrate deploy

# Ou faça push do schema
npx prisma db push
```

### 4. Criar Usuário Admin

```bash
# Com DATABASE_URL de produção configurada
npm run create-admin
```

Ou use o Prisma Studio:

```bash
npx prisma studio
```

## ✅ Verificar Deploy

1. Acesse sua URL do Vercel
2. Verifique os logs no Dashboard
3. Teste o login
4. Verifique as funcionalidades principais

## 🔧 Troubleshooting

### Erro: "Can't reach database server"

**Causa:** DATABASE_URL incorreta ou banco inacessível

**Solução:**
- Verifique se a URL está correta
- Certifique-se de incluir `?sslmode=require`
- Use connection string com pooling (Neon)

### Erro: "Prisma Client not generated"

**Causa:** Build não executou `prisma generate`

**Solução:**
- ✅ Já corrigido! Verifique se as alterações foram aplicadas
- Limpe o cache: Vercel Dashboard → Deployments → ⋯ → Redeploy

### Erro: "NEXTAUTH_URL is not set"

**Causa:** Variável de ambiente não configurada

**Solução:**
- Configure `NEXTAUTH_URL` com sua URL completa
- Exemplo: `https://seu-app.vercel.app`
- Não use `localhost` em produção

### Erro: "Invalid NEXTAUTH_SECRET"

**Causa:** Secret não configurado ou inválido

**Solução:**
```bash
# Gerar novo secret
openssl rand -base64 32

# Adicionar ao Vercel como NEXTAUTH_SECRET
```

### Build muito lento

**Normal:** Primeiro deploy pode levar 2-4 minutos
- Prisma precisa gerar o client
- Next.js precisa fazer build completo
- Deploys subsequentes são mais rápidos (cache)

## 📊 Cron Jobs

O sistema verifica licenças expiradas diariamente:

```json
{
  "crons": [
    {
      "path": "/api/cron/check-licenses",
      "schedule": "0 9 * * *"
    }
  ]
}
```

**Nota:** Cron jobs requerem plano Pro do Vercel ($20/mês).

Para testar manualmente:

```bash
curl -X POST https://seu-dominio.vercel.app/api/cron/check-licenses \
  -H "Authorization: Bearer SEU_CRON_SECRET"
```

## 🔄 Atualizações Automáticas

Configurado automaticamente:
- Push para `main` → Deploy em produção
- Pull Request → Deploy de preview
- Rollback disponível no Dashboard

## 📈 Monitoramento

No Vercel Dashboard você pode:
- Ver logs em tempo real
- Monitorar performance
- Configurar alertas
- Ver analytics de uso

## 🎉 Pronto!

Seu sistema está no ar. Próximos passos:

1. Configure domínio customizado (opcional)
2. SSL é automático no Vercel ✅
3. Configure alertas de erro
4. Monitore uso do banco de dados
5. Faça backup regular dos dados

## 📞 Suporte

Se precisar de ajuda:
- Logs do Vercel: Dashboard → Deployments → Logs
- Logs do Prisma: Adicione `DEBUG=prisma:*` nas env vars
- Documentação Vercel: https://vercel.com/docs
- Documentação Prisma: https://pris.ly/d/vercel-build

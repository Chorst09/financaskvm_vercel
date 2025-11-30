# ✅ Checklist de Deploy - Vercel

## 📋 Antes de Fazer Deploy

### 1. Banco de Dados (Neon)

- [ ] Criar conta em https://neon.tech
- [ ] Criar novo projeto
- [ ] Copiar Connection String (com pooling)
- [ ] Guardar para usar no Vercel

### 2. Secrets

Gerar secrets seguros:

```bash
openssl rand -base64 32
```

Executar 2 vezes para gerar:
- [ ] `NEXTAUTH_SECRET`
- [ ] `CRON_SECRET`

### 3. Google OAuth (Opcional)

Se quiser login com Google:

- [ ] Criar projeto no Google Cloud Console
- [ ] Habilitar Google OAuth API
- [ ] Criar credenciais OAuth 2.0
- [ ] Copiar Client ID e Client Secret

## 🚀 Deploy no Vercel

### Passo 1: Conectar Repositório

1. Acesse https://vercel.com/new
2. Clique em "Import Git Repository"
3. Selecione: `Chorst09/GestaoFinBK_NEON`
4. Clique em "Import"

### Passo 2: Configurar Variáveis de Ambiente

No Vercel, adicione estas variáveis:

#### Obrigatórias:

```bash
DATABASE_URL=postgresql://user:password@host/database?sslmode=require
NEXTAUTH_URL=https://seu-projeto.vercel.app
NEXTAUTH_SECRET=seu-secret-gerado
CRON_SECRET=outro-secret-gerado
```

#### Opcionais (Google):

```bash
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=sua-chave
NEXT_PUBLIC_GOOGLE_API_KEY=sua-chave
NEXT_PUBLIC_GOOGLE_OAUTH_CLIENT_ID=seu-client-id
NEXT_PUBLIC_GOOGLE_CLIENT_ID=seu-client-id
GOOGLE_CLIENT_ID=seu-client-id
GOOGLE_CLIENT_SECRET=seu-client-secret
```

### Passo 3: Deploy

- [ ] Clicar em "Deploy"
- [ ] Aguardar build completar (3-5 minutos)
- [ ] Verificar se não há erros

## 🗄️ Após o Deploy

### 1. Aplicar Migrations

```bash
# Configurar DATABASE_URL de produção
export DATABASE_URL="sua-url-de-producao"

# Aplicar migrations
npx prisma migrate deploy
```

### 2. Criar Usuário Admin

```bash
# Executar script
npm run create-admin
```

Credenciais padrão:
- Email: `admin@financaszen.com`
- Senha: `admin123`

### 3. Testar o Sistema

- [ ] Acessar URL do Vercel
- [ ] Fazer login como admin
- [ ] Verificar se o menu "Administração" aparece
- [ ] Testar criação de novo usuário
- [ ] Verificar se pede aprovação

### 4. Configurar Google OAuth (se aplicável)

No Google Cloud Console, adicionar URLs:

**Authorized JavaScript origins:**
```
https://seu-projeto.vercel.app
```

**Authorized redirect URIs:**
```
https://seu-projeto.vercel.app/api/auth/callback/google
```

## 🔧 Configurações Avançadas

### Domínio Customizado

1. No Vercel Dashboard
2. Vá em "Settings" → "Domains"
3. Adicione seu domínio
4. Configure DNS conforme instruções

### Cron Jobs

Já configurado! O Vercel executará automaticamente:
- **Rota**: `/api/cron/check-licenses`
- **Horário**: Diariamente às 9h UTC
- **Função**: Verificar licenças expiradas

**Nota**: Cron jobs requerem plano Pro ($20/mês)

### Monitoramento

No Vercel Dashboard:
- **Analytics**: Ver tráfego
- **Logs**: Ver erros em tempo real
- **Speed Insights**: Métricas de performance

## 🐛 Troubleshooting

### Build falhou

**Erro comum**: "Prisma Client not generated"

**Solução**: Já corrigido! O build command inclui `prisma generate`

### Não consegue conectar ao banco

**Verificar**:
- [ ] `DATABASE_URL` está correta
- [ ] Inclui `?sslmode=require`
- [ ] Banco permite conexões externas

### Usuário não consegue fazer login

**Verificar**:
- [ ] Status do usuário é "active" (não "pending")
- [ ] Senha está correta
- [ ] `NEXTAUTH_URL` está configurada

### Menu Administração não aparece

**Verificar**:
- [ ] Usuário tem `role: 'admin'`
- [ ] Executou `npm run create-admin` ou `npx tsx scripts/make-admin.ts`
- [ ] Fez logout e login novamente

## 📊 Arquivos Importantes

### Configuração do Vercel

- `vercel.json` - Configurações de build e cron jobs
- `package.json` - Scripts de build
- `next.config.ts` - Configurações do Next.js

### Banco de Dados

- `prisma/schema.prisma` - Schema do banco
- `prisma/migrations/` - Histórico de migrations

### Scripts Úteis

- `scripts/create-admin.ts` - Criar usuário admin
- `scripts/make-admin.ts` - Tornar usuário existente admin
- `scripts/seed-plans.ts` - Criar planos de licença
- `scripts/check-user.ts` - Verificar estado do usuário

## 🎯 Comandos Úteis

```bash
# Criar admin
npm run create-admin

# Resetar senha do admin
npm run reset-admin

# Criar planos de licença
npx tsx scripts/seed-plans.ts

# Verificar usuário
npx tsx scripts/check-user.ts

# Ver banco de dados
npx prisma studio
```

## ✅ Checklist Final

Antes de considerar o deploy completo:

- [ ] Deploy no Vercel concluído
- [ ] Migrations aplicadas
- [ ] Admin criado
- [ ] Login testado
- [ ] Menu Administração aparece
- [ ] Novo usuário criado (teste)
- [ ] Aprovação de usuário testada
- [ ] Licenças funcionando
- [ ] Google OAuth configurado (se aplicável)
- [ ] Domínio customizado configurado (se aplicável)

## 🎉 Pronto!

Seu sistema está no ar e funcionando!

**URL**: https://seu-projeto.vercel.app

**Próximos passos**:
1. Compartilhar com usuários
2. Monitorar analytics
3. Configurar alertas
4. Fazer backup regular do banco

## 📞 Suporte

- Documentação Vercel: https://vercel.com/docs
- Documentação Next.js: https://nextjs.org/docs
- Documentação Prisma: https://pris.ly/d/vercel-build
- Repositório: https://github.com/Chorst09/GestaoFinBK_NEON

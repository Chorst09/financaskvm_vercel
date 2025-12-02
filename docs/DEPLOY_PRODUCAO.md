# 🚀 Deploy em Produção

## ⚠️ Importante: Netlify vs Vercel

**Recomendação**: Use **Vercel** ao invés de Netlify para aplicações Next.js.

### Por quê?
- ✅ Vercel é feito pela mesma empresa que criou o Next.js
- ✅ Suporte nativo para todas as features do Next.js
- ✅ Edge Functions funcionam perfeitamente
- ✅ Deploy automático do GitHub
- ✅ Gratuito para projetos pessoais

---

## 🎯 Opção 1: Deploy na Vercel (Recomendado)

### Passo 1: Criar Conta na Vercel

1. Acesse: https://vercel.com
2. Clique em "Sign Up"
3. Conecte com sua conta do GitHub

### Passo 2: Importar Projeto

1. No dashboard da Vercel, clique em "Add New Project"
2. Selecione o repositório: `FinancasNeon`
3. Clique em "Import"

### Passo 3: Configurar Variáveis de Ambiente

Na página de configuração, adicione estas variáveis:

```env
# Database (Neon PostgreSQL)
DATABASE_URL=postgresql://user:password@host/database?sslmode=require

# NextAuth
NEXTAUTH_URL=https://seu-dominio.vercel.app
NEXTAUTH_SECRET=gere-uma-chave-secreta-aqui

# Google OAuth (Opcional)
GOOGLE_CLIENT_ID=seu-google-client-id
GOOGLE_CLIENT_SECRET=seu-google-client-secret

# Cron Job Secret
CRON_SECRET=gere-outra-chave-secreta

# Email Service (Opcional)
RESEND_API_KEY=re_xxxxxxxxxxxxx
# ou
SENDGRID_API_KEY=SG.xxxxxxxxxxxxx
```

### Passo 4: Deploy

1. Clique em "Deploy"
2. Aguarde o build (2-3 minutos)
3. Acesse a URL gerada

### Passo 5: Configurar Domínio (Opcional)

1. Vá em "Settings" → "Domains"
2. Adicione seu domínio personalizado
3. Configure o DNS conforme instruções

### Passo 6: Executar Scripts Iniciais

Após o primeiro deploy, execute via terminal local:

```bash
# Conectar ao banco de produção
DATABASE_URL="sua-url-de-producao" npx prisma db push

# Criar planos de licença
DATABASE_URL="sua-url-de-producao" npx tsx scripts/seed-license-plans.ts

# Criar usuário admin
DATABASE_URL="sua-url-de-producao" npx tsx scripts/create-admin.ts
```

---

## 🎯 Opção 2: Deploy na Netlify (Não Recomendado)

### ⚠️ Limitações do Netlify com Next.js:

- ❌ Não suporta todas as features do Next.js 15
- ❌ Edge Functions podem não funcionar
- ❌ Middleware pode ter problemas
- ❌ API Routes podem ser lentas

### Se ainda quiser usar Netlify:

1. Instale o plugin:
```bash
npm install -D @netlify/plugin-nextjs
```

2. Crie `netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[build.environment]
  NODE_VERSION = "18"
```

3. Configure as mesmas variáveis de ambiente no painel da Netlify

---

## 📋 Variáveis de Ambiente Obrigatórias

### 1. DATABASE_URL (Obrigatório)

Sua string de conexão do Neon PostgreSQL:

```env
DATABASE_URL=postgresql://user:password@ep-xxx.us-east-1.aws.neon.tech/neondb?sslmode=require
```

**Como obter:**
1. Acesse: https://console.neon.tech
2. Selecione seu projeto
3. Vá em "Connection Details"
4. Copie a "Connection string"

### 2. NEXTAUTH_URL (Obrigatório)

URL do seu site em produção:

```env
NEXTAUTH_URL=https://seu-dominio.vercel.app
```

### 3. NEXTAUTH_SECRET (Obrigatório)

Chave secreta para criptografia:

```bash
# Gerar chave secreta
openssl rand -base64 32
```

Resultado exemplo:
```env
NEXTAUTH_SECRET=Kx8vN2mP9qR4sT6uV8wX0yZ1aB3cD5eF7gH9iJ1kL3mN5oP7qR9sT1uV3wX5yZ7a
```

### 4. CRON_SECRET (Obrigatório)

Chave para proteger o cron job:

```bash
# Gerar outra chave
openssl rand -base64 32
```

```env
CRON_SECRET=outra-chave-secreta-diferente
```

---

## 🔧 Variáveis Opcionais

### Google OAuth (Para login com Google)

```env
GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxx
```

**Como obter:**
1. Acesse: https://console.cloud.google.com
2. Crie um projeto
3. Vá em "APIs & Services" → "Credentials"
4. Crie "OAuth 2.0 Client ID"
5. Adicione URLs autorizadas:
   - `https://seu-dominio.vercel.app`
   - `https://seu-dominio.vercel.app/api/auth/callback/google`

### Email Service (Para notificações)

**Opção A: Resend (Recomendado)**
```env
RESEND_API_KEY=re_xxxxxxxxxxxxx
```

1. Acesse: https://resend.com
2. Crie uma conta
3. Gere uma API Key

**Opção B: SendGrid**
```env
SENDGRID_API_KEY=SG.xxxxxxxxxxxxx
```

1. Acesse: https://sendgrid.com
2. Crie uma conta
3. Gere uma API Key

---

## 🎯 Checklist de Deploy

### Antes do Deploy:

- [ ] Banco de dados Neon criado
- [ ] Variáveis de ambiente configuradas
- [ ] Código commitado no GitHub
- [ ] `.env.local` NÃO commitado (está no .gitignore)

### Durante o Deploy:

- [ ] Projeto importado na Vercel
- [ ] Build concluído com sucesso
- [ ] Site acessível na URL gerada

### Após o Deploy:

- [ ] Executar `prisma db push` no banco de produção
- [ ] Executar script de seed dos planos
- [ ] Criar usuário admin
- [ ] Testar login
- [ ] Testar criação de licença
- [ ] Configurar domínio personalizado (opcional)
- [ ] Configurar cron job (Vercel Cron)

---

## 🔄 Configurar Cron Job na Vercel

### 1. Criar arquivo `vercel.json` (já existe)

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

### 2. Proteger o endpoint

O endpoint já está protegido com `CRON_SECRET`.

### 3. Testar manualmente

```bash
curl -X GET https://seu-dominio.vercel.app/api/cron/check-licenses \
  -H "Authorization: Bearer SEU_CRON_SECRET"
```

---

## 🔒 Segurança em Produção

### 1. Nunca commite credenciais

```bash
# Verificar se .env.local está no .gitignore
cat .gitignore | grep .env.local
```

### 2. Use chaves fortes

```bash
# Gerar chaves seguras
openssl rand -base64 32
```

### 3. Configure HTTPS

A Vercel já fornece HTTPS automaticamente.

### 4. Limite de taxa (Rate Limiting)

Considere adicionar rate limiting nas APIs públicas.

---

## 📊 Monitoramento

### Vercel Analytics

1. Vá em "Analytics" no dashboard
2. Ative o Vercel Analytics
3. Monitore:
   - Tempo de resposta
   - Erros
   - Tráfego

### Logs

1. Vá em "Deployments"
2. Clique no deployment
3. Veja "Functions" para logs das APIs

---

## 🆘 Problemas Comuns

### Build falha

**Erro**: `Module not found`
**Solução**: Verifique se todas as dependências estão no `package.json`

```bash
npm install
```

### Banco de dados não conecta

**Erro**: `Can't reach database server`
**Solução**: 
1. Verifique se `DATABASE_URL` está correta
2. Adicione `?sslmode=require` no final da URL
3. Verifique se o IP da Vercel está permitido no Neon

### Middleware não funciona

**Erro**: `Middleware error`
**Solução**: Já corrigido! O middleware não usa Prisma diretamente.

### Cron job não executa

**Solução**:
1. Verifique se `vercel.json` está commitado
2. Verifique se `CRON_SECRET` está configurado
3. Teste manualmente primeiro

---

## 📝 Comandos Úteis

```bash
# Conectar ao banco de produção
DATABASE_URL="sua-url" npx prisma studio

# Ver logs em tempo real
vercel logs --follow

# Fazer deploy manual
vercel --prod

# Ver variáveis de ambiente
vercel env ls

# Adicionar variável de ambiente
vercel env add DATABASE_URL
```

---

## 🎉 Pronto!

Após seguir todos os passos, seu sistema estará em produção!

**URLs importantes:**
- Site: https://seu-dominio.vercel.app
- Admin: https://seu-dominio.vercel.app/admin
- Login: https://seu-dominio.vercel.app/auth/signin

**Credenciais padrão:**
- Email: admin@financaszen.com
- Senha: admin123

**⚠️ Lembre-se de mudar a senha após o primeiro login!**

---

## 📞 Suporte

- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
- Neon Docs: https://neon.tech/docs
- Prisma Docs: https://www.prisma.io/docs

# 🔑 Credenciais Necessárias para Deploy

## ✅ Obrigatórias

### 1. DATABASE_URL
```env
DATABASE_URL=postgresql://user:password@host/database?sslmode=require
```
**Onde obter:** Neon Console → Connection Details  
**Link:** https://console.neon.tech

---

### 2. NEXTAUTH_URL
```env
NEXTAUTH_URL=https://seu-dominio.vercel.app
```
**Valor:** URL do seu site em produção

---

### 3. NEXTAUTH_SECRET
```env
NEXTAUTH_SECRET=Kx8vN2mP9qR4sT6uV8wX0yZ1aB3cD5eF7gH9iJ1kL3mN5oP7qR9sT1uV3wX5yZ7a
```
**Como gerar:**
```bash
openssl rand -base64 32
```

---

### 4. CRON_SECRET
```env
CRON_SECRET=outra-chave-diferente-da-anterior
```
**Como gerar:**
```bash
openssl rand -base64 32
```

---

## 🔧 Opcionais (mas recomendadas)

### 5. GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET
```env
GOOGLE_CLIENT_ID=xxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxx
```
**Onde obter:** Google Cloud Console → APIs & Services → Credentials  
**Link:** https://console.cloud.google.com

**Para que serve:** Login com Google

---

### 6. RESEND_API_KEY (ou SENDGRID_API_KEY)
```env
RESEND_API_KEY=re_xxxxxxxxxxxxx
```
**Onde obter:** Resend Dashboard → API Keys  
**Link:** https://resend.com

**Para que serve:** Envio de emails (notificações de licença)

---

## 📋 Resumo Rápido

| Variável | Obrigatória? | Como Obter |
|----------|--------------|------------|
| `DATABASE_URL` | ✅ Sim | Neon Console |
| `NEXTAUTH_URL` | ✅ Sim | URL do seu site |
| `NEXTAUTH_SECRET` | ✅ Sim | `openssl rand -base64 32` |
| `CRON_SECRET` | ✅ Sim | `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | ❌ Não | Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | ❌ Não | Google Cloud Console |
| `RESEND_API_KEY` | ❌ Não | Resend Dashboard |

---

## 🚀 Passo a Passo Rápido

### 1. Gerar Chaves Secretas
```bash
# NEXTAUTH_SECRET
openssl rand -base64 32

# CRON_SECRET
openssl rand -base64 32
```

### 2. Obter DATABASE_URL
1. Acesse: https://console.neon.tech
2. Selecione seu projeto
3. Copie a "Connection string"
4. Adicione `?sslmode=require` no final

### 3. Configurar na Vercel
1. Acesse: https://vercel.com
2. Selecione seu projeto
3. Vá em "Settings" → "Environment Variables"
4. Adicione cada variável

### 4. Fazer Deploy
1. Clique em "Deployments"
2. Clique em "Redeploy"
3. Aguarde o build

### 5. Executar Scripts Iniciais
```bash
# Criar tabelas
DATABASE_URL="sua-url-de-producao" npx prisma db push

# Criar planos
DATABASE_URL="sua-url-de-producao" npx tsx scripts/seed-license-plans.ts

# Criar admin
DATABASE_URL="sua-url-de-producao" npx tsx scripts/create-admin.ts
```

---

## ✅ Checklist

- [ ] `DATABASE_URL` configurada
- [ ] `NEXTAUTH_URL` configurada
- [ ] `NEXTAUTH_SECRET` gerada e configurada
- [ ] `CRON_SECRET` gerada e configurada
- [ ] Deploy realizado com sucesso
- [ ] Tabelas criadas no banco
- [ ] Planos de licença criados
- [ ] Usuário admin criado
- [ ] Login testado
- [ ] Sistema funcionando

---

## 🎯 Credenciais Padrão do Admin

Após executar `scripts/create-admin.ts`:

```
Email: admin@financaszen.com
Senha: admin123
```

**⚠️ IMPORTANTE:** Mude a senha após o primeiro login!

---

## 📞 Links Úteis

- **Vercel Dashboard:** https://vercel.com/dashboard
- **Neon Console:** https://console.neon.tech
- **Google Cloud Console:** https://console.cloud.google.com
- **Resend Dashboard:** https://resend.com/dashboard

---

## 🆘 Precisa de Ajuda?

Consulte: `docs/DEPLOY_PRODUCAO.md` para guia completo.

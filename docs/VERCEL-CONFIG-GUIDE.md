# 🔧 Guia Visual: Configuração da Vercel

## 📋 Índice

1. [Configurar Variáveis de Ambiente](#1-configurar-variáveis-de-ambiente)
2. [Configurar Build Settings](#2-configurar-build-settings)
3. [Verificar Deployments](#3-verificar-deployments)
4. [Monitorar Logs](#4-monitorar-logs)

---

## 1. Configurar Variáveis de Ambiente

### Passo 1: Acessar Settings

```
Vercel Dashboard
  └─ Seu Projeto
      └─ Settings (aba superior)
          └─ Environment Variables (menu lateral)
```

### Passo 2: Adicionar DATABASE_URL para Produção

**Clique em "Add New"**

```
┌─────────────────────────────────────────────────────────┐
│ Add Environment Variable                                │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Key:                                                    │
│ ┌─────────────────────────────────────────────────┐   │
│ │ DATABASE_URL                                    │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ Value:                                                  │
│ ┌─────────────────────────────────────────────────┐   │
│ │ postgresql://user:pass@ep-xxx-pooler...         │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ Environments:                                           │
│ ☐ Development                                          │
│ ☐ Preview                                              │
│ ☑ Production  ← MARCAR APENAS ESTE                    │
│                                                         │
│ [ Cancel ]  [ Save ]                                   │
└─────────────────────────────────────────────────────────┘
```

**⚠️ IMPORTANTE:** Marque APENAS "Production"

### Passo 3: Adicionar DATABASE_URL para Preview

**Clique em "Add New" novamente**

```
┌─────────────────────────────────────────────────────────┐
│ Add Environment Variable                                │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Key:                                                    │
│ ┌─────────────────────────────────────────────────┐   │
│ │ DATABASE_URL                                    │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ Value:                                                  │
│ ┌─────────────────────────────────────────────────┐   │
│ │ postgresql://user:pass@ep-yyy-pooler...         │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ Environments:                                           │
│ ☐ Development                                          │
│ ☑ Preview  ← MARCAR APENAS ESTE                       │
│ ☐ Production                                           │
│                                                         │
│ [ Cancel ]  [ Save ]                                   │
└─────────────────────────────────────────────────────────┘
```

**⚠️ IMPORTANTE:** Marque APENAS "Preview"

### Passo 4: Adicionar ENABLE_SEED

**Clique em "Add New"**

```
┌─────────────────────────────────────────────────────────┐
│ Add Environment Variable                                │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Key:                                                    │
│ ┌─────────────────────────────────────────────────┐   │
│ │ ENABLE_SEED                                     │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ Value:                                                  │
│ ┌─────────────────────────────────────────────────┐   │
│ │ true                                            │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ Environments:                                           │
│ ☐ Development                                          │
│ ☑ Preview  ← MARCAR APENAS ESTE                       │
│ ☐ Production                                           │
│                                                         │
│ [ Cancel ]  [ Save ]                                   │
└─────────────────────────────────────────────────────────┘
```

**🛡️ CRÍTICO:** NUNCA marque Production para ENABLE_SEED!

### Passo 5: Adicionar Outras Variáveis

Repita o processo para:

**NEXTAUTH_URL:**
- Production: `https://seu-dominio.com`
- Preview: Deixe vazio (Vercel usa URL automática)

**NEXTAUTH_SECRET:**
- Production: Seu secret
- Preview: Mesmo secret (ou diferente se preferir)

**Outras variáveis necessárias:**
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET
- MERCADOPAGO_ACCESS_TOKEN
- etc.

### Resultado Final

Sua lista deve ficar assim:

```
┌─────────────────────────────────────────────────────────────────┐
│ Environment Variables                                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ DATABASE_URL                                                    │
│   Production: postgresql://...ep-xxx...                        │
│   Preview:    postgresql://...ep-yyy...                        │
│                                                                 │
│ ENABLE_SEED                                                     │
│   Preview:    true                                             │
│                                                                 │
│ NEXTAUTH_URL                                                    │
│   Production: https://seu-dominio.com                          │
│                                                                 │
│ NEXTAUTH_SECRET                                                 │
│   Production: seu-secret-aqui                                  │
│   Preview:    seu-secret-aqui                                  │
│                                                                 │
│ ... outras variáveis ...                                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. Configurar Build Settings

### Passo 1: Acessar Settings

```
Vercel Dashboard
  └─ Seu Projeto
      └─ Settings
          └─ General (menu lateral)
              └─ Build & Development Settings
```

### Passo 2: Configurar

```
┌─────────────────────────────────────────────────────────┐
│ Build & Development Settings                            │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Framework Preset:                                       │
│ ┌─────────────────────────────────────────────────┐   │
│ │ Next.js                                         │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ Build Command:                                          │
│ ┌─────────────────────────────────────────────────┐   │
│ │ npm run vercel-build                            │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ Output Directory:                                       │
│ ┌─────────────────────────────────────────────────┐   │
│ │ .next                                           │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ Install Command:                                        │
│ ┌─────────────────────────────────────────────────┐   │
│ │ npm install                                     │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ Development Command:                                    │
│ ┌─────────────────────────────────────────────────┐   │
│ │ npm run dev                                     │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ [ Save ]                                               │
└─────────────────────────────────────────────────────────┘
```

---

## 3. Verificar Deployments

### Passo 1: Acessar Deployments

```
Vercel Dashboard
  └─ Seu Projeto
      └─ Deployments (aba superior)
```

### Passo 2: Ver Lista de Deployments

```
┌─────────────────────────────────────────────────────────────────┐
│ Deployments                                                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ✅ Production  main  2 minutes ago                             │
│    https://seu-dominio.com                                     │
│    [View Logs] [Visit]                                         │
│                                                                 │
│ ✅ Preview  feature/nova-funcionalidade  5 minutes ago         │
│    https://seu-app-git-feature-nova-funcionalidade.vercel.app │
│    [View Logs] [Visit]                                         │
│                                                                 │
│ ✅ Preview  feature/outra-feature  1 hour ago                  │
│    https://seu-app-git-feature-outra-feature.vercel.app       │
│    [View Logs] [Visit]                                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Passo 3: Identificar Tipo de Deploy

**Production:**
- Badge verde "Production"
- Branch: main
- URL: Seu domínio customizado

**Preview:**
- Badge azul "Preview"
- Branch: feature/xyz
- URL: Gerada automaticamente

---

## 4. Monitorar Logs

### Passo 1: Clicar em "View Logs"

```
Vercel Dashboard
  └─ Seu Projeto
      └─ Deployments
          └─ [Deployment específico]
              └─ [View Logs]
```

### Passo 2: Ver Build Logs

**Preview (esperado):**

```
┌─────────────────────────────────────────────────────────┐
│ Build Logs                                              │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ [00:00:05] Installing dependencies...                  │
│ [00:00:15] ✓ Dependencies installed                   │
│                                                         │
│ [00:00:16] Running build command...                    │
│ [00:00:17] > npm run vercel-build                      │
│                                                         │
│ [00:00:18] Running prisma migrate deploy...            │
│ [00:00:20] ✓ Migrations applied                       │
│                                                         │
│ [00:00:21] 🌱 Verificando se deve rodar seed...       │
│ [00:00:21]    ENABLE_SEED: true                       │
│ [00:00:21]    VERCEL_ENV: preview                     │
│ [00:00:21] ✅ Rodando seed para ambiente de Preview... │
│                                                         │
│ [00:00:22] 🌱 Iniciando seed do banco de dados...     │
│ [00:00:23] 👤 Criando usuário de teste...             │
│ [00:00:24] 👨‍👩‍👧‍👦 Criando família de teste...            │
│ [00:00:25] 🏦 Criando contas bancárias...             │
│ [00:00:26] 💳 Criando cartões de crédito...           │
│ [00:00:27] 📁 Criando categorias...                   │
│ [00:00:28] 💰 Criando transações de exemplo...        │
│                                                         │
│ [00:00:29] ✅ Seed concluído com sucesso!             │
│ [00:00:29]    👤 Usuário: teste@financaszen.com.br    │
│ [00:00:29]    🔑 Senha: teste123                      │
│                                                         │
│ [00:00:30] Building Next.js...                         │
│ [00:01:00] ✓ Build completed                          │
│                                                         │
│ [00:01:05] ✅ Deployment ready                        │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Production (esperado):**

```
┌─────────────────────────────────────────────────────────┐
│ Build Logs                                              │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ [00:00:05] Installing dependencies...                  │
│ [00:00:15] ✓ Dependencies installed                   │
│                                                         │
│ [00:00:16] Running build command...                    │
│ [00:00:17] > npm run vercel-build                      │
│                                                         │
│ [00:00:18] Running prisma migrate deploy...            │
│ [00:00:20] ✓ Migrations applied                       │
│                                                         │
│ [00:00:21] 🌱 Verificando se deve rodar seed...       │
│ [00:00:21]    ENABLE_SEED: não definido               │
│ [00:00:21]    VERCEL_ENV: production                  │
│ [00:00:21] 🛡️  AMBIENTE DE PRODUÇÃO DETECTADO         │
│ [00:00:21] ⛔  SEED BLOQUEADO POR SEGURANÇA           │
│ [00:00:21] ✅ Continuando build sem seed...           │
│                                                         │
│ [00:00:22] Building Next.js...                         │
│ [00:00:52] ✓ Build completed                          │
│                                                         │
│ [00:00:57] ✅ Deployment ready                        │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Passo 3: Verificar Erros

**Se houver erro:**

```
┌─────────────────────────────────────────────────────────┐
│ Build Logs                                              │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ [00:00:21] ❌ Error: Connection refused                │
│ [00:00:21]    DATABASE_URL is invalid                 │
│                                                         │
│ ❌ Build failed                                        │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Ações:**
1. Verificar DATABASE_URL
2. Verificar se banco está acessível
3. Verificar logs do Neon

---

## 5. Configurar Domínio Customizado

### Passo 1: Acessar Domains

```
Vercel Dashboard
  └─ Seu Projeto
      └─ Settings
          └─ Domains
```

### Passo 2: Adicionar Domínio

```
┌─────────────────────────────────────────────────────────┐
│ Domains                                                 │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Add Domain:                                             │
│ ┌─────────────────────────────────────────────────┐   │
│ │ seu-dominio.com                                 │   │
│ └─────────────────────────────────────────────────┘   │
│ [ Add ]                                                │
│                                                         │
│ Current Domains:                                        │
│ • seu-app.vercel.app (Default)                        │
│ • seu-dominio.com (Custom)                            │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### Passo 3: Configurar DNS

Vercel fornecerá instruções:

```
┌─────────────────────────────────────────────────────────┐
│ DNS Configuration                                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Add these records to your DNS provider:                │
│                                                         │
│ Type: A                                                │
│ Name: @                                                │
│ Value: 76.76.21.21                                     │
│                                                         │
│ Type: CNAME                                            │
│ Name: www                                              │
│ Value: cname.vercel-dns.com                           │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 6. Configurar Notificações

### Passo 1: Acessar Notifications

```
Vercel Dashboard
  └─ Seu Projeto
      └─ Settings
          └─ Notifications
```

### Passo 2: Configurar

```
┌─────────────────────────────────────────────────────────┐
│ Notifications                                           │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ ☑ Email on deployment success                         │
│ ☑ Email on deployment failure                         │
│ ☑ Slack notifications                                  │
│ ☐ Discord notifications                                │
│                                                         │
│ Email:                                                  │
│ ┌─────────────────────────────────────────────────┐   │
│ │ seu-email@example.com                           │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ [ Save ]                                               │
└─────────────────────────────────────────────────────────┘
```

---

## 7. Integração com GitHub

### Passo 1: Conectar Repositório

```
Vercel Dashboard
  └─ Seu Projeto
      └─ Settings
          └─ Git
```

### Passo 2: Configurar

```
┌─────────────────────────────────────────────────────────┐
│ Git Integration                                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Connected Repository:                                   │
│ 🔗 github.com/seu-usuario/seu-projeto                  │
│                                                         │
│ Production Branch:                                      │
│ ┌─────────────────────────────────────────────────┐   │
│ │ main                                            │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ ☑ Auto-deploy on push to production branch            │
│ ☑ Create preview deployments for all branches         │
│ ☑ Comment on pull requests with preview URL           │
│                                                         │
│ [ Save ]                                               │
└─────────────────────────────────────────────────────────┘
```

---

## ✅ Checklist Final

Após configurar tudo, verifique:

- [ ] DATABASE_URL configurada para Production
- [ ] DATABASE_URL configurada para Preview (diferente!)
- [ ] ENABLE_SEED=true configurado APENAS para Preview
- [ ] Build Command: `npm run vercel-build`
- [ ] Framework: Next.js
- [ ] Git conectado
- [ ] Auto-deploy habilitado
- [ ] Notificações configuradas
- [ ] Domínio customizado (opcional)

---

## 🎉 Pronto!

Sua Vercel está configurada corretamente para CI/CD com preview environment!

**Próximos passos:**
1. Fazer um push de teste
2. Verificar se preview é criado
3. Verificar logs
4. Testar com credenciais de teste

---

**Dúvidas?** Consulte [CI-CD-PREVIEW-SETUP.md](./CI-CD-PREVIEW-SETUP.md)

# 🚀 Deploy no Netlify - Guia Completo

## ⚠️ Aviso Importante

O Netlify tem limitações com Next.js 15. Se possível, use **Vercel** (veja `docs/DEPLOY_PRODUCAO.md`).

Mas se você precisa usar Netlify, siga este guia.

---

## 📋 Pré-requisitos

1. ✅ Conta no Netlify (https://netlify.com)
2. ✅ Repositório no GitHub
3. ✅ Banco de dados Neon configurado
4. ✅ Variáveis de ambiente prontas

---

## 🔧 Passo 1: Configurar Variáveis de Ambiente

No painel do Netlify, vá em **Site settings** → **Environment variables** e adicione:

### Obrigatórias:

```env
DATABASE_URL=postgresql://user:password@host/database?sslmode=require
NEXTAUTH_URL=https://seu-site.netlify.app
NEXTAUTH_SECRET=sua-chave-secreta-aqui
CRON_SECRET=outra-chave-secreta
NODE_VERSION=18
```

### Como gerar as chaves:

```bash
# NEXTAUTH_SECRET
openssl rand -base64 32

# CRON_SECRET
openssl rand -base64 32
```

### Opcionais:

```env
GOOGLE_CLIENT_ID=seu-google-client-id
GOOGLE_CLIENT_SECRET=seu-google-client-secret
RESEND_API_KEY=re_xxxxxxxxxxxxx
```

---

## 🔧 Passo 2: Configurar Build Settings

No painel do Netlify:

1. Vá em **Site settings** → **Build & deploy** → **Build settings**

2. Configure:
   - **Build command**: `npm run build`
   - **Publish directory**: `.next`
   - **Node version**: `18`

---

## 🔧 Passo 3: Instalar Plugin do Netlify

O plugin já foi instalado no projeto. Verifique se está no `package.json`:

```json
{
  "devDependencies": {
    "@netlify/plugin-nextjs": "^5.0.0"
  }
}
```

---

## 🔧 Passo 4: Fazer Deploy

### Opção A: Deploy Automático (Recomendado)

1. No Netlify, clique em **Add new site** → **Import an existing project**
2. Conecte com GitHub
3. Selecione o repositório `FinancasNeon`
4. As configurações serão detectadas automaticamente do `netlify.toml`
5. Clique em **Deploy site**

### Opção B: Deploy Manual

```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
netlify deploy --prod
```

---

## 🔧 Passo 5: Executar Scripts Iniciais

Após o primeiro deploy bem-sucedido, execute localmente:

```bash
# Conectar ao banco de produção
export DATABASE_URL="sua-url-de-producao"

# Criar tabelas
npx prisma db push

# Criar planos de licença
npx tsx scripts/seed-license-plans.ts

# Criar usuário admin
npx tsx scripts/create-admin.ts
```

**Credenciais padrão:**
- Email: `admin@financaszen.com`
- Senha: `admin123`

---

## 🔧 Passo 6: Configurar Domínio (Opcional)

1. Vá em **Domain settings**
2. Clique em **Add custom domain**
3. Siga as instruções para configurar o DNS

---

## 🔧 Passo 7: Configurar Cron Job

O Netlify não suporta cron jobs nativamente. Use uma das opções:

### Opção A: Cron-job.org (Gratuito)

1. Acesse: https://cron-job.org
2. Crie uma conta
3. Adicione um novo cron job:
   - **URL**: `https://seu-site.netlify.app/api/cron/check-licenses`
   - **Schedule**: `0 9 * * *` (9h da manhã, todo dia)
   - **Headers**: `Authorization: Bearer SEU_CRON_SECRET`

### Opção B: GitHub Actions

Crie `.github/workflows/cron.yml`:

```yaml
name: Check Licenses Cron

on:
  schedule:
    - cron: '0 9 * * *' # 9h da manhã, todo dia

jobs:
  check-licenses:
    runs-on: ubuntu-latest
    steps:
      - name: Call cron endpoint
        run: |
          curl -X GET https://seu-site.netlify.app/api/cron/check-licenses \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}"
```

Adicione `CRON_SECRET` nos secrets do GitHub.

---

## 🐛 Troubleshooting

### Erro: "Build failed with exit code 1"

**Solução 1**: Verificar variáveis de ambiente
```bash
# No painel do Netlify, verifique se todas as variáveis estão configuradas
DATABASE_URL
NEXTAUTH_URL
NEXTAUTH_SECRET
```

**Solução 2**: Limpar cache
1. Vá em **Deploys**
2. Clique em **Trigger deploy** → **Clear cache and deploy site**

**Solução 3**: Verificar logs
1. Vá em **Deploys**
2. Clique no deploy que falhou
3. Veja os logs completos

### Erro: "Module not found"

**Solução**: Instalar dependências
```bash
npm install
git add package-lock.json
git commit -m "Update dependencies"
git push
```

### Erro: "Database connection failed"

**Solução**: Verificar DATABASE_URL
1. Certifique-se que tem `?sslmode=require` no final
2. Verifique se o IP do Netlify está permitido no Neon
3. Teste a conexão localmente:
```bash
DATABASE_URL="sua-url" npx prisma db push
```

### Erro: "Middleware not working"

**Solução**: O middleware já está configurado para funcionar no Netlify.
Se ainda tiver problemas, verifique os logs.

### Erro: "API Routes timeout"

**Solução**: Netlify tem limite de 10s para functions.
Se necessário, otimize as queries do Prisma.

---

## 📊 Monitoramento

### Logs

1. Vá em **Deploys**
2. Clique no deploy
3. Veja **Function logs**

### Analytics

1. Vá em **Analytics**
2. Ative o Netlify Analytics (pago)
3. Ou use Google Analytics (gratuito)

---

## ✅ Checklist de Deploy

- [ ] Variáveis de ambiente configuradas
- [ ] Plugin do Netlify instalado
- [ ] `netlify.toml` configurado
- [ ] Deploy realizado com sucesso
- [ ] Site acessível
- [ ] Tabelas criadas no banco
- [ ] Planos de licença criados
- [ ] Usuário admin criado
- [ ] Login testado
- [ ] Cron job configurado (cron-job.org ou GitHub Actions)

---

## 🎯 URLs Importantes

Após o deploy:

- **Site**: https://seu-site.netlify.app
- **Admin**: https://seu-site.netlify.app/admin
- **Login**: https://seu-site.netlify.app/auth/signin

---

## 📝 Comandos Úteis

```bash
# Ver status do site
netlify status

# Ver logs em tempo real
netlify logs

# Abrir site no navegador
netlify open

# Ver variáveis de ambiente
netlify env:list

# Adicionar variável de ambiente
netlify env:set DATABASE_URL "sua-url"
```

---

## 🆘 Ainda com Problemas?

Se continuar com erros, considere migrar para Vercel:

1. Exporte o site do Netlify
2. Importe na Vercel
3. Configure as mesmas variáveis
4. Deploy automático

**Guia Vercel**: `docs/DEPLOY_PRODUCAO.md`

---

## 📞 Suporte

- Netlify Docs: https://docs.netlify.com
- Netlify Support: https://answers.netlify.com
- Next.js on Netlify: https://docs.netlify.com/frameworks/next-js/

---

## ⚠️ Limitações do Netlify

- ❌ Não suporta todas as features do Next.js 15
- ❌ Edge Middleware pode ter problemas
- ❌ Sem suporte nativo para cron jobs
- ❌ Limite de 10s para functions
- ❌ Build pode ser mais lento

**Recomendação**: Use Vercel para melhor experiência.

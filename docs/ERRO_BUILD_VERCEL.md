# 🐛 Erro de Build na Vercel - Solução

## ❌ Erro Comum:

```
Erro: Falha ao coletar dados da página /api/auth/login
Error: Command "npm run build" exited with 1
```

---

## ✅ Soluções

### Solução 1: Verificar Variáveis de Ambiente

O erro geralmente acontece porque faltam variáveis de ambiente.

**Na Vercel:**

1. Vá em **Settings** → **Environment Variables**
2. Verifique se TODAS estas variáveis estão configuradas:

```env
DATABASE_URL=postgresql://...?sslmode=require
NEXTAUTH_URL=https://seu-projeto.vercel.app
NEXTAUTH_SECRET=sua-chave-secreta
CRON_SECRET=outra-chave-secreta
```

3. **IMPORTANTE**: Marque as 3 opções:
   - ✅ Production
   - ✅ Preview
   - ✅ Development

4. Clique em "Save"

5. **Redeploy**: Vá em "Deployments" → Clique nos 3 pontinhos → "Redeploy"

---

### Solução 2: Adicionar Variável NODE_ENV

Adicione esta variável:

```env
NODE_ENV=production
```

---

### Solução 3: Ignorar Erros de Build Temporariamente

Atualize o `next.config.ts`:

```typescript
const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true, // ✅ Já está
  },
  eslint: {
    ignoreDuringBuilds: true, // ✅ Já está
  },
  // Adicione isto:
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};
```

---

### Solução 4: Verificar DATABASE_URL

O erro pode ser porque o banco não está acessível durante o build.

**Teste a conexão:**

```bash
# No terminal local
DATABASE_URL="sua-url-da-vercel" npx prisma db push
```

Se der erro, o problema é a URL do banco.

**Verifique:**
1. ✅ URL termina com `?sslmode=require`
2. ✅ Usuário e senha estão corretos
3. ✅ Banco está ativo no Neon

---

### Solução 5: Desabilitar Prisma Generate no Build

Crie um arquivo `.vercelignore`:

```
# .vercelignore
node_modules
.next
.env.local
```

E atualize o `package.json`:

```json
{
  "scripts": {
    "build": "prisma generate && next build",
    "vercel-build": "prisma generate && next build"
  }
}
```

---

### Solução 6: Build Local Primeiro

Teste o build localmente:

```bash
# Limpar cache
rm -rf .next

# Instalar dependências
npm install

# Build
npm run build
```

Se funcionar local, o problema é na Vercel.

---

### Solução 7: Verificar Logs Completos

Na Vercel:

1. Vá em **Deployments**
2. Clique no deployment que falhou
3. Veja os logs completos
4. Procure por:
   - `Error:`
   - `Failed:`
   - `Cannot find module`

---

## 🎯 Checklist Rápido

- [ ] `DATABASE_URL` configurada na Vercel
- [ ] `NEXTAUTH_URL` configurada (com URL da Vercel)
- [ ] `NEXTAUTH_SECRET` configurada
- [ ] `CRON_SECRET` configurada
- [ ] Todas marcadas para Production, Preview e Development
- [ ] Redeploy feito após adicionar variáveis
- [ ] Build funciona localmente (`npm run build`)
- [ ] Banco de dados acessível

---

## 🔧 Configuração Correta das Variáveis

### Passo a Passo:

1. **DATABASE_URL**
   ```
   postgresql://user:pass@host.neon.tech/neondb?sslmode=require
   ```
   - ✅ Production
   - ✅ Preview  
   - ✅ Development

2. **NEXTAUTH_URL**
   ```
   https://seu-projeto.vercel.app
   ```
   - ✅ Production
   - ⚠️ Preview: deixe vazio (Vercel preenche automaticamente)
   - ⚠️ Development: `http://localhost:3003`

3. **NEXTAUTH_SECRET**
   ```
   sua-chave-gerada-com-openssl
   ```
   - ✅ Production
   - ✅ Preview
   - ✅ Development

4. **CRON_SECRET**
   ```
   outra-chave-gerada
   ```
   - ✅ Production
   - ✅ Preview
   - ✅ Development

---

## 🚀 Depois de Configurar

1. Vá em **Deployments**
2. Clique nos 3 pontinhos do último deploy
3. Clique em **Redeploy**
4. Aguarde 2-3 minutos
5. ✅ Deve funcionar!

---

## 🆘 Ainda com Erro?

### Opção A: Deploy Manual

```bash
# Instalar Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel --prod

# Configurar variáveis
vercel env add DATABASE_URL
vercel env add NEXTAUTH_URL
vercel env add NEXTAUTH_SECRET
vercel env add CRON_SECRET
```

### Opção B: Contato

Se nada funcionar, pode ser um problema específico do seu projeto.

**Verifique:**
1. Logs completos na Vercel
2. Se o banco está online
3. Se as credenciais estão corretas

---

## 💡 Dica Final

O erro mais comum é **falta de variáveis de ambiente**.

**Solução rápida:**
1. Adicione TODAS as 4 variáveis
2. Marque as 3 opções (Production, Preview, Development)
3. Redeploy
4. ✅ Funciona!

---

## 📞 Precisa de Ajuda?

Me envie:
1. Screenshot dos logs de erro completos
2. Screenshot das variáveis de ambiente configuradas
3. URL do projeto na Vercel

Vou te ajudar a resolver! 🚀

# 🔐 Adicionar Variáveis D1 no Vercel

## ⚠️ Importante: Segurança

Suas credenciais foram fornecidas. Vamos adicioná-las no Vercel de forma segura.

---

## 📋 Suas Credenciais

```
CLOUDFLARE_ACCOUNT_ID: 9359b3ca25a0035c211a8cbf3f76b851
CLOUDFLARE_D1_DATABASE_ID: 1505c883-afa9-4c29-a00f-f9760e80b6ce
CLOUDFLARE_D1_API_TOKEN: W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK
```

---

## 🚀 Passo a Passo (5 minutos)

### 1️⃣ Acessar Vercel Dashboard

1. Abra: https://vercel.com/dashboard
2. Selecione seu projeto (financas-zen ou similar)
3. Clique em **Settings** (engrenagem no topo)

### 2️⃣ Ir para Environment Variables

1. No menu esquerdo, clique em **Environment Variables**
2. Você verá um formulário para adicionar novas variáveis

### 3️⃣ Adicionar CLOUDFLARE_ACCOUNT_ID

1. **Name:** `CLOUDFLARE_ACCOUNT_ID`
2. **Value:** `9359b3ca25a0035c211a8cbf3f76b851`
3. **Environments:** Marque ✅ Production, ✅ Preview, ✅ Development
4. Clique em **Save**

### 4️⃣ Adicionar CLOUDFLARE_D1_DATABASE_ID

1. **Name:** `CLOUDFLARE_D1_DATABASE_ID`
2. **Value:** `1505c883-afa9-4c29-a00f-f9760e80b6ce`
3. **Environments:** Marque ✅ Production, ✅ Preview, ✅ Development
4. Clique em **Save**

### 5️⃣ Adicionar CLOUDFLARE_D1_API_TOKEN

1. **Name:** `CLOUDFLARE_D1_API_TOKEN`
2. **Value:** `W9nrKPg9pVGatJ7oL_Uma_sfEMaEWQ24Fa-Xz2LK`
3. **Environments:** Marque ✅ Production, ✅ Preview, ✅ Development
4. Clique em **Save**

---

## ✅ Verificar Configuração

Após adicionar as 3 variáveis:

1. Você deve ver 3 linhas na lista de Environment Variables
2. Cada uma com os nomes corretos
3. Valores mascarados (por segurança)

---

## 🔄 Redeploy

Após adicionar as variáveis:

```bash
# Opção 1: Push para GitHub (recomendado)
git add .
git commit -m "feat: add Cloudflare D1 environment variables"
git push

# Opção 2: Redeploy manual
vercel deploy --prod
```

---

## 🧪 Testar Conexão

Após o redeploy, crie uma rota API para testar:

**Arquivo: `pages/api/d1-test.ts`**

```typescript
import { queryD1All } from '@/lib/d1-client';

export default async function handler(req, res) {
  try {
    // Teste simples: contar usuários
    const result = await queryD1All('SELECT COUNT(*) as count FROM users;');
    
    res.status(200).json({
      success: true,
      message: 'Conexão D1 funcionando!',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}
```

Depois acesse: `https://seu-app.vercel.app/api/d1-test`

---

## 🆘 Se Algo Der Errado

### Erro: "D1 credentials not configured"
- Verifique se as 3 variáveis foram adicionadas
- Confirme que estão em Production, Preview e Development
- Redeploy após adicionar

### Erro: "Unauthorized"
- Verifique se o API Token está correto
- Copie novamente do Cloudflare se necessário

### Erro: "Database not found"
- Verifique se o Database ID está correto
- Confirme que o banco existe no Cloudflare

---

## 📞 Próximos Passos

1. ✅ Adicionar as 3 variáveis no Vercel
2. ✅ Redeploy
3. ✅ Testar conexão com rota API
4. ⏳ Executar script de setup: `npx tsx SCRIPTS/setup-d1-cloudflare.ts`
5. ⏳ Migrar dados do PostgreSQL
6. ⏳ Adaptar código para usar D1

---

**Criado em:** 03/03/2026
**Status:** Pronto para configurar


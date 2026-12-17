# 🚀 Quick Start: Cloudflare D1

## 5 Passos em 45 Minutos

### 1️⃣ Criar Conta Cloudflare (10 min)
```
https://www.cloudflare.com → Sign Up
```

### 2️⃣ Criar Banco D1 (5 min)
```
https://dash.cloudflare.com
→ Workers & Pages → D1
→ Create Database → financas-zen-prod
```

### 3️⃣ Obter Credenciais (10 min)
```
Copiar: Account ID, Database ID
Criar: API Token (My Profile → API Tokens)
```

### 4️⃣ Configurar Vercel (10 min)
```
https://vercel.com/dashboard
→ Settings → Environment Variables
→ Adicionar 3 variáveis:
  - CLOUDFLARE_ACCOUNT_ID
  - CLOUDFLARE_D1_DATABASE_ID
  - CLOUDFLARE_D1_API_TOKEN
```

### 5️⃣ Executar Setup (10 min)
```bash
npx tsx SCRIPTS/setup-d1-cloudflare.ts
git add .
git commit -m "feat: add D1 config"
git push
```

---

## 📚 Documentação Completa

- `docs/CLOUDFLARE_D1_SETUP_COMPLETO.md` - Guia 7 fases
- `docs/D1_TROUBLESHOOTING.md` - Solução de problemas
- `D1_SETUP_CHECKLIST.md` - Checklist visual
- `D1_RESUMO_EXECUTIVO.md` - Visão geral

---

## ✅ Pronto!

Você completou a Fase 1-3. Próximo: Fase 4 (Deploy e Teste)


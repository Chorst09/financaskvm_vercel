# Guia Rápido: CI/CD com Preview Environment

## 🚀 Setup em 10 Minutos

### 1. Criar Branch no Neon (2 min)

1. Acesse [console.neon.tech](https://console.neon.tech)
2. Selecione seu projeto
3. **Branches** → **Create Branch**
4. Configure:
   - Name: `preview`
   - Parent: `main`
   - Type: Development
5. Copie a connection string da nova branch

### 2. Configurar Vercel (3 min)

Acesse [vercel.com/dashboard](https://vercel.com/dashboard) → Seu Projeto → **Settings** → **Environment Variables**

#### Adicione estas variáveis:

**DATABASE_URL (Produção):**
- Key: `DATABASE_URL`
- Value: `postgresql://user:pass@ep-xxx-pooler...` (sua URL de produção)
- Environment: ✅ Production

**DATABASE_URL (Preview):**
- Key: `DATABASE_URL`
- Value: `postgresql://user:pass@ep-yyy-pooler...` (sua URL de preview)
- Environment: ✅ Preview

**ENABLE_SEED (Preview):**
- Key: `ENABLE_SEED`
- Value: `true`
- Environment: ✅ Preview

### 3. Fazer Deploy (5 min)

```bash
# Commit as mudanças
git add .
git commit -m "feat: adiciona CI/CD com preview environment"

# Push para criar preview
git push origin sua-branch

# Ou merge para produção
git checkout main
git merge sua-branch
git push origin main
```

## ✅ Pronto!

Agora você tem:
- ✅ Preview automático em cada PR
- ✅ Dados de teste frescos em cada preview
- ✅ Produção protegida contra seed
- ✅ Migrações automáticas

## 🔐 Credenciais de Teste

**Preview Environment:**
- Email: `teste@financaszen.com.br`
- Senha: `teste123`

## 📊 O que acontece em cada deploy?

### Preview (branch feature):
1. Detecta push
2. Usa DATABASE_URL do preview
3. Roda `prisma migrate deploy`
4. Roda seed (dados de teste)
5. Build do Next.js
6. URL de preview disponível

### Produção (branch main):
1. Detecta push
2. Usa DATABASE_URL de produção
3. Roda `prisma migrate deploy`
4. **NÃO roda seed** (protegido!)
5. Build do Next.js
6. Deploy em produção

## 🛡️ Proteções

- ✅ Seed bloqueado em produção (3 camadas)
- ✅ Bancos de dados isolados
- ✅ Variáveis de ambiente separadas
- ✅ Verificação de VERCEL_ENV

## 📚 Documentação Completa

Para mais detalhes, veja: [CI-CD-PREVIEW-SETUP.md](./CI-CD-PREVIEW-SETUP.md)

## 🆘 Problemas?

### Seed não está rodando
- Verifique se `ENABLE_SEED=true` está em Preview
- Veja os logs do build na Vercel

### Migrações falhando
- Verifique a connection string
- Confirme que o banco está acessível

### Preview usando banco de produção
- Verifique as variáveis de ambiente
- Confirme que marcou apenas "Preview" no checkbox

## 💡 Dicas

1. **Teste sempre no preview primeiro**
2. **Use a mesma branch de preview para todos os PRs**
3. **Delete branches antigas do Neon periodicamente**
4. **Mantenha o seed simples e rápido**

## 🎯 Workflow Recomendado

```
1. Criar feature branch
   ↓
2. Desenvolver localmente
   ↓
3. Push → Preview automático
   ↓
4. Testar no preview
   ↓
5. Aprovar PR
   ↓
6. Merge → Deploy em produção
```

---

**Pronto para começar?** Faça um push e veja a mágica acontecer! ✨

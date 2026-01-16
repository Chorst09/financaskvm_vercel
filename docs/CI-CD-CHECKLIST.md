# ✅ Checklist de Configuração CI/CD

Use este checklist para garantir que tudo está configurado corretamente.

## 📦 1. Arquivos do Projeto

- [ ] `prisma/seed-preview.ts` criado
- [ ] `scripts/seed-preview.js` criado e executável
- [ ] `package.json` atualizado com novos scripts
- [ ] `vercel.json` atualizado com buildCommand correto
- [ ] Documentação criada (CI-CD-PREVIEW-SETUP.md)

## 🗄️ 2. Neon Database

- [ ] Projeto Neon criado
- [ ] Branch `main` (produção) existe
- [ ] Branch `preview` criada a partir de `main`
- [ ] Connection string de produção copiada
- [ ] Connection string de preview copiada

## ⚙️ 3. Variáveis de Ambiente - Vercel

### Produção (Production)
- [ ] `DATABASE_URL` configurada (apenas Production marcado)
- [ ] `DIRECT_URL` configurada (se necessário)
- [ ] `NEXTAUTH_URL` configurada
- [ ] `NEXTAUTH_SECRET` configurada
- [ ] Outras variáveis necessárias

### Preview
- [ ] `DATABASE_URL` configurada (apenas Preview marcado)
- [ ] `DIRECT_URL` configurada (se necessário)
- [ ] `ENABLE_SEED` = `true` (apenas Preview marcado)
- [ ] `NEXTAUTH_URL` configurada (ou usar URL automática)
- [ ] `NEXTAUTH_SECRET` configurada
- [ ] Outras variáveis necessárias

### Development (opcional)
- [ ] `DATABASE_URL` configurada para desenvolvimento local
- [ ] Outras variáveis para desenvolvimento

## 🔧 4. Build Settings - Vercel

- [ ] Framework Preset: Next.js
- [ ] Build Command: `npm run vercel-build`
- [ ] Install Command: `npm install`
- [ ] Output Directory: `.next`

## 🧪 5. Testes Locais

- [ ] Executar `npm install`
- [ ] Executar `npx prisma generate`
- [ ] Executar `./scripts/test-preview-setup.sh`
- [ ] Todos os testes passaram

## 🚀 6. Primeiro Deploy de Teste

### Preview
- [ ] Criar branch de feature: `git checkout -b test/ci-cd-setup`
- [ ] Fazer commit: `git commit -m "test: CI/CD setup"`
- [ ] Push: `git push origin test/ci-cd-setup`
- [ ] Vercel criou preview deployment
- [ ] Build passou sem erros
- [ ] Logs mostram "Rodando seed para ambiente de Preview"
- [ ] Logs mostram "SEED CONCLUÍDO COM SUCESSO"
- [ ] Preview URL acessível
- [ ] Login funciona com `teste@financaszen.com.br` / `teste123`
- [ ] Dados de teste aparecem no dashboard

### Produção
- [ ] Merge para main: `git checkout main && git merge test/ci-cd-setup`
- [ ] Push: `git push origin main`
- [ ] Vercel criou production deployment
- [ ] Build passou sem erros
- [ ] Logs mostram "SEED BLOQUEADO" ou "SEED CONCLUÍDO (APENAS PLANOS)"
- [ ] Logs NÃO mostram "Limpando dados existentes"
- [ ] Production URL acessível
- [ ] Dados de produção intactos

## 🛡️ 7. Verificações de Segurança

- [ ] Seed NÃO roda em produção (verificar logs)
- [ ] `ENABLE_SEED` configurado APENAS para Preview
- [ ] Bancos de dados isolados (endpoints diferentes)
- [ ] Dados de produção não aparecem no preview
- [ ] Dados de teste não aparecem em produção

## 📊 8. Monitoramento

- [ ] Logs de build acessíveis na Vercel
- [ ] Logs do Neon acessíveis
- [ ] Alertas configurados (opcional)
- [ ] Documentação atualizada

## 🔄 9. Workflow Testado

- [ ] Criar feature branch
- [ ] Fazer alteração no código
- [ ] Push → Preview criado automaticamente
- [ ] Testar no preview
- [ ] Merge → Deploy em produção
- [ ] Produção atualizada sem problemas

## 📚 10. Documentação

- [ ] Equipe informada sobre novo workflow
- [ ] Credenciais de teste documentadas
- [ ] Processo de deploy documentado
- [ ] Troubleshooting documentado

---

## 🎯 Status Geral

Marque quando tudo estiver completo:

- [ ] **SETUP COMPLETO E TESTADO**

---

## 📝 Notas

Use este espaço para anotar informações específicas do seu projeto:

**Connection Strings:**
- Produção: `postgresql://...`
- Preview: `postgresql://...`

**URLs:**
- Produção: `https://...`
- Preview: `https://...-git-...vercel.app`

**Credenciais de Teste:**
- Email: `teste@financaszen.com.br`
- Senha: `teste123`

**Data de Setup:** ___/___/______

**Responsável:** _________________

---

## 🆘 Em Caso de Problemas

1. Verifique os logs do build na Vercel
2. Verifique as variáveis de ambiente
3. Teste localmente com `./scripts/test-preview-setup.sh`
4. Consulte [CI-CD-PREVIEW-SETUP.md](./CI-CD-PREVIEW-SETUP.md)
5. Consulte a seção de Troubleshooting

---

## ✅ Checklist Rápido (TL;DR)

Para verificação rápida antes de cada deploy:

- [ ] Branch de preview existe no Neon
- [ ] Variáveis de ambiente configuradas na Vercel
- [ ] `ENABLE_SEED=true` apenas em Preview
- [ ] Testes locais passando
- [ ] Último preview funcionou corretamente
- [ ] Último deploy em produção não rodou seed

---

**Última atualização:** Janeiro 2026

# ✅ Checklist: Configuração Cloudflare D1 + Vercel

## 📋 Fase 1: Preparação Inicial

### Cloudflare
- [ ] Criar conta em [cloudflare.com](https://www.cloudflare.com)
- [ ] Confirmar email
- [ ] Acessar dashboard: https://dash.cloudflare.com

### Criar Banco D1
- [ ] Ir para: Workers & Pages → D1
- [ ] Clicar em "Create Database"
- [ ] Nomear: `financas-zen-prod`
- [ ] Selecionar região (São Paulo recomendado)
- [ ] Clicar em "Create"

### Obter Credenciais
- [ ] Copiar **Account ID** do banco
- [ ] Copiar **Database ID** do banco
- [ ] Ir para: My Profile → API Tokens
- [ ] Clicar em "Create Token"
- [ ] Usar template: "Edit Cloudflare Workers"
- [ ] Confirmar permissões: Account.D1 Database (Edit)
- [ ] Copiar **API Token** (não será mostrado novamente!)

---

## 🔧 Fase 2: Configurar Vercel

### Adicionar Variáveis de Ambiente
- [ ] Acessar: https://vercel.com/dashboard
- [ ] Selecionar seu projeto
- [ ] Ir para: Settings → Environment Variables
- [ ] Adicionar variável:
  - **Name:** `CLOUDFLARE_ACCOUNT_ID`
  - **Value:** `seu_account_id`
  - **Environments:** ✅ Production, ✅ Preview, ✅ Development
  - Clicar em "Save"

- [ ] Adicionar variável:
  - **Name:** `CLOUDFLARE_D1_DATABASE_ID`
  - **Value:** `seu_database_id`
  - **Environments:** ✅ Production, ✅ Preview, ✅ Development
  - Clicar em "Save"

- [ ] Adicionar variável:
  - **Name:** `CLOUDFLARE_D1_API_TOKEN`
  - **Value:** `seu_api_token`
  - **Environments:** ✅ Production, ✅ Preview, ✅ Development
  - Clicar em "Save"

### Verificar Variáveis Existentes
- [ ] `DATABASE_URL` (PostgreSQL atual)
- [ ] `NEXTAUTH_URL`
- [ ] `NEXTAUTH_SECRET`
- [ ] `CRON_SECRET`

---

## 💻 Fase 3: Preparar Código Local

### Instalar Dependências
```bash
npm install --save-dev wrangler @cloudflare/workers-types
```
- [ ] Comando executado com sucesso

### Executar Script de Setup
```bash
npx tsx SCRIPTS/setup-d1-cloudflare.ts
```
- [ ] Script executado
- [ ] Arquivos criados:
  - [ ] `wrangler.toml`
  - [ ] `src/lib/d1-client.ts`
  - [ ] `src/lib/d1-examples.ts`

### Configurar wrangler.toml
- [ ] Abrir `wrangler.toml`
- [ ] Substituir `YOUR_ACCOUNT_ID` pelo seu Account ID
- [ ] Substituir `YOUR_DATABASE_ID` pelo seu Database ID
- [ ] Salvar arquivo

### Verificar Estrutura
```bash
ls -la wrangler.toml
ls -la src/lib/d1-client.ts
ls -la src/lib/d1-examples.ts
```
- [ ] Todos os arquivos existem

---

## 🚀 Fase 4: Deploy e Teste

### Deploy no Vercel
```bash
git add .
git commit -m "feat: add Cloudflare D1 configuration"
git push
```
- [ ] Código enviado para GitHub
- [ ] Vercel iniciou deploy automaticamente
- [ ] Deploy concluído com sucesso

### Testar Conexão
- [ ] Criar rota API de teste: `pages/api/d1-test.ts`
- [ ] Usar função `queryD1All()` para testar
- [ ] Fazer requisição GET para `/api/d1-test`
- [ ] Verificar resposta (deve retornar dados ou erro claro)

### Verificar Logs
- [ ] Acessar: https://vercel.com/dashboard
- [ ] Ir para: Deployments → Seu deploy → Logs
- [ ] Procurar por erros relacionados a D1
- [ ] Se houver erro, consultar `docs/D1_TROUBLESHOOTING.md`

---

## 📊 Fase 5: Migração de Dados (Próxima)

### Exportar do PostgreSQL
```bash
pg_dump -h seu_host -U seu_usuario -d seu_banco --schema-only > schema.sql
pg_dump -h seu_host -U seu_usuario -d seu_banco --data-only > data.sql
```
- [ ] Arquivo `schema.sql` criado
- [ ] Arquivo `data.sql` criado

### Converter para SQLite
- [ ] Usar ferramenta: pgloader ou DBeaver
- [ ] Converter schema PostgreSQL → SQLite
- [ ] Converter dados PostgreSQL → SQLite
- [ ] Gerar arquivo `.sql` compatível com D1

### Importar no D1
```bash
wrangler d1 execute financas-zen --file=schema.sql --remote
wrangler d1 execute financas-zen --file=data.sql --remote
```
- [ ] Schema importado com sucesso
- [ ] Dados importados com sucesso
- [ ] Verificar contagem de registros

---

## 🔄 Fase 6: Adaptar Código (Próxima)

### Opção A: Drizzle ORM (Recomendado)
- [ ] Instalar: `npm install drizzle-orm drizzle-kit`
- [ ] Criar schema em `src/db/schema.ts`
- [ ] Adaptar rotas API para usar Drizzle
- [ ] Testar todas as funcionalidades

### Opção B: SQL Direto
- [ ] Usar funções em `src/lib/d1-client.ts`
- [ ] Adaptar rotas API para usar `queryD1All()`, `queryD1One()`, etc.
- [ ] Testar todas as funcionalidades

### Testar Funcionalidades Críticas
- [ ] Login/Autenticação
- [ ] Criar usuário
- [ ] Criar transação
- [ ] Criar veículo
- [ ] Backup/Importação
- [ ] Pagamentos (Mercado Pago)

---

## 🎯 Fase 7: Produção

### Desativar PostgreSQL
- [ ] Remover `DATABASE_URL` do Vercel (ou deixar como fallback)
- [ ] Confirmar que todas as rotas usam D1
- [ ] Fazer teste de carga

### Monitorar
- [ ] Acessar: https://dash.cloudflare.com → D1 → Analytics
- [ ] Verificar: Queries por dia, tempo de resposta, erros
- [ ] Configurar alertas se necessário

### Backup
- [ ] Criar backup automático no D1
- [ ] Testar restauração de backup
- [ ] Documentar procedimento de backup

---

## 📚 Documentação

- [ ] Ler: `docs/CLOUDFLARE_D1_SETUP_COMPLETO.md`
- [ ] Ler: `docs/D1_TROUBLESHOOTING.md`
- [ ] Ler: `docs/VERCEL_D1_PREPARACAO.md`
- [ ] Consultar: [D1 Docs Oficiais](https://developers.cloudflare.com/d1/)

---

## 🆘 Troubleshooting Rápido

Se encontrar erro:

1. **"D1 credentials not configured"**
   - Verifique variáveis no Vercel
   - Redeploy após adicionar

2. **"Unauthorized"**
   - Verifique API Token
   - Crie novo token se expirou

3. **"Database not found"**
   - Verifique Database ID
   - Confirme que banco existe no Cloudflare

4. **"Query failed"**
   - Verifique sintaxe SQL (SQLite, não PostgreSQL)
   - Consulte `docs/D1_TROUBLESHOOTING.md`

5. **Dados não aparecem**
   - Verifique se importação completou
   - Teste com query simples: `SELECT COUNT(*) FROM users;`

---

## 📞 Próximos Passos

1. ✅ Completar Fase 1-3 (hoje)
2. ⏳ Fase 4: Deploy e teste (amanhã)
3. ⏳ Fase 5: Migração de dados (próxima semana)
4. ⏳ Fase 6: Adaptar código (próxima semana)
5. ⏳ Fase 7: Produção (quando pronto)

---

## 💡 Dicas

- Comece com um banco de teste antes de usar em produção
- Mantenha PostgreSQL como fallback durante a transição
- Teste cada funcionalidade após migrar
- Monitore performance e erros
- Faça backups regularmente

---

**Última atualização:** 03/03/2026
**Status:** Pronto para começar Fase 1


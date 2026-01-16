# 📚 Exemplos Práticos de Uso do CI/CD

## 🎯 Cenários Reais

### Cenário 1: Adicionar Nova Feature

**Situação:** Você precisa adicionar um novo módulo de relatórios.

```bash
# 1. Criar branch
git checkout -b feature/relatorios

# 2. Desenvolver localmente
# ... adicionar código ...

# 3. Testar localmente
npm run dev

# 4. Commit
git add .
git commit -m "feat: adiciona módulo de relatórios"

# 5. Push (cria preview automático)
git push origin feature/relatorios
```

**O que acontece:**
1. ✅ Vercel detecta o push
2. ✅ Cria preview deployment
3. ✅ Usa banco de preview
4. ✅ Roda migrações
5. ✅ Popula dados de teste
6. ✅ Gera URL: `https://seu-app-git-feature-relatorios.vercel.app`

**Testar:**
1. Acesse a URL do preview
2. Login: `teste@financaszen.com.br` / `teste123`
3. Teste o novo módulo com dados de teste
4. Verifique se tudo funciona

**Aprovar:**
```bash
# Se tudo OK, merge para main
git checkout main
git merge feature/relatorios
git push origin main
```

---

### Cenário 2: Alterar Schema do Banco

**Situação:** Você precisa adicionar um novo campo na tabela de usuários.

```bash
# 1. Criar branch
git checkout -b feat/add-user-phone

# 2. Alterar schema
# Editar prisma/schema.prisma
```

```prisma
model User {
  id    String @id @default(cuid())
  email String @unique
  name  String?
  phone String? // NOVO CAMPO
  // ...
}
```

```bash
# 3. Criar migração
npx prisma migrate dev --name add_user_phone

# 4. Atualizar código para usar o novo campo
# ... código ...

# 5. Commit
git add .
git commit -m "feat: adiciona campo phone ao usuário"

# 6. Push
git push origin feat/add-user-phone
```

**O que acontece:**
1. ✅ Preview criado
2. ✅ Migração aplicada no banco de preview
3. ✅ Seed roda com novo schema
4. ✅ Dados de teste incluem o novo campo

**Testar:**
1. Acesse preview
2. Verifique se o campo aparece
3. Teste cadastro/edição
4. Confirme que funciona

**Produção:**
```bash
# Merge para main
git checkout main
git merge feat/add-user-phone
git push origin main
```

**O que acontece:**
1. ✅ Deploy em produção
2. ✅ Migração aplicada no banco de produção
3. ✅ Seed NÃO roda (dados preservados)
4. ✅ Usuários existentes mantêm dados

---

### Cenário 3: Corrigir Bug Urgente

**Situação:** Bug crítico em produção precisa ser corrigido rapidamente.

```bash
# 1. Criar hotfix branch
git checkout -b hotfix/corrigir-calculo-saldo

# 2. Corrigir o bug
# ... código ...

# 3. Commit
git add .
git commit -m "fix: corrige cálculo de saldo"

# 4. Push (cria preview)
git push origin hotfix/corrigir-calculo-saldo
```

**Testar no Preview:**
1. Acesse URL do preview
2. Teste o cálculo de saldo
3. Verifique se o bug foi corrigido
4. Teste casos extremos

**Deploy Rápido:**
```bash
# Se OK, merge direto para main
git checkout main
git merge hotfix/corrigir-calculo-saldo
git push origin main
```

**Resultado:**
- ✅ Bug corrigido em minutos
- ✅ Testado antes de ir para produção
- ✅ Sem risco de quebrar outras coisas

---

### Cenário 4: Testar Integração com API Externa

**Situação:** Integrar com API de pagamento (Mercado Pago).

```bash
# 1. Criar branch
git checkout -b feature/integracao-mercadopago

# 2. Implementar integração
# ... código ...

# 3. Push
git push origin feature/integracao-mercadopago
```

**Configurar Variáveis no Preview:**
1. Vercel Dashboard → Settings → Environment Variables
2. Adicionar para Preview:
   - `MERCADOPAGO_ACCESS_TOKEN` (token de teste)
   - `MERCADOPAGO_PUBLIC_KEY` (chave pública de teste)

**Testar:**
1. Acesse preview
2. Teste fluxo de pagamento
3. Use cartões de teste do Mercado Pago
4. Verifique webhooks

**Produção:**
```bash
# Após testes, configurar variáveis de produção
# Vercel Dashboard → Environment Variables
# Adicionar para Production:
#   - MERCADOPAGO_ACCESS_TOKEN (token real)
#   - MERCADOPAGO_PUBLIC_KEY (chave real)

# Merge
git checkout main
git merge feature/integracao-mercadopago
git push origin main
```

---

### Cenário 5: Refatoração Grande

**Situação:** Refatorar sistema de autenticação.

```bash
# 1. Criar branch
git checkout -b refactor/auth-system

# 2. Fazer refatoração em etapas
# Commit 1: Preparar estrutura
git add .
git commit -m "refactor: prepara estrutura para novo auth"
git push origin refactor/auth-system

# Testar preview 1
# ✅ Tudo OK

# Commit 2: Migrar usuários
git add .
git commit -m "refactor: migra sistema de usuários"
git push origin refactor/auth-system

# Testar preview 2
# ✅ Tudo OK

# Commit 3: Atualizar UI
git add .
git commit -m "refactor: atualiza UI de login"
git push origin refactor/auth-system

# Testar preview 3
# ✅ Tudo OK
```

**Benefício:**
- Cada push cria novo preview
- Testa cada etapa isoladamente
- Rollback fácil se algo der errado

---

### Cenário 6: Testar Performance

**Situação:** Otimizar queries do dashboard.

```bash
# 1. Criar branch
git checkout -b perf/optimize-dashboard

# 2. Otimizar queries
# ... código ...

# 3. Push
git push origin perf/optimize-dashboard
```

**Testar Performance:**
1. Acesse preview
2. Abra DevTools → Network
3. Meça tempo de carregamento
4. Compare com produção
5. Verifique queries no Neon Dashboard

**Dados de Teste Consistentes:**
- Sempre os mesmos dados
- Fácil comparar performance
- Resultados reproduzíveis

---

### Cenário 7: Onboarding de Novo Desenvolvedor

**Situação:** Novo dev precisa fazer primeira contribuição.

```bash
# 1. Clone do repositório
git clone https://github.com/seu-usuario/seu-projeto.git
cd seu-projeto

# 2. Instalar dependências
npm install

# 3. Configurar .env.local
cp .env.local.example .env.local
# Editar .env.local com suas credenciais

# 4. Rodar localmente
npm run dev

# 5. Criar branch para primeira task
git checkout -b feat/minha-primeira-feature

# 6. Fazer mudança simples
# ... código ...

# 7. Push
git push origin feat/minha-primeira-feature
```

**Resultado:**
- ✅ Preview criado automaticamente
- ✅ Não precisa configurar banco
- ✅ Dados de teste já populados
- ✅ Pode testar imediatamente

---

### Cenário 8: Code Review

**Situação:** Revisar PR de outro desenvolvedor.

**Processo:**
1. Desenvolvedor abre PR
2. Vercel comenta com URL do preview
3. Revisor acessa URL
4. Testa funcionalidade
5. Deixa feedback no PR

**Exemplo de Comentário da Vercel:**
```
✅ Preview deployment ready!

🔗 Preview: https://seu-app-git-feature-xyz.vercel.app
📊 Logs: https://vercel.com/seu-usuario/seu-projeto/...

🌱 Seed executado com sucesso
👤 Login: teste@financaszen.com.br
🔑 Senha: teste123
```

**Revisor:**
1. Clica no link
2. Faz login com credenciais de teste
3. Testa a feature
4. Aprova ou solicita mudanças

---

### Cenário 9: Rollback de Deploy

**Situação:** Deploy em produção causou problema.

**Opção 1: Rollback na Vercel**
1. Vercel Dashboard → Deployments
2. Encontrar último deploy bom
3. Clicar em "..." → "Promote to Production"

**Opção 2: Revert no Git**
```bash
# Reverter último commit
git revert HEAD
git push origin main

# Ou reverter commit específico
git revert abc123
git push origin main
```

**Resultado:**
- ✅ Produção volta ao estado anterior
- ✅ Banco não é afetado (migrações são forward-only)
- ✅ Usuários não perdem dados

---

### Cenário 10: Teste A/B

**Situação:** Testar duas versões de uma feature.

```bash
# Versão A
git checkout -b feature/nova-ui-v1
# ... implementar versão 1 ...
git push origin feature/nova-ui-v1
# Preview A: https://...-v1.vercel.app

# Versão B
git checkout -b feature/nova-ui-v2
# ... implementar versão 2 ...
git push origin feature/nova-ui-v2
# Preview B: https://...-v2.vercel.app
```

**Testar:**
1. Compartilhar ambas URLs com equipe
2. Coletar feedback
3. Escolher melhor versão
4. Fazer merge da escolhida

---

## 🎓 Boas Práticas

### 1. Sempre Testar no Preview Primeiro
```bash
# ❌ Não fazer
git push origin main  # Direto para produção

# ✅ Fazer
git push origin feature/xyz  # Preview primeiro
# Testar
git checkout main
git merge feature/xyz
git push origin main  # Produção depois
```

### 2. Usar Nomes Descritivos de Branch
```bash
# ❌ Ruim
git checkout -b fix

# ✅ Bom
git checkout -b fix/corrigir-calculo-saldo
```

### 3. Commits Pequenos e Frequentes
```bash
# ✅ Cada commit cria novo preview
git commit -m "feat: adiciona estrutura"
git push

git commit -m "feat: adiciona lógica"
git push

git commit -m "feat: adiciona testes"
git push
```

### 4. Documentar Mudanças
```bash
# ✅ Commit message claro
git commit -m "feat: adiciona relatório de vendas

- Implementa query otimizada
- Adiciona cache de 5 minutos
- Inclui exportação para PDF

Closes #123"
```

### 5. Limpar Branches Antigas
```bash
# Após merge, deletar branch
git branch -d feature/xyz
git push origin --delete feature/xyz

# No Neon, manter apenas 1-2 branches de preview
```

---

## 📊 Métricas de Uso

### Acompanhar
- Número de previews criados por semana
- Tempo médio de review
- Bugs encontrados em preview vs produção
- Tempo de deploy

### Metas
- 100% das features testadas em preview
- 0 bugs críticos em produção
- < 5 minutos de deploy
- > 90% de confiança da equipe

---

## 🎉 Conclusão

Com estes exemplos, você pode:
- ✅ Desenvolver com confiança
- ✅ Testar antes de produção
- ✅ Fazer code review efetivo
- ✅ Onboarding rápido de novos devs
- ✅ Rollback quando necessário

**Resultado:** Desenvolvimento mais rápido e seguro! 🚀

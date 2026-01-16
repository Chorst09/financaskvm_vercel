# 🎯 Guia de Configuração - Passo a Passo Interativo

## 📊 Status Atual

**Connection String Atual (Produção):**
```
postgresql://neondb_owner:npg_Y9ANi2PrHcVu@ep-soft-silence-ah9887wk-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

**Endpoint:** `ep-soft-silence-ah9887wk`  
**Região:** `us-east-1`

---

## 🚀 PASSO 1: Configurar Neon (5 minutos)

### 1.1. Acessar Neon Console

**Link direto:** https://console.neon.tech

### 1.2. Criar Branch de Preview

1. **Selecione seu projeto** (o que contém o endpoint `ep-soft-silence-ah9887wk`)

2. **No menu lateral esquerdo, clique em "Branches"**

3. **Clique no botão "Create Branch"** (canto superior direito)

4. **Preencha o formulário:**
   ```
   ┌─────────────────────────────────────────────────────────┐
   │ Create Branch                                           │
   ├─────────────────────────────────────────────────────────┤
   │                                                         │
   │ Branch name:                                            │
   │ ┌─────────────────────────────────────────────────┐   │
   │ │ preview                                         │   │
   │ └─────────────────────────────────────────────────┘   │
   │                                                         │
   │ Parent branch:                                          │
   │ ┌─────────────────────────────────────────────────┐   │
   │ │ main                                            │   │
   │ └─────────────────────────────────────────────────┘   │
   │                                                         │
   │ Type:                                                   │
   │ ○ Production                                           │
   │ ● Development  ← SELECIONE ESTE                        │
   │                                                         │
   │ [ Cancel ]  [ Create Branch ]                          │
   └─────────────────────────────────────────────────────────┘
   ```

5. **Clique em "Create Branch"**

6. **Aguarde a criação** (leva ~10 segundos)

### 1.3. Copiar Connection String da Branch Preview

1. **Após criar, você verá a nova branch "preview" na lista**

2. **Clique na branch "preview"**

3. **Na página da branch, procure por "Connection string"**

4. **Copie a connection string** (deve ser algo como):
   ```
   postgresql://neondb_owner:npg_...@ep-XXXXXXXX-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require
   ```
   
   > 💡 **Nota:** O endpoint será diferente (ep-XXXXXXXX em vez de ep-soft-silence-ah9887wk)

5. **Cole aqui para referência:**
   ```
   PREVIEW_DATABASE_URL=
   [Cole aqui a connection string da branch preview]
   ```

### ✅ Checklist Passo 1

- [ ] Acessei console.neon.tech
- [ ] Criei branch "preview" a partir de "main"
- [ ] Selecionei tipo "Development"
- [ ] Copiei connection string da branch preview
- [ ] Connection string tem endpoint diferente da produção

---

## 🔧 PASSO 2: Configurar Vercel (10 minutos)

### 2.1. Acessar Vercel Dashboard

**Link direto:** https://vercel.com/dashboard

### 2.2. Selecionar Projeto

1. **Encontre seu projeto** (FinancasNeon ou nome similar)
2. **Clique no projeto**

### 2.3. Ir para Environment Variables

1. **Clique em "Settings"** (aba superior)
2. **No menu lateral, clique em "Environment Variables"**

### 2.4. Adicionar DATABASE_URL para Production

1. **Clique em "Add New"**

2. **Preencha:**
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
   │ │ postgresql://neondb_owner:npg_Y9ANi2PrHcVu@     │   │
   │ │ ep-soft-silence-ah9887wk-pooler.us-east-1...    │   │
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

3. **⚠️ IMPORTANTE:** Marque APENAS "Production"

4. **Clique em "Save"**

### 2.5. Adicionar DATABASE_URL para Preview

1. **Clique em "Add New" novamente**

2. **Preencha:**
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
   │ │ [Cole aqui a connection string da branch        │   │
   │ │  preview que você copiou no Passo 1.3]         │   │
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

3. **⚠️ IMPORTANTE:** Marque APENAS "Preview"

4. **Clique em "Save"**

### 2.6. Adicionar ENABLE_SEED para Preview

1. **Clique em "Add New" novamente**

2. **Preencha:**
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

3. **🛡️ CRÍTICO:** Marque APENAS "Preview" (NUNCA Production!)

4. **Clique em "Save"**

### 2.7. Verificar Configuração Final

**Sua lista de variáveis deve estar assim:**

```
┌─────────────────────────────────────────────────────────────────┐
│ Environment Variables                                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ DATABASE_URL                                                    │
│   Production: postgresql://...ep-soft-silence-ah9887wk...      │
│   Preview:    postgresql://...ep-XXXXXXXX...                   │
│                                                                 │
│ ENABLE_SEED                                                     │
│   Preview:    true                                             │
│                                                                 │
│ NEXTAUTH_URL                                                    │
│   Production: https://seu-dominio.com                          │
│                                                                 │
│ NEXTAUTH_SECRET                                                 │
│   Production: USyQP2DICrL6N1B+Ruq1+9bAKZ/3n+jWg7mNxl4dhKU      │
│   Preview:    USyQP2DICrL6N1B+Ruq1+9bAKZ/3n+jWg7mNxl4dhKU      │
│                                                                 │
│ ... outras variáveis ...                                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### ✅ Checklist Passo 2

- [ ] Acessei vercel.com/dashboard
- [ ] Selecionei meu projeto
- [ ] Fui em Settings → Environment Variables
- [ ] Adicionei DATABASE_URL para Production (apenas Production marcado)
- [ ] Adicionei DATABASE_URL para Preview (apenas Preview marcado)
- [ ] Adicionei ENABLE_SEED=true para Preview (apenas Preview marcado)
- [ ] Verifiquei que ENABLE_SEED NÃO está em Production
- [ ] Salvei todas as variáveis

---

## 🧪 PASSO 3: Testar (15 minutos)

### 3.1. Verificar Deploy em Produção

**O deploy em produção já deve ter acontecido automaticamente quando você fez push.**

1. **Acesse Vercel Dashboard → Seu Projeto → Deployments**

2. **Procure pelo último deployment da branch "main"**

3. **Clique no deployment**

4. **Clique em "View Function Logs" ou "Build Logs"**

5. **Procure por estas linhas:**
   ```
   🌱 Verificando se deve rodar seed...
      ENABLE_SEED: não definido
      VERCEL_ENV: production
   🛡️  AMBIENTE DE PRODUÇÃO DETECTADO
   ⛔  SEED BLOQUEADO POR SEGURANÇA
   ✅ Continuando build sem seed...
   ```

6. **✅ Se viu essas linhas, a proteção está funcionando!**

### 3.2. Criar Branch de Teste

**Agora vamos criar um preview deployment para testar:**

```bash
# 1. Criar branch de teste
git checkout -b test/ci-cd-preview

# 2. Fazer commit vazio (só para testar)
git commit --allow-empty -m "test: validar preview deployment com dados de teste"

# 3. Push
git push origin test/ci-cd-preview
```

### 3.3. Aguardar Preview Deployment

1. **Aguarde 1-2 minutos**

2. **A Vercel vai comentar no PR (se houver) ou você pode ver em:**
   - Vercel Dashboard → Deployments
   - Procure por deployment da branch "test/ci-cd-preview"

3. **Você verá algo como:**
   ```
   ✅ Preview deployment ready!
   
   🔗 https://financas-neon-git-test-ci-cd-preview-seu-usuario.vercel.app
   ```

### 3.4. Verificar Logs do Preview

1. **Clique no deployment de preview**

2. **Vá em "Build Logs"**

3. **Procure por estas linhas:**
   ```
   🌱 Verificando se deve rodar seed...
      ENABLE_SEED: true
      VERCEL_ENV: preview
   ✅ Rodando seed para ambiente de Preview...
   
   🌱 Iniciando seed do banco de dados...
   👤 Criando usuário de teste...
   ✅ Usuário criado: teste@financaszen.com.br
   👨‍👩‍👧‍👦 Criando família de teste...
   ✅ Família criada: Família Teste
   🏦 Criando contas bancárias...
   ✅ 1 conta bancária criada
   💳 Criando cartões de crédito...
   ✅ 1 cartão de crédito criado
   📁 Criando categorias...
   ✅ 5 categorias criadas
   💰 Criando transações de exemplo...
   ✅ 5 transações criadas
   🎯 Criando meta financeira...
   ✅ 1 meta financeira criada
   🚗 Criando veículo...
   ✅ 1 veículo criado
   ⛽ Criando despesas do veículo...
   ✅ 2 despesas do veículo criadas
   
   ✅ Seed concluído com sucesso!
   ```

4. **✅ Se viu essas linhas, o seed está funcionando!**

### 3.5. Testar Preview no Navegador

1. **Acesse a URL do preview** (copiada no passo 3.3)

2. **Faça login com:**
   - Email: `teste@financaszen.com.br`
   - Senha: `teste123`

3. **Verifique se você vê:**
   - ✅ Dashboard carrega
   - ✅ Conta bancária "Conta Corrente Teste" com R$ 5.000
   - ✅ Cartão "Cartão Teste" com limite R$ 10.000
   - ✅ 5 transações (2 receitas + 3 despesas)
   - ✅ Categorias: Alimentação, Transporte, Moradia, Salário, Freelance
   - ✅ Meta financeira "Viagem para Europa"
   - ✅ Veículo "Carro Teste - Toyota Corolla"

4. **✅ Se tudo apareceu, o sistema está funcionando perfeitamente!**

### 3.6. Limpar Branch de Teste

```bash
# Voltar para main
git checkout main

# Deletar branch local
git branch -D test/ci-cd-preview

# Deletar branch remota
git push origin --delete test/ci-cd-preview
```

### ✅ Checklist Passo 3

- [ ] Verifiquei logs de produção (seed bloqueado)
- [ ] Criei branch de teste
- [ ] Fiz push da branch de teste
- [ ] Preview deployment foi criado
- [ ] Verifiquei logs do preview (seed rodou)
- [ ] Acessei URL do preview
- [ ] Fiz login com credenciais de teste
- [ ] Vi todos os dados de teste
- [ ] Limpei branch de teste

---

## 🎉 IMPLEMENTAÇÃO COMPLETA!

Se todos os checkboxes acima estão marcados, **PARABÉNS!** 🎊

O sistema de CI/CD está **100% funcional**!

---

## 📊 Validação Final

### ✅ Checklist Geral

- [ ] **Neon:** Branch preview criada
- [ ] **Vercel:** DATABASE_URL configurada para Production
- [ ] **Vercel:** DATABASE_URL configurada para Preview (diferente!)
- [ ] **Vercel:** ENABLE_SEED=true configurada para Preview
- [ ] **Produção:** Seed NÃO rodou (verificado nos logs)
- [ ] **Preview:** Seed rodou (verificado nos logs)
- [ ] **Preview:** Dados de teste aparecem
- [ ] **Preview:** Login funciona
- [ ] **Segurança:** 3 camadas de proteção ativas

### 🎯 Próximos Passos

**Agora você pode:**

1. **Usar no dia a dia:**
   - Criar feature branches
   - Fazer push
   - Testar no preview
   - Fazer merge para produção

2. **Treinar a equipe:**
   - Compartilhar [COMECE-AQUI.md](README/COMECE-AQUI.md)
   - Fazer sessão de onboarding
   - Demonstrar workflow

3. **Monitorar:**
   - Verificar logs de build
   - Acompanhar métricas
   - Coletar feedback

---

## 📚 Documentação de Referência

- [COMECE-AQUI.md](README/COMECE-AQUI.md) - Para desenvolvedores
- [CI-CD-EXAMPLES.md](docs/CI-CD-EXAMPLES.md) - Casos de uso
- [CI-CD-PREVIEW-SETUP.md](docs/CI-CD-PREVIEW-SETUP.md) - Guia completo
- [VERCEL-CONFIG-GUIDE.md](docs/VERCEL-CONFIG-GUIDE.md) - Config visual

---

## 🆘 Problemas?

### Seed não rodou no preview
- Verifique `ENABLE_SEED=true` em Preview na Vercel
- Veja os logs do build
- Confirme que marcou apenas "Preview"

### Seed rodou em produção
- ⚠️ URGENTE: Remova `ENABLE_SEED` de Production
- Restaure backup se necessário
- Investigue como aconteceu

### Preview não foi criado
- Aguarde 2-3 minutos
- Verifique notificações do GitHub
- Veja Deployments na Vercel

---

## 🎊 Parabéns!

Você implementou com sucesso um sistema de CI/CD robusto que:

- ✅ Protege dados de produção
- ✅ Automatiza testes
- ✅ Acelera deploys
- ✅ Aumenta confiança da equipe

**Resultado:** Desenvolvimento mais rápido, seguro e confiável! 🚀

---

**Data de Conclusão:** ___/___/______  
**Responsável:** _________________  
**Status:** ⏳ Em andamento → ✅ Completo

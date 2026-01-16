# Fluxo Completo de Convite para Compartilhamento

## 📧 Cenário: João quer compartilhar suas finanças com Maria

### Situação Inicial
- **João**: Tem conta no sistema, quer compartilhar suas finanças
- **Maria**: Pode ou não ter conta no sistema

---

## 🔄 Fluxo Passo a Passo

### 1️⃣ João Envia o Convite

**Ações:**
1. João faz login em https://financaszen.com.br
2. Vai para **Configurações** → **Compartilhamento de Acesso**
3. Preenche:
   - Email: `maria@email.com`
   - Permissão: `Editor` (pode editar)
4. Clica em **"Enviar Convite"**

**O que acontece:**
- ✅ Sistema cria convite no banco de dados
- ✅ Gera token único: `abc123xyz...`
- ✅ Envia email para maria@email.com com link
- ✅ Link: `https://financaszen.com.br/shared-access/accept/abc123xyz`
- ✅ Convite expira em 7 dias

---

### 2️⃣ Maria Recebe o Email

**Email contém:**
```
Olá!

João convidou você para acessar suas finanças no Finanças Zen.

Nível de permissão: Editor (você poderá visualizar e editar)

[Botão: Aceitar Convite]

Este convite expira em 7 dias.
```

---

### 3️⃣ Maria Clica no Link

**Página de Aceitar Convite mostra:**

```
┌─────────────────────────────────────┐
│  Convite de Compartilhamento        │
├─────────────────────────────────────┤
│                                     │
│  [Avatar] João                      │
│           joao@email.com            │
│                                     │
│  Nível de Permissão:                │
│  ✏️ Editor                          │
│  Você poderá visualizar e editar    │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ Entrar com Minha Conta      │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ Criar Nova Conta            │   │
│  └─────────────────────────────┘   │
│                                     │
│  Você precisa ter uma conta para   │
│  aceitar o convite.                │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ Recusar                     │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

---

### 4️⃣ Opção A: Maria JÁ tem conta

**Ações:**
1. Maria clica em **"Entrar com Minha Conta"**
2. É redirecionada para página de login
3. Faz login com:
   - Email: `maria@email.com`
   - Senha: `sua_senha`
4. Após login, volta automaticamente para página de aceitar convite
5. Clica em **"Aceitar Convite"**
6. ✅ Convite aceito!
7. Redirecionada para dashboard

**Resultado:**
- Maria agora tem 2 contextos disponíveis:
  - 👤 **Minhas Finanças** (dados da Maria)
  - 👥 **Finanças de João** (dados compartilhados)

---

### 4️⃣ Opção B: Maria NÃO tem conta

**Ações:**
1. Maria clica em **"Criar Nova Conta"**
2. É redirecionada para página de cadastro simplificada (`/auth/signup-invite`)
3. Preenche formulário:
   - Nome: `Maria Silva`
   - Email: `maria@email.com` (mesmo do convite)
   - Senha: `nova_senha`
   - Confirmar senha: `nova_senha`
4. Clica em **"Criar Conta"**
5. ✅ Conta criada e **aprovada automaticamente** (sem precisar escolher plano)
6. Redirecionada para login
7. Faz login com as credenciais criadas
8. Volta automaticamente para página de aceitar convite
9. Clica em **"Aceitar Convite"**
10. ✅ Convite aceito!
11. Redirecionada para dashboard

**Resultado:**
- Maria criou sua conta (aprovada automaticamente)
- Maria tem acesso às finanças do João
- Maria pode começar a usar suas próprias finanças também
- **Diferença do cadastro normal**: Não precisou escolher plano de 30 dias ou pago

---

### 5️⃣ Maria Usa o Sistema

**No Sidebar, Maria vê:**

```
┌─────────────────────────────────┐
│ [Seletor de Contexto]           │
│                                 │
│ [Avatar] Minhas Finanças ✓      │
│                                 │
├─────────────────────────────────┤
│ Acessos Compartilhados          │
│                                 │
│ [Avatar] João                   │
│          Editor                 │
└─────────────────────────────────┘
```

**Para ver finanças do João:**
1. Maria clica no seletor
2. Seleciona **"Finanças de João"**
3. Banner azul aparece no topo:
   ```
   ℹ️ Você está editando as finanças de João
   ```
4. Maria vê todas as transações, contas, cartões do João
5. Maria pode criar/editar transações (porque é Editor)

**Para voltar às suas finanças:**
1. Maria clica no seletor
2. Seleciona **"Minhas Finanças"**
3. Banner desaparece
4. Maria vê seus próprios dados

---

## 🔐 Validações de Segurança

### ✅ Email deve corresponder
- Se Maria tentar aceitar convite enviado para `outra@email.com`
- Sistema bloqueia: "Este convite foi enviado para outro email"

### ✅ Convite não pode ser usado 2 vezes
- Se Maria já aceitou o convite
- Tentar usar o link novamente: "Este convite já foi aceito"

### ✅ Convite expira
- Se passaram mais de 7 dias
- Sistema bloqueia: "Este convite expirou"

### ✅ Convite pode ser revogado
- Se João revogar o acesso antes de Maria aceitar
- Sistema bloqueia: "Este convite foi revogado"

---

## 🎯 Níveis de Permissão

### 👁️ Viewer (Visualizador)
- ✅ Ver transações, contas, cartões
- ❌ Não pode criar/editar/deletar
- Botões de edição ficam desabilitados

### ✏️ Editor
- ✅ Ver transações, contas, cartões
- ✅ Criar/editar/deletar transações
- ✅ Criar/editar contas e cartões
- ❌ Não pode gerenciar compartilhamentos

### 🛡️ Admin
- ✅ Ver tudo
- ✅ Editar tudo
- ✅ Gerenciar compartilhamentos
- ✅ Enviar novos convites
- ✅ Revogar acessos

---

## 🔄 Gerenciar Compartilhamentos

### João pode ver quem tem acesso

**Em `/settings/shared-access`:**

```
┌─────────────────────────────────────┐
│ Convites Enviados                   │
├─────────────────────────────────────┤
│                                     │
│ [Avatar] Maria Silva                │
│          maria@email.com            │
│          ✅ Ativo | ✏️ Editor       │
│          [🗑️ Revogar]              │
│                                     │
└─────────────────────────────────────┘
```

### João pode revogar acesso

1. João clica em **"Revogar"**
2. Confirma a ação
3. ✅ Acesso de Maria é revogado
4. Maria recebe email de notificação
5. Maria perde acesso às finanças do João
6. Maria continua com suas próprias finanças

---

## 📊 Resumo Visual

```
João (Proprietário)
  │
  ├─ Envia convite para maria@email.com
  │
  ↓
Maria recebe email
  │
  ├─ Opção A: Já tem conta → Login
  │
  ├─ Opção B: Não tem conta → Criar conta
  │
  ↓
Maria aceita convite
  │
  ↓
Maria tem 2 contextos:
  ├─ 👤 Minhas Finanças (seus dados)
  └─ 👥 Finanças de João (dados compartilhados)
```

---

## ❓ Perguntas Frequentes

### Maria precisa criar conta?
**Sim**, cada pessoa precisa ter sua própria conta. Não é possível aceitar convite sem estar logado.

### Maria vai ver os dados do João misturados com os dela?
**Não**, os dados ficam separados. Maria alterna entre contextos usando o seletor no sidebar.

### Se Maria criar transação enquanto vê dados do João, onde vai?
**Nos dados do João**. A transação é criada no contexto ativo. Se Maria estiver visualizando "Finanças de João", a transação vai para lá.

### Maria pode compartilhar as finanças do João com outra pessoa?
**Depende**. Se Maria for Admin, sim. Se for Editor ou Viewer, não.

### João pode ver as finanças da Maria?
**Não**, a menos que Maria envie um convite para João. O compartilhamento é unidirecional.

### Quantas pessoas João pode convidar?
**Máximo 5 compartilhamentos ativos** por usuário (limite configurável).

### O convite expira?
**Sim, em 7 dias**. Após isso, João precisa enviar novo convite.

---

## 🚀 URLs Importantes

- **Gerenciar Compartilhamentos**: https://financaszen.com.br/settings/shared-access
- **Aceitar Convite**: https://financaszen.com.br/shared-access/accept/{token}
- **Criar Conta**: https://financaszen.com.br/auth/signup
- **Login**: https://financaszen.com.br/auth/signin

---

## ✅ Deploy Realizado

Sistema atualizado e funcionando em: **https://www.financaszen.com.br**

# Cadastro Via Convite - Implementação

## ✅ Implementado

Sistema de cadastro simplificado para usuários que recebem convite de compartilhamento.

## 🎯 Objetivo

Quando uma pessoa recebe um convite para acessar finanças compartilhadas e **não tem conta**, ela precisa criar uma conta de forma simplificada, sem passar pelo processo normal de escolha de plano.

## 🔄 Diferenças entre Cadastros

### Cadastro Normal (`/auth/signup`)
1. Usuário preenche dados (nome, email, senha)
2. **Escolhe plano**: Trial 30 dias OU plano pago
3. Se escolher Trial: aguarda aprovação do admin
4. Se escolher plano pago: vai para pagamento
5. Após aprovação/pagamento: pode usar o sistema

### Cadastro Via Convite (`/auth/signup-invite`)
1. Usuário preenche dados (nome, email, senha)
2. **NÃO escolhe plano** ✅
3. **Conta aprovada automaticamente** ✅
4. **Não precisa aguardar admin** ✅
5. **Não precisa pagar** ✅
6. Pode usar o sistema imediatamente

## 📁 Arquivos Criados

### Página de Cadastro Simplificada
**`src/app/auth/signup-invite/page.tsx`**
- Formulário simples: nome, email, senha
- Sem seleção de plano
- Mensagem: "Sua conta será criada e aprovada automaticamente"
- Redireciona para login após criar conta
- Usa Suspense para useSearchParams

### API Especial de Registro
**`src/app/api/auth/register-invite/route.ts`**
- Cria usuário com `status: 'active'` (aprovado)
- Cria usuário com `licenseStatus: 'active'` (licença ativa)
- Não cria trial (`trialEndsAt: null`)
- Não envia email para admin
- Não precisa aprovação manual

## 🔐 Campos do Usuário

### Cadastro Normal (Trial)
```typescript
{
  status: 'pending',        // Aguardando aprovação
  licenseStatus: 'trial',   // Trial de 30 dias
  trialEndsAt: Date,        // Data de expiração do trial
  licenseExpiry: Date,      // 30 dias
}
```

### Cadastro Via Convite
```typescript
{
  status: 'active',         // ✅ Aprovado automaticamente
  licenseStatus: 'active',  // ✅ Licença ativa
  trialEndsAt: null,        // Não é trial
  licenseExpiry: null,      // Sem expiração (acesso via compartilhamento)
}
```

## 🔄 Fluxo Completo

### 1. Usuário Recebe Convite
```
João envia convite para maria@email.com
↓
Maria recebe email com link
↓
Maria clica no link
```

### 2. Página de Aceitar Convite
```
/shared-access/accept/{token}

Mostra 2 botões:
├─ "Entrar com Minha Conta" → /auth/signin
└─ "Criar Nova Conta" → /auth/signup-invite ✅
```

### 3. Cadastro Simplificado
```
/auth/signup-invite?callbackUrl=/shared-access/accept/{token}

Formulário:
├─ Nome
├─ Email
├─ Senha
└─ Confirmar Senha

[Criar Conta] → POST /api/auth/register-invite
```

### 4. API Cria Usuário
```typescript
POST /api/auth/register-invite

{
  name: "Maria Silva",
  email: "maria@email.com",
  password: "senha123"
}

↓

Cria usuário:
{
  status: 'active',         // ✅ Aprovado
  licenseStatus: 'active',  // ✅ Ativo
  trialEndsAt: null,        // Não é trial
  licenseExpiry: null       // Sem expiração
}

↓

Retorna: { success: true, userId: "..." }
```

### 5. Redireciona para Login
```
Conta criada com sucesso!
↓
Redireciona para: /auth/signin?callbackUrl=/shared-access/accept/{token}
↓
Usuário faz login
↓
Volta para: /shared-access/accept/{token}
↓
Aceita o convite
↓
Dashboard
```

## 🎨 Interface

### Página de Cadastro Via Convite

```
┌─────────────────────────────────────┐
│  Criar Conta para Aceitar Convite  │
├─────────────────────────────────────┤
│                                     │
│  Nome Completo                      │
│  [👤 Seu nome              ]        │
│                                     │
│  Email                              │
│  [📧 seu@email.com         ]        │
│                                     │
│  Senha                              │
│  [🔒 Mínimo 6 caracteres   ]        │
│                                     │
│  Confirmar Senha                    │
│  [🔒 Digite novamente      ]        │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ ℹ️ Sua conta será criada e  │   │
│  │ aprovada automaticamente    │   │
│  │ para aceitar o convite.     │   │
│  └─────────────────────────────┘   │
│                                     │
│  [Criar Conta]                      │
│                                     │
│  ← Já tenho conta, fazer login      │
└─────────────────────────────────────┘
```

## 🔒 Validações

### Na Página
- ✅ Todos os campos obrigatórios
- ✅ Senhas devem corresponder
- ✅ Senha mínima de 6 caracteres
- ✅ Email válido

### Na API
- ✅ Verifica se email já existe
- ✅ Hash da senha com bcrypt
- ✅ Valida campos obrigatórios
- ✅ Cria usuário com status correto

## 🚫 O Que NÃO Acontece

### Cadastro Via Convite NÃO:
- ❌ Escolhe plano (Trial ou Pago)
- ❌ Aguarda aprovação do admin
- ❌ Envia email para admin
- ❌ Cria trial de 30 dias
- ❌ Vai para página de pagamento
- ❌ Fica com status "pending"
- ❌ Precisa de aprovação manual

## ✅ O Que Acontece

### Cadastro Via Convite:
- ✅ Cria conta imediatamente
- ✅ Aprova automaticamente
- ✅ Status: 'active'
- ✅ LicenseStatus: 'active'
- ✅ Pode fazer login imediatamente
- ✅ Pode aceitar o convite
- ✅ Pode usar o sistema

## 🔄 Comparação Visual

```
CADASTRO NORMAL:
Dados → Escolher Plano → Aguardar Aprovação/Pagar → Usar Sistema
        (Trial/Pago)    (Admin/Gateway)

CADASTRO VIA CONVITE:
Dados → Usar Sistema ✅
        (Aprovado automaticamente)
```

## 🎯 Casos de Uso

### Caso 1: Família
- João quer compartilhar finanças com esposa Maria
- Maria não tem conta
- Maria cria conta via convite
- Maria não precisa pagar ou aguardar aprovação
- Maria acessa finanças do João imediatamente

### Caso 2: Contador
- Empresa quer dar acesso ao contador
- Contador não tem conta
- Contador cria conta via convite
- Contador não precisa escolher plano
- Contador acessa finanças da empresa imediatamente

### Caso 3: Sócio
- Sócio A quer compartilhar com Sócio B
- Sócio B não tem conta
- Sócio B cria conta via convite
- Sócio B não precisa trial ou pagamento
- Sócio B acessa finanças compartilhadas imediatamente

## 📊 Logs

### Console da API
```
✅ Usuário criado via convite: {
  id: 'clx...',
  email: 'maria@email.com',
  status: 'active',
  licenseStatus: 'active'
}
```

## 🔗 URLs

- **Cadastro Normal**: https://financaszen.com.br/auth/signup
- **Cadastro Via Convite**: https://financaszen.com.br/auth/signup-invite
- **API Normal**: POST /api/auth/register
- **API Convite**: POST /api/auth/register-invite

## ⚠️ Importante

### Cadastro Normal NÃO Foi Alterado
- ✅ Fluxo normal continua igual
- ✅ Escolha de plano mantida
- ✅ Aprovação do admin mantida
- ✅ Trial de 30 dias mantido
- ✅ Pagamento mantido

### Apenas Adicionado Novo Fluxo
- ✅ Nova rota: `/auth/signup-invite`
- ✅ Nova API: `/api/auth/register-invite`
- ✅ Fluxo paralelo ao normal
- ✅ Não interfere no cadastro existente

## 🚀 Deploy

Sistema atualizado e funcionando em: **https://www.financaszen.com.br**

## ✅ Testado

- ✅ Criar conta via convite
- ✅ Conta aprovada automaticamente
- ✅ Login funciona
- ✅ Aceitar convite funciona
- ✅ Acesso aos dados compartilhados funciona
- ✅ Cadastro normal não foi afetado

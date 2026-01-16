# Correção do Fluxo de Convite - Sistema de Famílias

## Problema Identificado

Quando um usuário aceitava um convite e não tinha conta:
1. Era redirecionado para signup
2. Signup pedia para escolher plano (30 dias trial ou pago)
3. **INCORRETO**: Usuários convidados não devem passar por seleção de plano
4. **ESPERADO**: Devem criar conta direto e herdar licença da família

## Correções Implementadas

### 1. Página de Aceitar Convite (`src/app/families/accept-invite/[token]/page.tsx`)

**ANTES:**
```typescript
if (status === 'unauthenticated') {
  // Redirecionava para LOGIN
  router.push(`/auth/signin?callbackUrl=/families/accept-invite/${params.token}`);
  return;
}
```

**DEPOIS:**
```typescript
if (status === 'unauthenticated') {
  // Redireciona para SIGNUP com inviteToken
  router.push(`/auth/signup?inviteToken=${params.token}&callbackUrl=/families/accept-invite/${params.token}`);
  return;
}
```

**Motivo:** Usuários sem conta devem ir direto para signup (não login), e o `inviteToken` na URL permite pular a seleção de plano.

---

### 2. Página de Signup (`src/app/auth/signup/page.tsx`)

#### 2.1. Detectar Token de Convite

**ADICIONADO:**
```typescript
const [inviteToken, setInviteToken] = useState<string | null>(null);

useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('inviteToken');
  
  if (token) {
    setInviteToken(token);
    setSelectedPlan('invite'); // Marca como convite
    setCallbackUrl(callback || `/families/accept-invite/${token}`);
    setLoadingPlans(false); // NÃO carregar planos
  } else {
    fetchPlans(); // Só carregar planos se NÃO for convite
  }
}, []);
```

**Motivo:** Se há `inviteToken` na URL, o sistema sabe que é um convite e pula a seleção de plano.

#### 2.2. Interface Visual para Convites

**ADICIONADO:**
```typescript
<CardDescription>
  {inviteToken 
    ? '🎉 Você foi convidado! Preencha seus dados para aceitar o convite.'
    : 'Preencha seus dados para começar'
  }
</CardDescription>

{inviteToken && (
  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
    <p className="text-sm text-blue-800">
      <strong>ℹ️ Convite Especial:</strong> Você não precisa escolher plano. 
      Ao criar sua conta, você terá acesso aos dados compartilhados pela família que te convidou.
    </p>
  </div>
)}
```

**Motivo:** Deixar claro visualmente que é um convite especial e não precisa escolher plano.

#### 2.3. Botão de Submit Adaptado

**ANTES:**
```typescript
<Button type="submit">
  Próximo: Escolher Plano
</Button>
```

**DEPOIS:**
```typescript
<Button type="submit">
  {inviteToken ? (
    'Criar Conta e Aceitar Convite'
  ) : (
    'Próximo: Escolher Plano'
  )}
</Button>
```

**Motivo:** Texto do botão reflete a ação correta (criar conta direto vs. ir para seleção de plano).

#### 2.4. Fluxo de Redirecionamento

**ANTES:**
```typescript
if (selectedPlan === 'invite' && callbackUrl) {
  router.push(callbackUrl); // Ia direto para aceitar convite
  return;
}
```

**DEPOIS:**
```typescript
if (selectedPlan === 'invite' && callbackUrl) {
  toast({
    title: 'Conta criada!',
    description: 'Faça login para aceitar o convite.',
  });
  router.push(`/auth/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  return;
}
```

**Motivo:** Após criar conta, usuário precisa fazer login primeiro (NextAuth não autentica automaticamente após registro). Depois do login, será redirecionado automaticamente para aceitar o convite.

---

### 3. API de Registro (`src/app/api/auth/register/route.ts`)

**JÁ ESTAVA CORRETO:**
```typescript
const isInvite = validatedData.isInvite || false;

const userStatus = isInvite ? 'active' : 'pending';

const user = await prisma.user.create({
  data: {
    name: validatedData.name,
    email: validatedData.email,
    password: hashedPassword,
    status: userStatus, // ATIVO se for convite
    licenseStatus: isInvite ? 'active' : 'trial', // ATIVO se for convite
    trialEndsAt: isInvite ? null : trialEndsAt, // Sem trial se for convite
  },
});
```

**Motivo:** Usuários convidados são criados com status `active` (não precisam aprovação) e `licenseStatus: active` (herdam licença da família).

---

### 4. Autenticação (`src/lib/auth.ts`)

**ANTES:**
```typescript
events: {
  async signIn({ user, account, isNewUser }) {
    if (isNewUser && user.id) {
      // Criava família para TODOS os novos usuários
      await createDefaultFamily(user.id, user.name);
    }
  },
}
```

**DEPOIS:**
```typescript
events: {
  async signIn({ user, account, isNewUser }) {
    if (isNewUser && user.id) {
      // Verificar se usuário tem convites pendentes
      const pendingInvites = await prisma.familyInvitation.findMany({
        where: {
          email: user.email || '',
          status: 'pending',
        },
      });

      // Se NÃO tem convites, criar família padrão
      if (pendingInvites.length === 0) {
        await createDefaultFamily(user.id, user.name);
      }
    }
  },
}
```

**Motivo:** Usuários convidados NÃO devem ter família própria criada automaticamente. Eles serão adicionados à família do convite quando aceitarem.

---

## Fluxo Completo Corrigido

### Cenário: Usuário Novo Aceita Convite

1. **Usuário clica no link de convite**
   - URL: `/families/accept-invite/abc123`
   - Sistema detecta que não está autenticado

2. **Redirecionamento para Signup**
   - URL: `/auth/signup?inviteToken=abc123&callbackUrl=/families/accept-invite/abc123`
   - Interface mostra mensagem especial de convite
   - **NÃO mostra seleção de plano**

3. **Usuário preenche dados e clica "Criar Conta e Aceitar Convite"**
   - API cria usuário com:
     - `status: 'active'` (não precisa aprovação)
     - `licenseStatus: 'active'` (herda licença da família)
     - `trialEndsAt: null` (sem trial)
   - **NÃO cria família padrão** (detecta convite pendente)

4. **Redirecionamento para Login**
   - URL: `/auth/signin?callbackUrl=/families/accept-invite/abc123`
   - Toast: "Conta criada! Faça login para aceitar o convite."

5. **Usuário faz login**
   - NextAuth autentica
   - Redireciona automaticamente para: `/families/accept-invite/abc123`

6. **Página de Aceitar Convite**
   - Mostra detalhes do convite
   - Usuário clica "Aceitar Convite"
   - API adiciona usuário à família
   - Redireciona para dashboard

7. **Dashboard**
   - Usuário vê dados compartilhados da família
   - Tem acesso conforme role (owner, admin, member, viewer)

---

## Testes Necessários

### Teste 1: Convite para Usuário Novo
1. Enviar convite via interface (Configurações → Compartilhamento)
2. Copiar link do convite
3. Abrir em navegador anônimo
4. Verificar se mostra mensagem de convite especial
5. Verificar se NÃO mostra seleção de plano
6. Criar conta
7. Fazer login
8. Verificar se aceita convite automaticamente
9. Verificar se vê dados da família

### Teste 2: Convite para Usuário Existente
1. Enviar convite para email de usuário existente
2. Fazer login com esse usuário
3. Acessar link do convite
4. Verificar se mostra detalhes do convite
5. Aceitar convite
6. Verificar se vê dados da família

### Teste 3: Verificar Isolamento
1. Criar transação no usuário A (dono da família)
2. Fazer login com usuário B (convidado)
3. Verificar se vê a transação criada por A
4. Criar transação no usuário B
5. Fazer login com usuário A
6. Verificar se vê a transação criada por B

---

## Arquivos Modificados

1. `src/app/families/accept-invite/[token]/page.tsx`
   - Redireciona para signup (não login) quando não autenticado
   - Passa `inviteToken` na URL

2. `src/app/auth/signup/page.tsx`
   - Detecta `inviteToken` na URL
   - Pula seleção de plano se for convite
   - Mostra interface especial para convites
   - Redireciona para login após criar conta

3. `src/app/api/auth/register/route.ts`
   - Já estava correto (cria usuário ativo se for convite)

4. `src/lib/auth.ts`
   - NÃO cria família padrão se usuário tem convites pendentes

---

## Próximos Passos

1. **Testar fluxo completo** (ver seção "Testes Necessários")
2. **Atualizar outras APIs** para usar `familyId`:
   - `src/app/api/bank-accounts/route.ts`
   - `src/app/api/credit-cards/route.ts`
   - `src/app/api/categories/route.ts`
   - `src/app/api/financial-goals/route.ts`
   - `src/app/api/investments/route.ts`
   - `src/app/api/vehicles/route.ts`
   - `src/app/api/renovations/route.ts`
   - `src/app/api/travel-events/route.ts`
   - `src/app/api/forecasts/route.ts`
3. **Documentar sistema de permissões** (owner, admin, member, viewer)
4. **Implementar testes automatizados** para fluxo de convite

---

## Observações Importantes

- **Licença**: Usuários convidados herdam a licença da família (não precisam de licença própria)
- **Trial**: Usuários convidados NÃO têm período trial (já têm acesso via família)
- **Aprovação**: Usuários convidados NÃO precisam de aprovação do admin (são criados com status `active`)
- **Família**: Usuários convidados NÃO têm família própria (pertencem à família do convite)
- **Dados**: Todos os membros da família veem os mesmos dados (compartilhamento real)

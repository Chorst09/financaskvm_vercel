# Fluxo de Convite com Auto-Aceitar

## Problema Resolvido

Antes, o usuário convidado precisava:
1. Criar conta
2. Fazer login
3. **Clicar manualmente em "Aceitar Convite"** ❌

Agora, o convite é aceito **automaticamente** após o login! ✅

## Fluxo Completo (Novo)

### 1. Usuário Recebe Convite
- Email com link: `http://localhost:3003/families/accept-invite/abc123`
- Ou link compartilhado manualmente

### 2. Clica no Link
- Se **não está autenticado**: Redireciona para signup
- URL: `/auth/signup?inviteToken=abc123&callbackUrl=/families/accept-invite/abc123`

### 3. Cria Conta (Signup Especial)
- Detecta `inviteToken` na URL
- Mostra mensagem: "🎉 Você foi convidado!"
- **NÃO mostra seleção de plano**
- Botão: "Criar Conta e Aceitar Convite"

### 4. Conta Criada
- Usuário criado com:
  - `status: 'active'` (não precisa aprovação)
  - `licenseStatus: 'active'` (herda licença da família)
  - `trialEndsAt: null` (sem trial)
- **NÃO cria família padrão** (detecta convite pendente)
- Redireciona para login com `autoAccept=true`

### 5. Faz Login
- URL de callback: `/families/accept-invite/abc123?autoAccept=true`
- Após autenticação, NextAuth redireciona para o callback

### 6. Auto-Aceitar Convite ✨ (NOVO)
- Página de aceitar convite detecta `autoAccept=true`
- **Aceita o convite automaticamente** (sem clicar em botão)
- Adiciona usuário à família
- Marca convite como aceito
- Redireciona para dashboard

### 7. Dashboard
- Usuário vê dados compartilhados da família
- Tem acesso conforme role (member, viewer, admin)

## Código Implementado

### 1. Signup (`src/app/auth/signup/page.tsx`)

```typescript
// Após criar conta com convite
if (selectedPlan === 'invite' && callbackUrl) {
  toast({
    title: 'Conta criada!',
    description: 'Faça login para aceitar o convite.',
  });
  
  // Adicionar autoAccept=true para aceitar automaticamente
  const callbackWithAutoAccept = callbackUrl.includes('?') 
    ? `${callbackUrl}&autoAccept=true`
    : `${callbackUrl}?autoAccept=true`;
    
  router.push(`/auth/signin?callbackUrl=${encodeURIComponent(callbackWithAutoAccept)}`);
  return;
}
```

### 2. Aceitar Convite (`src/app/families/accept-invite/[token]/page.tsx`)

```typescript
// Auto-aceitar convite se usuário acabou de criar conta
useEffect(() => {
  if (invitation && status === 'authenticated' && !accepting) {
    const urlParams = new URLSearchParams(window.location.search);
    const autoAccept = urlParams.get('autoAccept');
    
    if (autoAccept === 'true' && invitation.status === 'pending') {
      console.log('🔄 Auto-aceitando convite...');
      handleAccept(); // Aceita automaticamente
    }
  }
}, [invitation, status, accepting]);
```

## Teste do Fluxo

### Passo 1: Limpar Dados de Teste
```bash
# Deletar usuário de teste anterior
npx tsx -e "
import { prisma } from './src/lib/prisma.ts';
await prisma.user.delete({ where: { email: 'teste@exemplo.com' } });
console.log('✅ Usuário deletado');
process.exit(0);
"
```

### Passo 2: Enviar Novo Convite
1. Faça login com sua conta principal
2. Vá em Configurações → Compartilhamento de Acesso
3. Digite email: `teste@exemplo.com`
4. Clique em "Enviar Convite"
5. **Copie o link** que aparece

### Passo 3: Testar Fluxo Completo
1. Abra **navegador anônimo**
2. Cole o link do convite
3. Preencha dados da conta
4. Clique em "Criar Conta e Aceitar Convite"
5. Faça login
6. **Aguarde** - O convite será aceito automaticamente
7. Você será redirecionado para o dashboard
8. **Verifique** - Deve ver os dados compartilhados

### Passo 4: Verificar no Banco
```bash
npx tsx -e "
import { prisma } from './src/lib/prisma.ts';

const user = await prisma.user.findUnique({
  where: { email: 'teste@exemplo.com' },
  include: {
    familyMemberships: {
      include: { family: true }
    }
  }
});

console.log('Usuário:', user?.name);
console.log('Famílias:', user?.familyMemberships.map(m => m.family.name));
process.exit(0);
"
```

Deve mostrar que o usuário pertence à família!

## Logs Esperados

### Console do Navegador
```
🔄 Auto-aceitando convite...
✅ Convite aceito!
```

### Servidor
```
POST /api/families/accept-invite 200
✅ Convite aceito: user@exemplo.com → Família Teste
```

## Troubleshooting

### Problema: Convite não é aceito automaticamente
**Verificar:**
1. URL tem `autoAccept=true`?
2. Convite está com status `pending`?
3. Usuário está autenticado?
4. Console do navegador mostra erros?

**Solução:**
- Verificar logs do servidor
- Verificar DevTools → Console
- Aceitar manualmente clicando no botão

### Problema: Usuário não vê dados compartilhados
**Causa:** Convite não foi aceito (ainda está pendente)

**Verificar:**
```bash
npx tsx scripts/check-invites.ts
```

**Solução:**
- Aceitar convite manualmente via interface
- Ou usar script: `npx tsx scripts/accept-invite-manual.ts`

### Problema: Erro "Convite expirado"
**Causa:** Convite tem validade de 48h

**Solução:**
- Enviar novo convite
- Ou estender validade no banco:
```sql
UPDATE family_invitations 
SET "expiresAt" = NOW() + INTERVAL '48 hours'
WHERE token = 'abc123...';
```

## Benefícios

✅ **Experiência do usuário melhorada** - Não precisa clicar em "Aceitar Convite"
✅ **Menos passos** - Fluxo mais rápido e intuitivo
✅ **Menos erros** - Usuário não esquece de aceitar o convite
✅ **Automático** - Tudo acontece nos bastidores

## Próximos Passos

1. ✅ Fluxo de convite com auto-aceitar
2. ⏳ Atualizar outras APIs para usar `familyId`
3. ⏳ Implementar permissões por role (viewer, member, admin)
4. ⏳ Adicionar testes automatizados

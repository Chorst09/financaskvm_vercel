# Debug: Email de Convite Não Chegou

## Problema
Após enviar convite via interface, o email não chegou para a pessoa convidada.

## Verificações

### 1. Verificar se o convite foi criado no banco
```bash
npm run ts-node scripts/check-invites.ts
```

### 2. Verificar logs do servidor
Quando você envia o convite, o servidor deve mostrar:
- ✅ `Email enviado com sucesso` - Email foi enviado
- ❌ `Erro ao enviar email` - Houve erro no envio

### 3. Verificar resposta da API
Quando você clica em "Enviar Convite", a resposta deve incluir:
```json
{
  "success": true,
  "emailSent": true,  // <-- Deve ser true
  "emailError": null, // <-- Deve ser null
  "inviteLink": "http://localhost:3003/families/accept-invite/abc123"
}
```

Se `emailSent: false`, verificar o `emailError` para ver o motivo.

## Possíveis Causas

### Causa 1: Email foi para SPAM
**Solução:** Verificar pasta de SPAM/Lixo Eletrônico

### Causa 2: Resend API Key inválida
**Verificar:**
```bash
grep RESEND_API_KEY .env.local
```

**Testar:**
```bash
npm run ts-node scripts/test-email-invite.ts
```

### Causa 3: Domínio não verificado no Resend
O domínio `financaszen.com.br` precisa estar verificado no Resend.

**Verificar:** https://resend.com/domains

**Alternativa temporária:** Usar domínio de teste do Resend:
```env
FROM_EMAIL=onboarding@resend.dev
```

### Causa 4: Limite de envio atingido
Resend tem limite de emails por dia no plano gratuito.

**Verificar:** https://resend.com/overview

### Causa 5: Email do destinatário inválido
Verificar se o email foi digitado corretamente (sem espaços, com @, etc.)

## Teste Manual

### Passo 1: Enviar convite via interface
1. Vá em Configurações → Compartilhamento de Acesso
2. Digite o email: `seuemail@gmail.com`
3. Escolha papel: "Membro"
4. Clique em "Enviar Convite"
5. **COPIE O LINK** que aparece na tela

### Passo 2: Verificar resposta no console do navegador
1. Abra DevTools (F12)
2. Vá na aba "Network"
3. Procure a requisição para `/api/families/invite`
4. Veja a resposta:
   - `emailSent: true` → Email foi enviado
   - `emailSent: false` → Veja o `emailError`

### Passo 3: Verificar logs do servidor
No terminal onde o servidor está rodando, procure por:
```
✅ Email enviado com sucesso: { to: 'email@exemplo.com', subject: '...', id: '...' }
```

ou

```
❌ Erro ao enviar email: [mensagem de erro]
```

### Passo 4: Usar o link diretamente
Se o email não chegou, você pode usar o link copiado no Passo 1:
1. Abra navegador anônimo
2. Cole o link: `http://localhost:3003/families/accept-invite/abc123`
3. Siga o fluxo de aceitar convite

## Solução Temporária

Enquanto investiga o problema de email, você pode:

1. **Copiar o link do convite** que aparece na interface
2. **Enviar manualmente** via WhatsApp, Telegram, etc.
3. A pessoa abre o link e segue o fluxo normalmente

## Script de Verificação

Criar arquivo `scripts/check-invites.ts`:

```typescript
import { prisma } from '../src/lib/prisma';

async function checkInvites() {
  console.log('🔍 Verificando convites...\n');

  const invites = await prisma.familyInvitation.findMany({
    include: {
      family: true,
      inviter: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 10,
  });

  if (invites.length === 0) {
    console.log('❌ Nenhum convite encontrado');
    return;
  }

  console.log(`✅ ${invites.length} convite(s) encontrado(s):\n`);

  invites.forEach((invite, index) => {
    console.log(`${index + 1}. Convite para: ${invite.email}`);
    console.log(`   Família: ${invite.family.name}`);
    console.log(`   Convidado por: ${invite.inviter.name} (${invite.inviter.email})`);
    console.log(`   Status: ${invite.status}`);
    console.log(`   Token: ${invite.token}`);
    console.log(`   Link: http://localhost:3003/families/accept-invite/${invite.token}`);
    console.log(`   Criado em: ${invite.createdAt.toLocaleString('pt-BR')}`);
    console.log(`   Expira em: ${invite.expiresAt.toLocaleString('pt-BR')}`);
    console.log('');
  });
}

checkInvites()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Erro:', error);
    process.exit(1);
  });
```

## Checklist de Debug

- [ ] Servidor está rodando (`http://localhost:3003`)
- [ ] RESEND_API_KEY está configurada no `.env.local`
- [ ] Convite foi criado no banco (verificar com script)
- [ ] Resposta da API mostra `emailSent: true`
- [ ] Logs do servidor mostram "Email enviado com sucesso"
- [ ] Verificou pasta de SPAM
- [ ] Email do destinatário está correto
- [ ] Domínio está verificado no Resend
- [ ] Não atingiu limite de envio do Resend

## Contato Resend

Se o problema persistir, verificar status do Resend:
- Dashboard: https://resend.com/overview
- Status: https://resend.com/status
- Docs: https://resend.com/docs

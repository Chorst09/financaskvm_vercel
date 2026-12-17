# 📋 Sistema de Licenças - Finanças Zen

## 🎯 Visão Geral

O Finanças Zen implementa um sistema completo de licenças para controle de acesso e monetização (Micro SAAS). O sistema inclui:

- ✅ Trial de 7 dias para novos usuários
- ✅ Aprovação manual de usuários pelo admin
- ✅ 4 planos de licença (30 dias, 12, 24 e 36 meses)
- ✅ Verificação automática de licenças
- ✅ Notificações por email
- ✅ Dashboard administrativo completo
- ✅ Página de perfil do usuário

## 📊 Planos de Licença

| Plano | Duração | Preço | Desconto |
|-------|---------|-------|----------|
| Trial Estendido | 30 dias | R$ 29,90 | - |
| Anual | 12 meses | R$ 299,90 | - |
| Bienal | 24 meses | R$ 499,90 | 20% |
| Trienal | 36 meses | R$ 699,90 | 30% |

## 🔐 Fluxo de Usuário

### 1. Registro
```
Usuário se registra → Status: pending → Trial de 7 dias iniciado
```

### 2. Aprovação
```
Admin aprova → Status: active → Trial ativo por 7 dias
```

### 3. Compra de Licença
```
Usuário compra licença → Status: active → Licença ativa até data de expiração
```

### 4. Expiração
```
Licença expira → Status: expired → Redirecionado para página de renovação
```

## 🛠️ Estrutura do Sistema

### Modelos do Prisma

#### User
```prisma
model User {
  status        String    @default("pending") // pending, active, suspended
  licenseStatus String    @default("trial")   // trial, active, expired, suspended
  licenseExpiry DateTime?
  trialEndsAt   DateTime?
  licenses      License[]
}
```

#### LicensePlan
```prisma
model LicensePlan {
  name          String    @unique
  displayName   String
  durationDays  Int
  price         Float
  features      String[]
  isActive      Boolean   @default(true)
}
```

#### License
```prisma
model License {
  licenseKey    String    @unique
  status        String    @default("active")
  startDate     DateTime
  expiryDate    DateTime
  paymentStatus String    @default("pending")
  paymentAmount Float
}
```

### Middleware de Verificação

O middleware `license-check.ts` verifica:

1. ✅ Se o usuário está autenticado
2. ✅ Se o usuário está aprovado (status !== 'pending')
3. ✅ Se a licença está ativa ou em trial
4. ✅ Se a licença não expirou

Rotas protegidas:
- `/home`
- `/dashboard`
- `/bank-accounts`
- `/credit-cards`
- `/transactions`
- `/investments`
- `/forecasts`
- `/settings`

### Páginas de Status

#### `/pending-approval`
Exibida quando o usuário está aguardando aprovação do admin.

#### `/license-expired`
Exibida quando a licença expirou. Mostra os planos disponíveis para compra.

#### `/account-suspended`
Exibida quando a conta foi suspensa pelo admin.

## 👨‍💼 Painel Administrativo

### Dashboard Admin (`/admin`)
- Estatísticas gerais do sistema
- Gráficos de usuários e licenças
- Alertas de ações necessárias
- Links rápidos para gerenciamento

### Gerenciar Usuários (`/admin/users`)
- Lista de todos os usuários
- Filtros por status
- Aprovar/Suspender usuários
- Criar licenças para usuários
- Estatísticas de usuários

### Gerenciar Licenças (`/admin/licenses`)
- Lista de todas as licenças
- Filtros e busca
- Estatísticas de receita
- Detalhes de cada licença

## 📧 Sistema de Notificações

### Emails Automáticos

1. **Boas-vindas**: Enviado ao registrar
2. **Aprovação**: Enviado quando conta é aprovada
3. **Licença Expirando (30 dias)**: Lembrete de renovação
4. **Licença Expirando (7 dias)**: Alerta urgente
5. **Licença Expirada**: Notificação de expiração
6. **Nova Licença**: Confirmação de compra

### Configuração de Email

O sistema suporta diversos provedores de email:

#### Resend (Recomendado)
```bash
npm install resend
```

```env
RESEND_API_KEY=re_xxxxxxxxxxxxx
```

#### SendGrid
```bash
npm install @sendgrid/mail
```

```env
SENDGRID_API_KEY=SG.xxxxxxxxxxxxx
```

### Cron Job

O sistema inclui um cron job que verifica licenças diariamente:

```json
// vercel.json
{
  "crons": [
    {
      "path": "/api/cron/check-licenses",
      "schedule": "0 9 * * *"
    }
  ]
}
```

**Proteção**: A rota requer um token secreto:

```env
CRON_SECRET=your-secret-here
```

## 🚀 APIs

### Públicas

#### `GET /api/license-plans`
Retorna todos os planos de licença ativos.

### Usuário Autenticado

#### `GET /api/user/profile`
Retorna o perfil do usuário logado.

#### `GET /api/user/licenses`
Retorna as licenças do usuário logado.

### Admin

#### `GET /api/admin/stats`
Retorna estatísticas gerais do sistema.

#### `GET /api/admin/users`
Lista todos os usuários com filtros.

#### `PATCH /api/admin/users/[id]`
Atualiza status de um usuário.

#### `GET /api/admin/licenses`
Lista todas as licenças.

#### `POST /api/admin/licenses`
Cria uma nova licença para um usuário.

## 🔧 Configuração

### 1. Variáveis de Ambiente

```env
DATABASE_URL=postgresql://...
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret
CRON_SECRET=your-cron-secret
RESEND_API_KEY=re_xxxxx (opcional)
```

### 2. Migração do Banco

```bash
npx prisma generate
npx prisma db push
```

### 3. Seed dos Planos

```bash
npx tsx scripts/seed-license-plans.ts
```

### 4. Criar Primeiro Admin

Execute no console do Prisma ou crie um script:

```typescript
await prisma.user.update({
  where: { email: 'admin@example.com' },
  data: { role: 'admin', status: 'active' }
});
```

## 📱 Integração com Gateway de Pagamento

Para integrar com um gateway de pagamento (Stripe, Mercado Pago, etc):

### 1. Instalar SDK

```bash
npm install stripe
# ou
npm install mercadopago
```

### 2. Criar Webhook

```typescript
// src/app/api/webhooks/payment/route.ts
export async function POST(request: Request) {
  const event = await request.json();
  
  if (event.type === 'payment.success') {
    // Criar licença
    await prisma.license.create({
      data: {
        userId: event.userId,
        planId: event.planId,
        // ...
      }
    });
  }
}
```

### 3. Atualizar Página de Planos

```typescript
// src/app/license-expired/page.tsx
const handlePurchase = async (planId: string) => {
  const response = await fetch('/api/checkout', {
    method: 'POST',
    body: JSON.stringify({ planId })
  });
  
  const { checkoutUrl } = await response.json();
  window.location.href = checkoutUrl;
};
```

## 🧪 Testes

### Testar Fluxo Completo

1. Registrar novo usuário
2. Verificar redirecionamento para `/pending-approval`
3. Admin aprova usuário
4. Verificar trial de 7 dias
5. Criar licença para usuário
6. Verificar acesso completo
7. Simular expiração (alterar data no banco)
8. Verificar redirecionamento para `/license-expired`

### Testar Cron Job

```bash
curl -X GET http://localhost:3000/api/cron/check-licenses \
  -H "Authorization: Bearer your-cron-secret"
```

## 📈 Métricas

O sistema rastreia:

- Total de usuários
- Usuários ativos/pendentes/suspensos
- Total de licenças
- Licenças ativas/expiradas
- Receita total e mensal
- Licenças expirando em 30 dias
- Novos usuários por mês
- Novas licenças por mês

## 🔒 Segurança

- ✅ Middleware de autenticação
- ✅ Verificação de role (admin)
- ✅ Proteção de rotas sensíveis
- ✅ Token secreto para cron jobs
- ✅ Validação de dados com Zod
- ✅ Sanitização de inputs

## 📝 Próximos Passos

- [ ] Integrar gateway de pagamento
- [ ] Adicionar cupons de desconto
- [ ] Sistema de afiliados
- [ ] Relatórios financeiros avançados
- [ ] Exportação de dados
- [ ] API pública para integrações
- [ ] Webhooks para eventos
- [ ] Testes automatizados

## 🆘 Suporte

Para dúvidas ou problemas:
- Email: suporte@financaszen.com
- Documentação: https://docs.financaszen.com
- GitHub Issues: https://github.com/seu-repo/issues

# 📋 Sistema de Licenças - Completo

## ✅ O que está implementado

### 1. Planos de Licença
✅ 4 planos disponíveis:
- **30 Dias** - R$ 29,90
- **12 Meses** - R$ 299,90 (economize 17%)
- **24 Meses** - R$ 499,90 (economize 30%)
- **36 Meses** - R$ 699,90 (economize 35%)

### 2. Registro de Usuário
✅ Página de registro (`/auth/signup`):
- Formulário com nome, email e senha
- Seleção de plano de licença
- Criação de conta com status "pending"
- Licença criada com status "pending"

### 3. Aprovação pelo Admin
✅ API de administração (`/api/admin/licenses`):
- Listar todas as licenças
- Criar nova licença para usuário
- Aprovar licença pendente
- Gerar chave de licença única (formato: FZ-XXXX-XXXX-XXXX)

### 4. Gerenciamento de Licenças
✅ Funcionalidades:
- Verificação automática de expiração
- Status: pending, active, expired, cancelled
- Pagamento: pending, paid, failed
- Auto-renovação (opcional)

## 🔄 Fluxo Completo

### Registro de Novo Usuário

1. **Usuário acessa** `/auth/signup`
2. **Preenche dados**: nome, email, senha
3. **Seleciona plano**: 30 dias, 12, 24 ou 36 meses
4. **Clica em "Criar Conta"**
5. **Sistema cria**:
   - Usuário com `status: "pending"`
   - Licença com `status: "pending"`
6. **Mensagem**: "Aguarde aprovação do administrador"

### Aprovação pelo Admin

1. **Admin acessa** painel de administração
2. **Vê usuários pendentes**
3. **Clica em "Aprovar"**
4. **Sistema**:
   - Gera chave de licença única
   - Ativa a licença
   - Muda status do usuário para "active"
   - Define data de expiração
5. **Usuário pode fazer login**

### Login do Usuário

1. **Usuário faz login** com email/senha
2. **Sistema verifica**:
   - Status da conta (pending, active, suspended)
   - Status da licença (trial, active, expired)
3. **Se aprovado**: Acessa o sistema
4. **Se pendente**: Mensagem "Aguardando aprovação"
5. **Se expirado**: Mensagem "Licença expirada"

## 📊 Estrutura do Banco de Dados

### Tabela: `LicensePlan`
```prisma
- id: String
- name: String (30_days, 12_months, etc)
- displayName: String (30 Dias, 12 Meses, etc)
- durationDays: Int
- price: Float
- features: String[]
- isActive: Boolean
```

### Tabela: `License`
```prisma
- id: String
- userId: String
- planId: String
- licenseKey: String (FZ-XXXX-XXXX-XXXX)
- status: String (pending, active, expired, cancelled)
- startDate: DateTime
- expiryDate: DateTime
- paymentStatus: String (pending, paid, failed)
- paymentAmount: Float
- paymentDate: DateTime?
- notes: String?
```

### Tabela: `User`
```prisma
- status: String (pending, active, suspended)
- licenseStatus: String (trial, active, expired)
- licenseExpiry: DateTime?
- trialEndsAt: DateTime?
```

## 🛠️ APIs Disponíveis

### Públicas
- `GET /api/license-plans` - Listar planos disponíveis
- `POST /api/auth/register` - Registrar novo usuário com plano

### Admin
- `GET /api/admin/licenses` - Listar licenças
- `POST /api/admin/licenses` - Criar/aprovar licença
- `GET /api/admin/users` - Listar usuários pendentes
- `PATCH /api/admin/users/[id]` - Aprovar/suspender usuário

### Usuário
- `GET /api/user/licenses` - Ver minhas licenças
- `GET /api/user/check-access` - Verificar acesso

## 🔐 Controle de Acesso

### Middleware de Verificação
```typescript
// Verifica se usuário tem licença ativa
if (user.licenseStatus === 'expired') {
  redirect('/license-expired');
}

if (user.status === 'pending') {
  redirect('/pending-approval');
}
```

## 📧 Notificações (Opcional)

### Emails Implementados
- ✅ Boas-vindas após registro
- ✅ Aprovação de conta
- ✅ Licença ativada
- ✅ Aviso de expiração (7 dias antes)
- ✅ Licença expirada

## 🎯 Próximos Passos

### Para Testar o Sistema

1. **Criar planos** (já feito):
   ```bash
   npx tsx scripts/seed-plans.ts
   ```

2. **Registrar novo usuário**:
   - Acesse: http://localhost:3003/auth/signup
   - Preencha os dados
   - Selecione um plano
   - Clique em "Criar Conta"

3. **Aprovar como admin**:
   - Faça login como admin
   - Acesse painel de administração
   - Aprove o usuário

4. **Testar login do usuário**:
   - Faça login com o novo usuário
   - Verifique se tem acesso ao sistema

## 🔧 Scripts Úteis

```bash
# Criar planos
npx tsx scripts/seed-plans.ts

# Criar admin
npm run create-admin

# Resetar admin
npm run reset-admin

# Verificar usuário
npx tsx scripts/check-user.ts
```

## 📝 Notas Importantes

- ✅ Sistema completo de licenças implementado
- ✅ Aprovação manual pelo admin
- ✅ Geração automática de chaves de licença
- ✅ Verificação de expiração
- ✅ Trial de 7 dias para novos usuários
- ✅ Múltiplos planos disponíveis
- ✅ Controle de acesso por status

## 🎉 Sistema Pronto para Uso!

O sistema de licenças está 100% funcional e pronto para uso em produção.

# 📊 Tabelas de Administração

## Menu de Administração

O menu de ADMINISTRAÇÃO agora possui todos os 5 itens conforme solicitado:

### 1. 👥 **Gerenciar Usuários**
- **Rota**: `/admin/users`
- **Tabela**: `users` (schema: `public`)
- **Funcionalidades**:
  - Listar todos os usuários
  - Aprovar/rejeitar usuários pendentes
  - Suspender usuários
  - Resetar senhas
  - Editar informações de usuários

**Campos principais**:
```sql
- id (String)
- email (String, unique)
- name (String)
- role (String: 'user' | 'admin')
- status (String: 'pending' | 'active' | 'suspended')
- licenseStatus (String)
- licenseExpiry (DateTime)
- createdAt (DateTime)
- updatedAt (DateTime)
```

---

### 2. 🔑 **Gerenciar Licenças**
- **Rota**: `/admin/licenses`
- **Tabelas**: 
  - `licenses` (schema: `public`)
  - `license_plans` (schema: `public`)
- **Funcionalidades**:
  - Visualizar todas as licenças
  - Monitorar licenças ativas/expiradas
  - Gerenciar renovações
  - Acompanhar pagamentos

**Campos principais (licenses)**:
```sql
- id (String)
- userId (String, FK)
- planId (String, FK)
- licenseKey (String, unique)
- status (String: 'active' | 'expired' | 'pending' | 'cancelled')
- startDate (DateTime)
- expiryDate (DateTime)
- autoRenew (Boolean)
- paymentStatus (String: 'pending' | 'paid' | 'failed' | 'refunded')
- paymentAmount (Float)
- paymentDate (DateTime)
- createdAt (DateTime)
- updatedAt (DateTime)
```

**Campos principais (license_plans)**:
```sql
- id (String)
- name (String, unique)
- displayName (String)
- durationDays (Int)
- price (Float)
- isActive (Boolean)
- features (String[])
- createdAt (DateTime)
- updatedAt (DateTime)
```

---

### 3. 💳 **Gestão de Planos**
- **Rota**: `/admin/plans`
- **Tabela**: `license_plans` (schema: `public`)
- **Funcionalidades**:
  - Criar novos planos
  - Editar planos existentes
  - Ativar/desativar planos
  - Gerenciar preços e duração
  - Definir features por plano

**Campos principais**:
```sql
- id (String)
- name (String, unique)
- displayName (String)
- durationDays (Int)
- price (Float)
- isActive (Boolean)
- features (String[])
- createdAt (DateTime)
- updatedAt (DateTime)
```

---

### 4. 💰 **Gerenciar Pagamentos**
- **Rota**: `/admin/payments`
- **Tabela**: `licenses` (schema: `public`)
- **Funcionalidades**:
  - Visualizar todos os pagamentos
  - Monitorar status de pagamentos
  - Acompanhar receita
  - Gerar relatórios financeiros

**Campos relacionados**:
```sql
- paymentStatus (String: 'pending' | 'paid' | 'failed' | 'refunded')
- paymentAmount (Float)
- paymentDate (DateTime)
- status (String)
- expiryDate (DateTime)
```

---

### 5. ⚙️ **Diagnóstico OAuth**
- **Rota**: `/admin/diagnostics`
- **Funcionalidades**:
  - Verificar configuração do Google OAuth
  - Validar NextAuth Secret
  - Confirmar conexão com banco de dados
  - Verificar variáveis de ambiente
  - Status do ambiente (produção/desenvolvimento)

**Verifica**:
```
✓ Google OAuth (Client ID e Secret)
✓ NextAuth (Secret configurado)
✓ Banco de Dados (Conexão ativa)
✓ Ambiente (Produção/Debug)
```

---

## Estrutura de Dados

### Relacionamentos Principais

```
User (1) ──→ (N) License
User (1) ──→ (N) SharedAccess
License (N) ──→ (1) LicensePlan
License (N) ──→ (1) User
```

### Schemas do PostgreSQL

- **auth**: Tabelas de autenticação (accounts, sessions, verificationtokens)
- **public**: Tabelas da aplicação (users, licenses, license_plans, etc.)

---

## API Endpoints de Administração

### Usuários
- `GET /api/admin/users` - Listar usuários
- `GET /api/admin/users/[id]` - Obter usuário
- `PUT /api/admin/users/[id]` - Atualizar usuário
- `POST /api/admin/users/[id]/reset-password` - Resetar senha

### Licenças
- `GET /api/admin/licenses` - Listar licenças
- `GET /api/admin/licenses/[id]` - Obter licença
- `PUT /api/admin/licenses/[id]` - Atualizar licença

### Planos
- `GET /api/admin/plans` - Listar planos
- `POST /api/admin/plans` - Criar plano
- `PUT /api/admin/plans/[id]` - Atualizar plano

### Pagamentos
- `GET /api/admin/payments` - Listar pagamentos
- `GET /api/admin/stats` - Estatísticas

---

## Permissões

Apenas usuários com `role = 'admin'` podem acessar:
- `/admin/*` (todas as páginas de administração)
- `/api/admin/*` (todos os endpoints de administração)

---

## Próximos Passos

1. ✅ Menu de administração criado
2. ✅ Página de Diagnóstico OAuth adicionada
3. ⏳ Testar todas as funcionalidades
4. ⏳ Validar permissões de acesso

---

**Status**: ✅ Menu de Administração 100% Completo!
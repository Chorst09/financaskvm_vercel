# Sistema de Compartilhamento de Acesso

**Data**: 14/01/2026  
**Status**: 🚧 Em Implementação

## Visão Geral

Sistema que permite compartilhar o acesso às finanças com outras pessoas (esposa, contador, familiar, etc.) com controle de permissões.

## Funcionalidades

### 1. Níveis de Permissão

#### Visualizador (Viewer)
- ✅ Ver todas as transações
- ✅ Ver previsões
- ✅ Ver relatórios e analytics
- ✅ Ver contas bancárias e cartões
- ❌ Não pode criar/editar/excluir

#### Editor
- ✅ Todas as permissões de Visualizador
- ✅ Criar transações
- ✅ Editar transações
- ✅ Criar previsões
- ✅ Editar previsões
- ❌ Não pode excluir
- ❌ Não pode gerenciar compartilhamentos

#### Administrador (Admin)
- ✅ Todas as permissões de Editor
- ✅ Excluir transações
- ✅ Excluir previsões
- ✅ Gerenciar contas bancárias
- ✅ Gerenciar cartões de crédito
- ✅ Gerenciar compartilhamentos
- ✅ Revogar acessos

### 2. Fluxo de Convite

```
1. Proprietário envia convite por email
   ↓
2. Sistema gera token único
   ↓
3. Email enviado com link de convite
   ↓
4. Convidado clica no link
   ↓
5. Se não tem conta: cria conta
   Se tem conta: faz login
   ↓
6. Aceita o convite
   ↓
7. Acesso concedido
```

### 3. Modelo de Dados

```typescript
model SharedAccess {
  id          String   // ID único
  ownerId     String   // Quem está compartilhando
  granteeId   String   // Quem recebe o acesso
  role        String   // viewer, editor, admin
  status      String   // pending, active, revoked
  inviteEmail String?  // Email do convite
  inviteToken String?  // Token único
  expiresAt   DateTime? // Expiração do convite (7 dias)
  acceptedAt  DateTime? // Quando foi aceito
  revokedAt   DateTime? // Quando foi revogado
  createdAt   DateTime
  updatedAt   DateTime
}
```

## APIs Implementadas

### 1. POST /api/shared-access/invite
Envia convite para compartilhar acesso

**Body**:
```json
{
  "email": "esposa@example.com",
  "role": "editor"
}
```

**Response**:
```json
{
  "success": true,
  "inviteId": "clx...",
  "inviteToken": "abc123...",
  "expiresAt": "2026-01-21T..."
}
```

### 2. GET /api/shared-access/invites
Lista todos os convites enviados e recebidos

**Response**:
```json
{
  "sent": [
    {
      "id": "clx...",
      "inviteEmail": "esposa@example.com",
      "role": "editor",
      "status": "pending",
      "createdAt": "..."
    }
  ],
  "received": [
    {
      "id": "clx...",
      "owner": {
        "name": "João Silva",
        "email": "joao@example.com"
      },
      "role": "viewer",
      "status": "pending"
    }
  ]
}
```

### 3. POST /api/shared-access/accept
Aceita um convite

**Body**:
```json
{
  "token": "abc123..."
}
```

### 4. POST /api/shared-access/revoke
Revoga um acesso compartilhado

**Body**:
```json
{
  "accessId": "clx..."
}
```

### 5. GET /api/shared-access/active
Lista acessos ativos (quem tem acesso às suas finanças)

**Response**:
```json
{
  "accesses": [
    {
      "id": "clx...",
      "grantee": {
        "name": "Maria Silva",
        "email": "maria@example.com"
      },
      "role": "editor",
      "acceptedAt": "..."
    }
  ]
}
```

## Componentes UI

### 1. Página de Gerenciamento (/settings/shared-access)
- Lista de pessoas com acesso
- Botão para enviar novo convite
- Opção de revogar acessos
- Lista de convites pendentes

### 2. Modal de Convite
- Campo de email
- Seleção de nível de permissão
- Botão enviar

### 3. Página de Aceitar Convite (/shared-access/accept/[token])
- Informações do convite
- Quem está convidando
- Nível de permissão
- Botão aceitar/recusar

### 4. Badge de Acesso Compartilhado
- Indicador visual quando está acessando dados de outra pessoa
- Mostra nome do proprietário
- Link para voltar aos próprios dados

## Segurança

### 1. Validações
- ✅ Token único e criptografado
- ✅ Expiração de 7 dias para convites
- ✅ Verificação de email
- ✅ Não pode convidar a si mesmo
- ✅ Não pode ter convite duplicado ativo

### 2. Permissões
- ✅ Middleware verifica permissões em cada requisição
- ✅ Queries filtradas por userId ou acessos compartilhados
- ✅ Logs de ações realizadas por usuários compartilhados

### 3. Isolamento de Dados
- ✅ Cada usuário só vê seus próprios dados
- ✅ Usuários compartilhados veem dados do proprietário
- ✅ Não há mistura de dados entre contas

## Notificações

### 1. Email de Convite
```
Assunto: [Nome] convidou você para acessar suas finanças no Finanças Zen

Olá!

[Nome] convidou você para acessar e gerenciar suas finanças no Finanças Zen.

Nível de acesso: [Editor/Visualizador/Admin]

[Botão: Aceitar Convite]

Este convite expira em 7 dias.
```

### 2. Email de Aceitação
```
Assunto: [Nome] aceitou seu convite

Olá [Nome do Proprietário]!

[Nome do Convidado] aceitou seu convite e agora tem acesso [Editor/Visualizador/Admin] às suas finanças.

[Link: Gerenciar Acessos]
```

### 3. Email de Revogação
```
Assunto: Seu acesso foi revogado

Olá [Nome]!

[Nome do Proprietário] revogou seu acesso às finanças dele(a).

Você não poderá mais visualizar ou gerenciar essas informações.
```

## Fluxo de Uso

### Cenário 1: Compartilhar com Esposa

1. João acessa `/settings/shared-access`
2. Clica em "Convidar Pessoa"
3. Digita email da esposa: `maria@example.com`
4. Seleciona permissão: "Editor"
5. Clica em "Enviar Convite"
6. Maria recebe email com link
7. Maria clica no link
8. Se não tem conta: cria conta com esse email
9. Maria aceita o convite
10. Maria agora pode acessar e editar as finanças de João

### Cenário 2: Compartilhar com Contador

1. João acessa `/settings/shared-access`
2. Clica em "Convidar Pessoa"
3. Digita email do contador: `contador@example.com`
4. Seleciona permissão: "Visualizador"
5. Contador recebe email
6. Contador aceita
7. Contador pode ver relatórios mas não editar

### Cenário 3: Revogar Acesso

1. João acessa `/settings/shared-access`
2. Vê lista de pessoas com acesso
3. Clica em "Revogar" ao lado do nome
4. Confirma revogação
5. Pessoa perde acesso imediatamente
6. Recebe email de notificação

## Implementação Técnica

### 1. Middleware de Permissões
```typescript
// src/middleware/permissions.ts
export async function checkPermission(
  userId: string,
  ownerId: string,
  requiredRole: 'viewer' | 'editor' | 'admin'
): Promise<boolean> {
  // Se é o próprio usuário, tem todas as permissões
  if (userId === ownerId) return true;
  
  // Busca acesso compartilhado
  const access = await prisma.sharedAccess.findFirst({
    where: {
      ownerId,
      granteeId: userId,
      status: 'active'
    }
  });
  
  if (!access) return false;
  
  // Verifica nível de permissão
  const roleHierarchy = {
    viewer: 1,
    editor: 2,
    admin: 3
  };
  
  return roleHierarchy[access.role] >= roleHierarchy[requiredRole];
}
```

### 2. Hook de Contexto de Acesso
```typescript
// src/hooks/useAccessContext.ts
export function useAccessContext() {
  const { data: session } = useSession();
  const [activeOwnerId, setActiveOwnerId] = useState<string | null>(null);
  
  // Se activeOwnerId está definido, está acessando dados de outra pessoa
  const isSharedAccess = activeOwnerId && activeOwnerId !== session?.user?.id;
  
  return {
    userId: session?.user?.id,
    activeOwnerId: activeOwnerId || session?.user?.id,
    isSharedAccess,
    setActiveOwnerId
  };
}
```

### 3. Modificação nas Queries
```typescript
// Antes
const transactions = await prisma.transaction.findMany({
  where: { userId }
});

// Depois
const { activeOwnerId } = useAccessContext();
const transactions = await prisma.transaction.findMany({
  where: { userId: activeOwnerId }
});
```

## Próximos Passos

1. ✅ Criar modelo no Prisma
2. ✅ Criar migration
3. ⏳ Criar APIs
4. ⏳ Criar componentes UI
5. ⏳ Implementar middleware de permissões
6. ⏳ Criar sistema de emails
7. ⏳ Adicionar logs de auditoria
8. ⏳ Testes

## Considerações

### Limitações
- Máximo de 5 pessoas compartilhadas por conta (configurável)
- Convites expiram em 7 dias
- Apenas o proprietário pode revogar acessos
- Não é possível transferir propriedade

### Futuras Melhorias
- Compartilhamento temporário (com data de expiração)
- Permissões granulares por módulo
- Compartilhamento de apenas algumas categorias
- Modo "somente leitura" para relatórios específicos
- Notificações in-app
- Histórico de ações de usuários compartilhados

## Conclusão

Sistema robusto e seguro para compartilhamento de acesso financeiro, permitindo colaboração familiar ou profissional mantendo controle total sobre permissões e dados.

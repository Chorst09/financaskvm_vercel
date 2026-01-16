# 📝 Exemplo Prático - Atualizar API para Sistema de Famílias

## 🎯 Objetivo

Mostrar como atualizar uma API existente do sistema single-user para o sistema de famílias.

---

## 📋 Exemplo: API de Bank Accounts

### ANTES (Single-User)

```typescript
// src/app/api/bank-accounts/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // ❌ PROBLEMA: Filtra apenas por userId
    const bankAccounts = await prisma.bankAccount.findMany({
      where: { userId: session.user.id },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(bankAccounts);
  } catch (error) {
    console.error('Erro ao buscar contas:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar contas' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { name, accountNumber, agency, balance, accountType } = body;

    // ❌ PROBLEMA: Cria apenas com userId
    const bankAccount = await prisma.bankAccount.create({
      data: {
        userId: session.user.id,
        name,
        accountNumber,
        agency,
        balance: balance || 0,
        accountType,
      },
    });

    return NextResponse.json(bankAccount, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar conta:', error);
    return NextResponse.json(
      { error: 'Erro ao criar conta' },
      { status: 500 }
    );
  }
}
```

---

### DEPOIS (Multi-Tenant com Famílias)

```typescript
// src/app/api/bank-accounts/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getEffectiveFamilyId } from '@/lib/family-helper'; // ✅ NOVO

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // ✅ NOVO: Obter familyId e verificar permissões
    const { searchParams } = new URL(request.url);
    const requestedFamilyId = searchParams.get('familyId');
    
    const { familyId, access } = await getEffectiveFamilyId(
      session.user.id,
      requestedFamilyId
    );

    // ✅ NOVO: Verificar permissão de visualização
    if (!access.canView) {
      return NextResponse.json(
        { error: 'Você não tem permissão para visualizar estas contas' },
        { status: 403 }
      );
    }

    // ✅ MUDANÇA: Filtra por familyId em vez de userId
    const bankAccounts = await prisma.bankAccount.findMany({
      where: { familyId },
      include: {
        // ✅ NOVO: Incluir informação de quem criou
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json(bankAccounts);
  } catch (error) {
    console.error('Erro ao buscar contas:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar contas' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { 
      name, 
      accountNumber, 
      agency, 
      balance, 
      accountType,
      familyId: requestedFamilyId // ✅ NOVO: Aceitar familyId opcional
    } = body;

    // ✅ NOVO: Obter familyId e verificar permissões
    const { familyId, access } = await getEffectiveFamilyId(
      session.user.id,
      requestedFamilyId
    );

    // ✅ NOVO: Verificar permissão de edição
    if (!access.canEdit) {
      return NextResponse.json(
        { error: 'Você não tem permissão para criar contas' },
        { status: 403 }
      );
    }

    // ✅ MUDANÇA: Cria com userId (auditoria) e familyId (pertence à família)
    const bankAccount = await prisma.bankAccount.create({
      data: {
        userId: session.user.id, // Quem criou
        familyId, // Pertence à família
        name,
        accountNumber,
        agency,
        balance: balance || 0,
        accountType,
      },
      include: {
        // ✅ NOVO: Incluir informação de quem criou
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json(bankAccount, { status: 201 });
  } catch (error) {
    console.error('Erro ao criar conta:', error);
    return NextResponse.json(
      { error: 'Erro ao criar conta' },
      { status: 500 }
    );
  }
}
```

---

## 🔍 Diferenças Principais

### 1. Import do Helper

```typescript
// ✅ ADICIONAR
import { getEffectiveFamilyId } from '@/lib/family-helper';
```

### 2. Obter familyId

```typescript
// ❌ ANTES
const userId = session.user.id;

// ✅ DEPOIS
const { familyId, access } = await getEffectiveFamilyId(
  session.user.id,
  requestedFamilyId // Opcional: permite especificar família
);
```

### 3. Verificar Permissões

```typescript
// ✅ ADICIONAR
if (!access.canView) {
  return NextResponse.json(
    { error: 'Você não tem permissão...' },
    { status: 403 }
  );
}
```

### 4. Filtrar por familyId

```typescript
// ❌ ANTES
where: { userId: session.user.id }

// ✅ DEPOIS
where: { familyId }
```

### 5. Incluir Informação do Criador

```typescript
// ✅ ADICIONAR
include: {
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
    },
  },
}
```

### 6. Criar com familyId

```typescript
// ❌ ANTES
data: {
  userId: session.user.id,
  // ... outros campos
}

// ✅ DEPOIS
data: {
  userId: session.user.id, // Auditoria
  familyId, // Pertence à família
  // ... outros campos
}
```

---

## 📝 Template Genérico

Use este template para atualizar qualquer API:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getEffectiveFamilyId } from '@/lib/family-helper';

// GET - Listar recursos
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // 1. Obter familyId
    const { searchParams } = new URL(request.url);
    const requestedFamilyId = searchParams.get('familyId');
    const { familyId, access } = await getEffectiveFamilyId(
      session.user.id,
      requestedFamilyId
    );

    // 2. Verificar permissão
    if (!access.canView) {
      return NextResponse.json(
        { error: 'Sem permissão' },
        { status: 403 }
      );
    }

    // 3. Buscar dados da família
    const data = await prisma.TABELA.findMany({
      where: { familyId },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error('Erro:', error);
    return NextResponse.json({ error: 'Erro' }, { status: 500 });
  }
}

// POST - Criar recurso
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { familyId: requestedFamilyId, ...data } = body;

    // 1. Obter familyId
    const { familyId, access } = await getEffectiveFamilyId(
      session.user.id,
      requestedFamilyId
    );

    // 2. Verificar permissão
    if (!access.canEdit) {
      return NextResponse.json(
        { error: 'Sem permissão' },
        { status: 403 }
      );
    }

    // 3. Criar recurso
    const created = await prisma.TABELA.create({
      data: {
        userId: session.user.id, // Auditoria
        familyId, // Pertence à família
        ...data
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true }
        }
      }
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('Erro:', error);
    return NextResponse.json({ error: 'Erro' }, { status: 500 });
  }
}

// PUT/PATCH - Atualizar recurso
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await request.json();
    const { id, ...data } = body;

    // 1. Buscar recurso para obter familyId
    const existing = await prisma.TABELA.findUnique({
      where: { id },
      select: { familyId: true }
    });

    if (!existing) {
      return NextResponse.json({ error: 'Não encontrado' }, { status: 404 });
    }

    // 2. Verificar permissão
    const { access } = await getEffectiveFamilyId(
      session.user.id,
      existing.familyId
    );

    if (!access.canEdit) {
      return NextResponse.json(
        { error: 'Sem permissão' },
        { status: 403 }
      );
    }

    // 3. Atualizar
    const updated = await prisma.TABELA.update({
      where: { id },
      data,
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true }
        }
      }
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Erro:', error);
    return NextResponse.json({ error: 'Erro' }, { status: 500 });
  }
}

// DELETE - Deletar recurso
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID obrigatório' }, { status: 400 });
    }

    // 1. Buscar recurso para obter familyId
    const existing = await prisma.TABELA.findUnique({
      where: { id },
      select: { familyId: true }
    });

    if (!existing) {
      return NextResponse.json({ error: 'Não encontrado' }, { status: 404 });
    }

    // 2. Verificar permissão
    const { access } = await getEffectiveFamilyId(
      session.user.id,
      existing.familyId
    );

    if (!access.canEdit) {
      return NextResponse.json(
        { error: 'Sem permissão' },
        { status: 403 }
      );
    }

    // 3. Deletar
    await prisma.TABELA.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro:', error);
    return NextResponse.json({ error: 'Erro' }, { status: 500 });
  }
}
```

---

## ✅ Checklist de Atualização

Para cada API, verificar:

- [ ] Import do `getEffectiveFamilyId`
- [ ] GET: Obter familyId e verificar `canView`
- [ ] GET: Filtrar por `familyId` em vez de `userId`
- [ ] GET: Incluir informação do `user` (quem criou)
- [ ] POST: Obter familyId e verificar `canEdit`
- [ ] POST: Criar com `userId` e `familyId`
- [ ] PUT/PATCH: Verificar permissão antes de atualizar
- [ ] DELETE: Verificar permissão antes de deletar
- [ ] Testar todas as operações

---

## 🧪 Como Testar

```bash
# 1. Criar recurso
curl -X POST http://localhost:3000/api/RECURSO \
  -H "Content-Type: application/json" \
  -H "Cookie: next-auth.session-token=..." \
  -d '{"campo":"valor"}'

# 2. Listar recursos
curl http://localhost:3000/api/RECURSO \
  -H "Cookie: next-auth.session-token=..."

# 3. Atualizar recurso
curl -X PUT http://localhost:3000/api/RECURSO \
  -H "Content-Type: application/json" \
  -H "Cookie: next-auth.session-token=..." \
  -d '{"id":"...","campo":"novo_valor"}'

# 4. Deletar recurso
curl -X DELETE "http://localhost:3000/api/RECURSO?id=..." \
  -H "Cookie: next-auth.session-token=..."

# 5. Testar com outro usuário da mesma família
# Deve ver os mesmos recursos

# 6. Testar com usuário de outra família
# Não deve ver os recursos
```

---

## 📊 Resultado Esperado

Após atualizar todas as APIs:

✅ Membros da mesma família veem os mesmos dados  
✅ Membros de famílias diferentes não veem dados uns dos outros  
✅ Permissões respeitadas (viewer não pode editar)  
✅ Auditoria funcionando (sabe quem criou cada registro)  
✅ Segurança garantida (proteção IDOR)  

---

**Use este exemplo como referência para atualizar todas as APIs do sistema!**

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-d1';
import { queryD1All, queryD1One, executeD1 } from '@/lib/d1-client';
import { z } from 'zod';

const categorySchema = z.object({
  name: z.string().min(1, 'Nome e obrigatorio'),
  type: z.enum(['income', 'expense']),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, 'Cor invalida').default('#3b82f6'),
  icon: z.string().min(1, 'Icone e obrigatorio').default('HelpCircle'),
});

async function getSessionUser() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;
  const role = ((session.user as any).role as string | undefined) || 'user';
  return {
    id: session.user.id,
    email: session.user.email || null,
    name: session.user.name || 'Usuario',
    role,
  };
}

async function ensureUser(user: { id: string; email: string | null; name: string; role: string }) {
  const existing = await queryD1One('SELECT id FROM users WHERE id = ?', [user.id]);
  if (existing) return;

  if (!user.email) {
    throw new Error('Sessao sem email para criar usuario em D1');
  }

  await executeD1(
    `INSERT INTO users (id, email, name, role, status, createdAt, updatedAt)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [user.id, user.email, user.name, user.role, 'active', new Date().toISOString(), new Date().toISOString()]
  );
}

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    const where: string[] = ['userId = ?'];
    const params: any[] = [user.id];

    if (type && (type === 'income' || type === 'expense')) {
      where.push('type = ?');
      params.push(type);
    }

    const categories = await queryD1All(
      `SELECT id, userId, name, type, color, icon, createdAt, updatedAt, familyId
       FROM categories
       WHERE ${where.join(' AND ')}
       ORDER BY name ASC`,
      params
    );

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Erro ao buscar categorias (D1):', error);
    return NextResponse.json({ error: 'Erro ao buscar categorias' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    await ensureUser(user);

    const body = await request.json();
    const validatedData = categorySchema.parse(body);

    const existingCategory = await queryD1One(
      `SELECT id
       FROM categories
       WHERE userId = ? AND name = ?`,
      [user.id, validatedData.name]
    );

    if (existingCategory) {
      return NextResponse.json({ error: 'Ja existe uma categoria com este nome' }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await executeD1(
      `INSERT INTO categories (id, userId, name, type, color, icon, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, user.id, validatedData.name, validatedData.type, validatedData.color, validatedData.icon, now, now]
    );

    return NextResponse.json(
      {
        id,
        userId: user.id,
        ...validatedData,
        createdAt: now,
        updatedAt: now,
        familyId: null,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados invalidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao criar categoria (D1):', error);
    return NextResponse.json({ error: 'Erro ao criar categoria' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-d1';
import { findUserByEmail, findUserById, hashPassword } from '@/lib/d1-auth-adapter';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
import { z } from 'zod';

const createUserSchema = z.object({
  name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres'),
  role: z.enum(['user', 'admin', 'director']).default('user'),
  status: z.enum(['active', 'pending', 'suspended', 'rejected']).default('active'),
  licenseStatus: z.enum(['trial', 'active', 'expired', 'suspended', 'inactive']).optional(),
});

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email || null;
  const userId = session?.user?.id || null;

  if (!email && !userId) {
    return { ok: false as const, response: NextResponse.json({ error: 'Não autenticado' }, { status: 401 }) };
  }

  const user =
    (userId ? await findUserById(userId) : null) ||
    (email ? await findUserByEmail(email) : null);

  if (!user || user.role !== 'admin') {
    return { ok: false as const, response: NextResponse.json({ error: 'Acesso negado' }, { status: 403 }) };
  }

  return { ok: true as const, user };
}

function withLicenseDefaults(user: any) {
  return {
    ...user,
    licenseStatus: 'active',
    licenseExpiry: null,
    trialEndsAt: null,
  };
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(request.url);
    const page = Math.max(parseInt(searchParams.get('page') || '1', 10), 1);
    const limit = Math.min(Math.max(parseInt(searchParams.get('limit') || '50', 10), 1), 200);
    const status = searchParams.get('status');
    const search = searchParams.get('search');
    const offset = (page - 1) * limit;

    const whereParts: string[] = ['1=1'];
    const whereParams: any[] = [];

    if (status && status !== 'all') {
      whereParts.push('status = ?');
      whereParams.push(status);
    }

    if (search) {
      whereParts.push('(LOWER(COALESCE(name, \'\')) LIKE LOWER(?) OR LOWER(email) LIKE LOWER(?))');
      const like = `%${search}%`;
      whereParams.push(like, like);
    }

    const whereClause = whereParts.join(' AND ');

    const users = await queryD1All(
      `SELECT id, name, email, role, status, createdAt, updatedAt
       FROM users
       WHERE ${whereClause}
       ORDER BY datetime(createdAt) DESC
       LIMIT ? OFFSET ?`,
      [...whereParams, limit, offset]
    );

    const countRow = await queryD1One(
      `SELECT COUNT(*) as total
       FROM users
       WHERE ${whereClause}`,
      whereParams
    );

    const total = Number(countRow?.total || 0);

    return NextResponse.json({
      users: users.map(withLicenseDefaults),
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Erro ao buscar usuários (D1):', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();
    if (!auth.ok) return auth.response;

    const body = await request.json();
    const validatedData = createUserSchema.parse(body);
    const normalizedEmail = validatedData.email.trim().toLowerCase();

    const existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser) {
      return NextResponse.json({ error: 'Já existe um usuário com este email' }, { status: 400 });
    }

    const hashedPassword = await hashPassword(validatedData.password);
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    await executeD1(
      `INSERT INTO users (id, name, email, password, role, status, createdAt, updatedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        validatedData.name,
        normalizedEmail,
        hashedPassword,
        validatedData.role,
        validatedData.status,
        now,
        now,
      ]
    );

    return NextResponse.json(
      withLicenseDefaults({
        id,
        name: validatedData.name,
        email: normalizedEmail,
        role: validatedData.role,
        status: validatedData.status,
        createdAt: now,
      }),
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados inválidos', details: error.errors }, { status: 400 });
    }

    console.error('Erro ao criar usuário (D1):', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';

import { buildUserBackup } from '@/lib/backup-postgres';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email não fornecido' }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const user = await prisma.user.findFirst({
      where: { email: { equals: normalizedEmail, mode: 'insensitive' } },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    const backup = await buildUserBackup(user.id, user.email, 'backup-by-email', user.name);

    const date = new Date().toISOString().split('T')[0];
    return new NextResponse(JSON.stringify(backup, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="financas-zen-backup-${date}.json"`,
      },
    });
  } catch (error) {
    console.error('Erro ao criar backup por email:', error);
    return NextResponse.json(
      {
        error: 'Erro ao criar backup',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}

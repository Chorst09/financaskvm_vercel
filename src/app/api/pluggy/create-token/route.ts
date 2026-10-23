import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/api-session';
import { createPluggyConnectToken } from '@/lib/pluggy';

export async function POST() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const token = await createPluggyConnectToken(user.id);

    return NextResponse.json(token, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error('Erro ao criar connect token Pluggy:', message);
    return NextResponse.json(
      { error: 'Erro ao criar token Pluggy', details: message },
      { status: 500 }
    );
  }
}

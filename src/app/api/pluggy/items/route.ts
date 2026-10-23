import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionUser } from '@/lib/api-session';
import { savePluggyItem, syncPluggyTransactions } from '@/lib/pluggy';

const pluggyItemSchema = z.object({
  itemId: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 });
    }

    const body = pluggyItemSchema.parse(await request.json());
    await savePluggyItem(user.id, body.itemId);

    const result = await syncPluggyTransactions({
      itemId: body.itemId,
      clientUserId: user.id,
    });

    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Dados invalidos', details: error.errors }, { status: 400 });
    }

    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error('Erro ao salvar item Pluggy:', message);
    return NextResponse.json(
      { error: 'Erro ao salvar conexao Pluggy', details: message },
      { status: 500 }
    );
  }
}

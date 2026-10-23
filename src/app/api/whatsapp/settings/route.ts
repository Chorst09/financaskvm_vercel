import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';

import { authOptions } from '@/lib/auth-unified';
import {
  getWhatsappSubscription,
  upsertWhatsappSubscription,
} from '@/lib/whatsapp';

const updateSchema = z.object({
  phone: z.string().min(8, 'Informe um telefone com DDD'),
  countryCode: z.string().optional().default('55'),
  optIn: z.boolean().optional().default(true),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const subscription = await getWhatsappSubscription(session.user.id);
    return NextResponse.json({
      subscription: subscription || { optIn: false },
    });
  } catch (error) {
    console.error('Erro ao buscar preferências do WhatsApp:', error);
    return NextResponse.json(
      { error: 'Erro interno ao buscar preferências' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const body = await request.json();
    const { phone, countryCode, optIn } = updateSchema.parse(body);

    const subscription = await upsertWhatsappSubscription({
      userId: session.user.id,
      phone,
      countryCode,
      optIn,
    });

    return NextResponse.json({
      success: true,
      subscription,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: error.flatten() },
        { status: 400 }
      );
    }

    console.error('Erro ao atualizar preferências do WhatsApp:', error);
    return NextResponse.json(
      { error: 'Erro interno ao salvar preferências' },
      { status: 500 }
    );
  }
}


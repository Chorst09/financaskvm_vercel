import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

import { authOptions } from '@/lib/auth-unified';
import {
  getWhatsappSubscription,
  markWhatsappNotified,
  sendWhatsAppText,
} from '@/lib/whatsapp';

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const subscription = await getWhatsappSubscription(session.user.id);

    if (!subscription?.optIn || !subscription.phone) {
      return NextResponse.json(
        { error: 'Ative o WhatsApp e informe um telefone antes de testar.' },
        { status: 400 }
      );
    }

    const message = [
      '✅ Teste de WhatsApp do Finanças Zen',
      '',
      'Se você recebeu esta mensagem, o envio está configurado corretamente.',
      'A partir daqui você receberá avisos de contas, cartões e manutenções.',
    ].join('\n');

    const result = await sendWhatsAppText(subscription.phone, message);

    if (!result.ok) {
      return NextResponse.json(
        { error: 'error' in result ? result.error : 'Falha ao enviar mensagem' },
        { status: 500 }
      );
    }

    await markWhatsappNotified(session.user.id);

    return NextResponse.json({
      success: true,
      preview: result.preview || false,
      messageId: 'messageId' in result ? result.messageId : undefined,
    });
  } catch (error) {
    console.error('Erro ao enviar teste de WhatsApp:', error);
    return NextResponse.json(
      { error: 'Erro interno ao enviar teste' },
      { status: 500 }
    );
  }
}
// @ts-nocheck

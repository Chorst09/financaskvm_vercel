import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createPixPayment } from '@/lib/mercadopago';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 401 }
      );
    }

    const { planId } = await request.json();

    if (!planId) {
      return NextResponse.json(
        { error: 'planId é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar se o plano existe
    const plan = await prisma.licensePlan.findUnique({
      where: { id: planId }
    });

    if (!plan) {
      return NextResponse.json(
        { error: 'Plano não encontrado' },
        { status: 404 }
      );
    }

    // Gerar ID único para o pedido
    const orderId = `pix_${session.user.id}_${planId}_${Date.now()}`;

    // Criar pagamento PIX no Mercado Pago
    const pixPayment = await createPixPayment(
      plan.price,
      session.user.email,
      `Licença ${plan.displayName} - Finanças Neon`,
      {
        userId: session.user.id!,
        userEmail: session.user.email,
        userName: session.user.name || 'Usuário',
        planId: plan.id,
        planName: plan.name,
        orderId,
      }
    );

    return NextResponse.json({
      paymentId: pixPayment.id,
      status: pixPayment.status,
      qrCode: pixPayment.point_of_interaction?.transaction_data?.qr_code,
      qrCodeBase64: pixPayment.point_of_interaction?.transaction_data?.qr_code_base64,
      ticketUrl: pixPayment.point_of_interaction?.transaction_data?.ticket_url,
      orderId,
      expirationDate: pixPayment.date_of_expiration,
    });

  } catch (error) {
    console.error('Erro ao criar pagamento PIX:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
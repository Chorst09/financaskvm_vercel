import { NextRequest, NextResponse } from 'next/server';
import { createPixPayment } from '@/lib/mercadopago';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { planId, userEmail } = await request.json();

    if (!planId || !userEmail) {
      return NextResponse.json(
        { error: 'planId e userEmail são obrigatórios' },
        { status: 400 }
      );
    }

    // Buscar o plano
    const plan = await prisma.licensePlan.findUnique({
      where: { id: planId },
    });

    if (!plan || !plan.isActive) {
      return NextResponse.json(
        { error: 'Plano não encontrado ou inativo' },
        { status: 404 }
      );
    }

    // Verificar se o usuário existe, se não existir, criar um temporário
    let user = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!user) {
      // Criar usuário temporário para o pagamento
      user = await prisma.user.create({
        data: {
          email: userEmail,
          name: userEmail.split('@')[0], // Nome temporário baseado no email
          status: 'pending',
          licenseStatus: 'inactive',
        },
      });
    }

    // Gerar ID único para o pedido
    const orderId = `pix_${Date.now()}_${user.id}`;

    // Criar pagamento PIX
    const pixPayment = await createPixPayment(
      plan.price,
      user.email,
      `${plan.displayName} - Finanças em Mãos`,
      {
        planId: plan.id,
        userId: user.id,
        userEmail: user.email,
        userName: user.name,
        orderId,
      }
    );

    return NextResponse.json({
      paymentId: pixPayment.id,
      qrCode: pixPayment.point_of_interaction?.transaction_data?.qr_code,
      qrCodeBase64: pixPayment.point_of_interaction?.transaction_data?.qr_code_base64,
      ticketUrl: pixPayment.point_of_interaction?.transaction_data?.ticket_url,
      orderId,
    });

  } catch (error) {
    console.error('Erro ao criar pagamento PIX:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { createPixPayment } from '@/lib/mercadopago';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  console.log('[API-PIX] Iniciando criação de pagamento PIX');
  
  try {
    const body = await request.json();
    console.log('[API-PIX] Body recebido:', body);
    
    const { planId, userEmail } = body;

    if (!planId || !userEmail) {
      console.error('[API-PIX] Parâmetros obrigatórios ausentes:', { planId, userEmail });
      return NextResponse.json(
        { error: 'planId e userEmail são obrigatórios' },
        { status: 400 }
      );
    }

    console.log('[API-PIX] Buscando plano:', planId);
    
    // Buscar o plano
    const plan = await prisma.licensePlan.findUnique({
      where: { id: planId },
    });

    if (!plan || !plan.isActive) {
      console.error('[API-PIX] Plano não encontrado ou inativo:', { plan });
      return NextResponse.json(
        { error: 'Plano não encontrado ou inativo' },
        { status: 404 }
      );
    }

    console.log('[API-PIX] Plano encontrado:', { id: plan.id, name: plan.displayName, price: plan.price });

    // Verificar se o usuário existe, se não existir, criar um temporário
    let user = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!user) {
      console.log('[API-PIX] Usuário não encontrado, criando temporário');
      // Criar usuário temporário para o pagamento
      user = await prisma.user.create({
        data: {
          email: userEmail,
          name: userEmail.split('@')[0], // Nome temporário baseado no email
          status: 'pending',
          licenseStatus: 'inactive',
        },
      });
      console.log('[API-PIX] Usuário temporário criado:', user.id);
    } else {
      console.log('[API-PIX] Usuário existente encontrado:', user.id);
    }

    // Gerar ID único para o pedido
    const orderId = `pix_${Date.now()}_${user.id}`;
    console.log('[API-PIX] Order ID gerado:', orderId);

    // Verificar configuração do Mercado Pago
    const mpToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    console.log('[API-PIX] MP Token configurado:', !!mpToken);
    
    if (!mpToken) {
      console.error('[API-PIX] MERCADOPAGO_ACCESS_TOKEN não configurado');
      return NextResponse.json(
        { error: 'Configuração de pagamento não disponível' },
        { status: 500 }
      );
    }

    // Criar pagamento PIX
    console.log('[API-PIX] Chamando createPixPayment');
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

    console.log('[API-PIX] Pagamento PIX criado:', pixPayment.id);

    const response = {
      paymentId: pixPayment.id,
      qrCode: pixPayment.point_of_interaction?.transaction_data?.qr_code,
      qrCodeBase64: pixPayment.point_of_interaction?.transaction_data?.qr_code_base64,
      ticketUrl: pixPayment.point_of_interaction?.transaction_data?.ticket_url,
      orderId,
    };

    console.log('[API-PIX] Resposta preparada:', { ...response, qrCode: response.qrCode ? 'presente' : 'ausente' });

    return NextResponse.json(response);

  } catch (error) {
    console.error('[API-PIX] Erro ao criar pagamento PIX:', error);
    
    if (error instanceof Error) {
      console.error('[API-PIX] Stack trace:', error.stack);
      return NextResponse.json(
        { error: `Erro interno: ${error.message}` },
        { status: 500 }
      );
    }
    
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
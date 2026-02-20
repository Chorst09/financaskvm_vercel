import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createPixPayment } from '@/lib/mercadopago';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  console.log('[API-PIX] Iniciando criação de pagamento PIX');
  
  try {
    const body = await request.json();
    console.log('[API-PIX] Body recebido:', body);
    
    const { planId, userEmail } = body;

    if (!planId) {
      console.error('[API-PIX] Parâmetro planId ausente');
      return NextResponse.json(
        { error: 'planId é obrigatório' },
        { status: 400 }
      );
    }

    const session = await getServerSession(authOptions);
    const sessionEmail = session?.user?.email?.trim().toLowerCase() || '';
    const bodyEmail = typeof userEmail === 'string' ? userEmail.trim().toLowerCase() : '';
    const resolvedEmail = bodyEmail || sessionEmail;

    if (!resolvedEmail) {
      console.error('[API-PIX] Email não informado e sessão não autenticada');
      return NextResponse.json(
        { error: 'userEmail é obrigatório para checkout público' },
        { status: 400 }
      );
    }

    if (bodyEmail && sessionEmail && bodyEmail !== sessionEmail) {
      console.error('[API-PIX] Email do body difere da sessão autenticada', { bodyEmail, sessionEmail });
      return NextResponse.json(
        { error: 'Email informado não corresponde ao usuário autenticado' },
        { status: 403 }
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

    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { email: resolvedEmail },
    });

    if (!user) {
      console.error('[API-PIX] Usuário não encontrado para geração de PIX');
      return NextResponse.json(
        { error: 'Usuário não encontrado. Faça o cadastro antes de pagar.' },
        { status: 404 }
      );
    }

    if (user.status === 'rejected' || user.status === 'suspended') {
      console.error('[API-PIX] Usuário com status bloqueado tentou gerar PIX:', { userId: user.id, status: user.status });
      return NextResponse.json(
        { error: 'Conta bloqueada. Entre em contato com o suporte.' },
        { status: 403 }
      );
    }

    console.log('[API-PIX] Usuário existente encontrado:', user.id);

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
      `${plan.displayName} - Finanças Zen`,
      {
        planId: plan.id,
        userId: user.id,
        userEmail: user.email,
        userName: user.name || user.email,
        orderId,
        source: 'public-signup-checkout',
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

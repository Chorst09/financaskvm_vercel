import { NextRequest, NextResponse } from 'next/server';
import { createPaymentPreference } from '@/lib/mercadopago';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  console.log('[API-PAYMENT] Iniciando criação de intenção de pagamento público');
  
  try {
    const body = await request.json();
    console.log('[API-PAYMENT] Body recebido:', body);
    
    const { planId, userEmail } = body;
    const normalizedEmail = typeof userEmail === 'string' ? userEmail.trim().toLowerCase() : '';

    if (!planId || !normalizedEmail) {
      console.error('[API-PAYMENT] Parâmetros obrigatórios ausentes:', { planId, userEmail: normalizedEmail });
      return NextResponse.json(
        { error: 'planId e userEmail são obrigatórios' },
        { status: 400 }
      );
    }

    console.log('[API-PAYMENT] Buscando plano:', planId);

    // Buscar o plano
    const plan = await prisma.licensePlan.findUnique({
      where: { id: planId },
    });

    if (!plan || !plan.isActive) {
      console.error('[API-PAYMENT] Plano não encontrado ou inativo:', { plan });
      return NextResponse.json(
        { error: 'Plano não encontrado ou inativo' },
        { status: 404 }
      );
    }

    console.log('[API-PAYMENT] Plano encontrado:', { id: plan.id, name: plan.displayName, price: plan.price });

    // Checkout público exige conta previamente cadastrada
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      console.error('[API-PAYMENT] Usuário não encontrado para checkout público');
      return NextResponse.json(
        { error: 'Usuário não encontrado. Faça o cadastro antes de pagar.' },
        { status: 404 }
      );
    }

    if (user.status === 'rejected' || user.status === 'suspended') {
      console.error('[API-PAYMENT] Usuário com status bloqueado tentou pagar:', { userId: user.id, status: user.status });
      return NextResponse.json(
        { error: 'Conta bloqueada. Entre em contato com o suporte.' },
        { status: 403 }
      );
    }

    console.log('[API-PAYMENT] Usuário existente encontrado:', user.id);

    // Gerar ID único para o pedido
    const orderId = `order_${Date.now()}_${user.id}`;
    console.log('[API-PAYMENT] Order ID gerado:', orderId);

    // Verificar configuração do Mercado Pago
    const mpToken = process.env.MERCADOPAGO_ACCESS_TOKEN;
    const mpPublicKey = process.env.NEXT_PUBLIC_MERCADOPAGO_PUBLIC_KEY;
    console.log('[API-PAYMENT] MP Token configurado:', !!mpToken);
    console.log('[API-PAYMENT] MP Public Key configurado:', !!mpPublicKey);
    
    if (!mpToken) {
      console.error('[API-PAYMENT] MERCADOPAGO_ACCESS_TOKEN não configurado');
      return NextResponse.json(
        { error: 'Configuração de pagamento não disponível' },
        { status: 500 }
      );
    }

    // Criar preferência de pagamento
    console.log('[API-PAYMENT] Chamando createPaymentPreference');
    const preference = await createPaymentPreference(
      `${plan.displayName} - Finanças Zen`,
      plan.price,
      1,
      {
        planId: plan.id,
        userId: user.id,
        userEmail: user.email,
        userName: user.name || user.email,
        orderId,
        source: 'public-signup-checkout',
      }
    );

    console.log('[API-PAYMENT] Preferência criada:', preference.id);

    const response = {
      initPoint: preference.init_point,
      sandboxInitPoint: preference.sandbox_init_point,
      orderId,
      publicKey: mpPublicKey,
    };

    console.log('[API-PAYMENT] Resposta preparada:', { ...response, initPoint: response.initPoint ? 'presente' : 'ausente' });

    return NextResponse.json(response);

  } catch (error) {
    console.error('[API-PAYMENT] Erro ao criar intenção de pagamento público:', error);
    
    if (error instanceof Error) {
      console.error('[API-PAYMENT] Stack trace:', error.stack);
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

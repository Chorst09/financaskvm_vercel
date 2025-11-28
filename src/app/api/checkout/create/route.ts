import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Esta API cria uma sessão de checkout
// Integre com seu gateway de pagamento preferido:
// - Stripe: https://stripe.com/docs/payments/checkout
// - Mercado Pago: https://www.mercadopago.com.br/developers/pt/docs/checkout-pro
// - PagSeguro: https://dev.pagseguro.uol.com.br/

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    const { planId } = await request.json();

    // Buscar o plano
    const plan = await prisma.licensePlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    const userId = (session.user as any).id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });

    // EXEMPLO COM STRIPE
    // Descomente e configure quando tiver a chave do Stripe
    /*
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    
    const checkoutSession = await stripe.checkout.sessions.create({
      customer_email: user?.email,
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'brl',
            product_data: {
              name: plan.displayName,
              description: `Licença ${plan.displayName} - Finanças Zen`,
            },
            unit_amount: Math.round(plan.price * 100), // Stripe usa centavos
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXTAUTH_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXTAUTH_URL}/license-expired`,
      metadata: {
        userId,
        planId,
      },
    });

    return NextResponse.json({ 
      checkoutUrl: checkoutSession.url,
      sessionId: checkoutSession.id,
    });
    */

    // EXEMPLO COM MERCADO PAGO
    // Descomente e configure quando tiver o access token
    /*
    const mercadopago = require('mercadopago');
    mercadopago.configure({
      access_token: process.env.MERCADOPAGO_ACCESS_TOKEN,
    });

    const preference = {
      items: [
        {
          title: plan.displayName,
          description: `Licença ${plan.displayName} - Finanças Zen`,
          unit_price: plan.price,
          quantity: 1,
        },
      ],
      payer: {
        email: user?.email,
        name: user?.name,
      },
      back_urls: {
        success: `${process.env.NEXTAUTH_URL}/checkout/success`,
        failure: `${process.env.NEXTAUTH_URL}/checkout/failure`,
        pending: `${process.env.NEXTAUTH_URL}/checkout/pending`,
      },
      auto_return: 'approved',
      external_reference: `${userId}|${planId}`,
      notification_url: `${process.env.NEXTAUTH_URL}/api/webhooks/mercadopago`,
    };

    const response = await mercadopago.preferences.create(preference);

    return NextResponse.json({ 
      checkoutUrl: response.body.init_point,
      preferenceId: response.body.id,
    });
    */

    // POR ENQUANTO: Retorna informações para pagamento manual
    return NextResponse.json({
      message: 'Checkout manual',
      plan: {
        name: plan.displayName,
        price: plan.price,
        duration: plan.durationDays,
      },
      paymentInstructions: {
        method: 'PIX',
        key: 'seu-email@exemplo.com', // Configure sua chave PIX
        amount: plan.price,
        description: `Licença ${plan.displayName} - Finanças Zen`,
      },
      nextSteps: [
        '1. Faça o pagamento via PIX',
        '2. Envie o comprovante para suporte@financaszen.com',
        '3. Aguarde a confirmação (até 24h)',
        '4. Sua licença será ativada automaticamente',
      ],
    });
  } catch (error) {
    console.error('Erro ao criar checkout:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

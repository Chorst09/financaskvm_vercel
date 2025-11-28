import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { randomBytes } from 'crypto';
import { sendEmail, getNewLicenseEmailTemplate } from '@/lib/email';

// Gerar chave de licença única
function generateLicenseKey(): string {
  const prefix = 'FZ';
  const random = randomBytes(8).toString('hex').toUpperCase();
  return `${prefix}-${random.slice(0, 4)}-${random.slice(4, 8)}-${random.slice(8, 12)}`;
}

// Webhook para processar pagamentos aprovados
// Configure este endpoint no seu gateway de pagamento

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // EXEMPLO COM STRIPE
    // Descomente quando configurar o Stripe
    /*
    const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
    const sig = request.headers.get('stripe-signature');
    
    let event;
    try {
      event = stripe.webhooks.constructEvent(
        await request.text(),
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 });
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const { userId, planId } = session.metadata;

      await createLicense(userId, planId, session.amount_total / 100);
    }
    */

    // EXEMPLO COM MERCADO PAGO
    // Descomente quando configurar o Mercado Pago
    /*
    if (body.type === 'payment') {
      const mercadopago = require('mercadopago');
      mercadopago.configure({
        access_token: process.env.MERCADOPAGO_ACCESS_TOKEN,
      });

      const payment = await mercadopago.payment.get(body.data.id);
      
      if (payment.body.status === 'approved') {
        const [userId, planId] = payment.body.external_reference.split('|');
        await createLicense(userId, planId, payment.body.transaction_amount);
      }
    }
    */

    // POR ENQUANTO: Endpoint de teste
    // Remova em produção!
    if (body.action === 'test_payment') {
      const { userId, planId, amount } = body;
      await createLicense(userId, planId, amount);
      return NextResponse.json({ success: true, message: 'Licença criada (teste)' });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Erro no webhook:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

async function createLicense(userId: string, planId: string, amount: number) {
  try {
    // Buscar o plano
    const plan = await prisma.licensePlan.findUnique({
      where: { id: planId },
    });

    if (!plan) {
      throw new Error('Plano não encontrado');
    }

    // Calcular data de expiração
    const startDate = new Date();
    const expiryDate = new Date(startDate.getTime() + plan.durationDays * 24 * 60 * 60 * 1000);

    // Criar licença
    const license = await prisma.license.create({
      data: {
        userId,
        planId,
        licenseKey: generateLicenseKey(),
        startDate,
        expiryDate,
        paymentAmount: amount,
        paymentStatus: 'paid',
        paymentDate: new Date(),
        notes: 'Pagamento processado automaticamente',
      },
    });

    // Atualizar status do usuário
    await prisma.user.update({
      where: { id: userId },
      data: {
        licenseStatus: 'active',
        licenseExpiry: expiryDate,
        status: 'active', // Aprovar automaticamente
      },
    });

    // Buscar dados do usuário para enviar email
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, name: true },
    });

    // Enviar email de confirmação
    if (user) {
      await sendEmail({
        to: user.email,
        subject: '🎉 Sua licença foi ativada!',
        html: getNewLicenseEmailTemplate(
          user.name || 'Usuário',
          license.licenseKey,
          expiryDate
        ),
      });
    }

    console.log('✅ Licença criada automaticamente:', license.licenseKey);
    return license;
  } catch (error) {
    console.error('❌ Erro ao criar licença:', error);
    throw error;
  }
}

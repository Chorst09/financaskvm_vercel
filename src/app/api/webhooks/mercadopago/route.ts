import { NextRequest, NextResponse } from 'next/server';
import { getPaymentInfo, verifyMercadoPagoWebhook, isPaymentApproved } from '@/lib/mercadopago';
import { prisma } from '@/lib/prisma';
import { addDays } from 'date-fns';

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const data = JSON.parse(body);
    
    // Headers do Mercado Pago para validação
    const xSignature = request.headers.get('x-signature') || '';
    const xRequestId = request.headers.get('x-request-id') || '';
    
    console.log('Webhook recebido:', { data, xSignature, xRequestId });

    // Verificar se é uma notificação de pagamento
    if (data.type !== 'payment') {
      console.log('Tipo de notificação não é payment:', data.type);
      return NextResponse.json({ status: 'ignored' });
    }

    // Buscar informações completas do pagamento
    const paymentInfo = await getPaymentInfo(data.data.id);
    
    if (!paymentInfo) {
      console.error('Pagamento não encontrado:', data.data.id);
      return NextResponse.json({ error: 'Pagamento não encontrado' }, { status: 404 });
    }

    console.log('Informações do pagamento:', {
      id: paymentInfo.id,
      status: paymentInfo.status,
      external_reference: paymentInfo.external_reference,
      transaction_amount: paymentInfo.transaction_amount,
    });

    // Extrair informações do metadata
    const metadata = paymentInfo.metadata || {};
    const userId = metadata.userId || metadata.user_id;
    const planId = metadata.planId || metadata.plan_id;
    
    if (!userId || !planId) {
      console.error('Metadata incompleto:', { userId, planId, metadata });
      return NextResponse.json({ error: 'Metadata incompleto' }, { status: 400 });
    }

    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      console.error('Usuário não encontrado:', userId);
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 });
    }

    // Verificar se o plano existe
    const plan = await prisma.licensePlan.findUnique({
      where: { id: planId }
    });

    if (!plan) {
      console.error('Plano não encontrado:', planId);
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    // Processar baseado no status do pagamento
    if (isPaymentApproved(paymentInfo.status)) {
      console.log('Pagamento aprovado, criando licença...');
      
      // Calcular data de expiração
      const startDate = new Date();
      const expiryDate = addDays(startDate, plan.durationDays);
      
      // Gerar chave única da licença
      const licenseKey = `LIC_${userId.substring(0, 8)}_${planId.substring(0, 8)}_${Date.now()}`;

      try {
        // Criar licença no banco de dados
        const license = await prisma.license.create({
          data: {
            userId,
            planId,
            licenseKey,
            status: 'active',
            startDate,
            expiryDate,
            paymentStatus: 'paid',
            paymentAmount: paymentInfo.transaction_amount,
            paymentDate: new Date(paymentInfo.date_approved || paymentInfo.date_created),
            notes: `Pagamento MP: ${paymentInfo.id}`,
          }
        });

        // Atualizar status do usuário
        await prisma.user.update({
          where: { id: userId },
          data: {
            licenseStatus: 'active',
            licenseExpiry: expiryDate,
          }
        });

        console.log('Licença criada com sucesso:', {
          licenseId: license.id,
          licenseKey: license.licenseKey,
          userId,
          planId,
        });

        // Enviar notificação para o admin
        try {
          const { sendAdminPaymentNotification } = await import('@/lib/email');
          await sendAdminPaymentNotification(
            user.name || user.email,
            user.email,
            plan.displayName,
            paymentInfo.transaction_amount,
            paymentInfo.id.toString(),
            license.licenseKey,
            license.expiryDate
          );
          console.log('✅ Notificação de pagamento enviada para o admin');
        } catch (emailError) {
          console.error('❌ Erro ao enviar notificação para o admin:', emailError);
          // Não falhar o webhook por causa do email
        }

      } catch (dbError) {
        console.error('Erro ao criar licença no banco:', dbError);
        return NextResponse.json({ error: 'Erro ao processar licença' }, { status: 500 });
      }

    } else if (paymentInfo.status === 'rejected' || paymentInfo.status === 'cancelled') {
      console.log('Pagamento rejeitado/cancelado:', paymentInfo.status);
      
      // TODO: Notificar usuário sobre falha no pagamento
      // await sendPaymentFailureEmail(user.email, paymentInfo);
      
    } else {
      console.log('Status de pagamento pendente:', paymentInfo.status);
      
      // TODO: Notificar usuário sobre pagamento pendente
      // await sendPaymentPendingEmail(user.email, paymentInfo);
    }

    return NextResponse.json({ 
      status: 'processed',
      paymentId: paymentInfo.id,
      paymentStatus: paymentInfo.status 
    });

  } catch (error) {
    console.error('Erro no webhook do Mercado Pago:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}

// Permitir apenas POST
export async function GET() {
  return NextResponse.json({ error: 'Método não permitido' }, { status: 405 });
}
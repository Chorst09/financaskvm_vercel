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

    // Extrair informações do metadata ou external_reference
    const metadata = paymentInfo.metadata || {};
    let userId = metadata.userId || metadata.user_id;
    let planId = metadata.planId || metadata.plan_id;
    
    // Se não tiver metadata, tentar buscar pela licença usando external_reference
    if ((!userId || !planId) && paymentInfo.external_reference) {
      console.log('Buscando licença pelo external_reference:', paymentInfo.external_reference);
      const license = await prisma.license.findUnique({
        where: { id: paymentInfo.external_reference },
        include: { user: true, plan: true }
      });
      
      if (license) {
        userId = license.userId;
        planId = license.planId;
        console.log('Licença encontrada:', { userId, planId });
      }
    }
    
    if (!userId || !planId) {
      console.error('Metadata incompleto:', { userId, planId, metadata, external_reference: paymentInfo.external_reference });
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
      console.log('Pagamento aprovado, ativando licença...');
      
      // Calcular data de expiração
      const startDate = new Date();
      const expiryDate = addDays(startDate, plan.durationDays);
      
      // Gerar chave única da licença
      const licenseKey = `LIC_${userId.substring(0, 8)}_${planId.substring(0, 8)}_${Date.now()}`;

      try {
        // Verificar se já existe uma licença pendente
        const existingLicense = await prisma.license.findFirst({
          where: {
            userId,
            planId,
            status: 'pending'
          }
        });

        let license;
        
        if (existingLicense) {
          // Atualizar licença existente
          console.log('Atualizando licença pendente:', existingLicense.id);
          license = await prisma.license.update({
            where: { id: existingLicense.id },
            data: {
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
        } else {
          // Criar nova licença
          console.log('Criando nova licença');
          license = await prisma.license.create({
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
        }

        // Atualizar status do usuário para ATIVO e APROVADO
        await prisma.user.update({
          where: { id: userId },
          data: {
            status: 'active', // Aprovar automaticamente
            licenseStatus: 'active',
            licenseExpiry: expiryDate,
          }
        });

        console.log('✅ Licença ativada e usuário aprovado automaticamente:', {
          licenseId: license.id,
          licenseKey: license.licenseKey,
          userId,
          planId,
          userStatus: 'active',
        });

        // Enviar email de boas-vindas para o usuário
        try {
          const { sendEmail, getNewLicenseEmailTemplate } = await import('@/lib/email');
          await sendEmail({
            to: user.email,
            subject: '🎉 Pagamento Aprovado - Acesso Liberado!',
            html: getNewLicenseEmailTemplate(
              user.name || user.email,
              license.licenseKey,
              license.expiryDate
            ),
          });
          console.log('✅ Email de confirmação enviado para o usuário');
        } catch (emailError) {
          console.error('❌ Erro ao enviar email para o usuário:', emailError);
        }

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
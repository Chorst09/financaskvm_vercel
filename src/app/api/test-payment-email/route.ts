import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { sendAdminPaymentNotification } from '@/lib/email';

// Endpoint de teste para verificar o envio de email de pagamento
export async function POST(request: NextRequest) {
  try {
    // Verificar se é admin
    const session = await getServerSession(authOptions);
    
    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado - apenas admins' }, { status: 403 });
    }

    console.log('🧪 Testando envio de email de pagamento...');

    // Dados de teste
    const testData = {
      userName: 'João Silva (TESTE)',
      userEmail: 'joao.teste@email.com',
      planName: '12 Meses (TESTE)',
      paymentAmount: 299.90,
      paymentId: 'TEST_' + Date.now(),
      licenseKey: 'LIC_TEST_' + Date.now(),
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 ano
    };

    // Tentar enviar o email
    await sendAdminPaymentNotification(
      testData.userName,
      testData.userEmail,
      testData.planName,
      testData.paymentAmount,
      testData.paymentId,
      testData.licenseKey,
      testData.expiryDate
    );

    console.log('✅ Email de teste enviado com sucesso!');

    return NextResponse.json({
      success: true,
      message: 'Email de teste enviado com sucesso para chorstconsult@gmail.com',
      testData
    });

  } catch (error) {
    console.error('❌ Erro no teste de email:', error);
    return NextResponse.json({
      error: 'Erro ao enviar email de teste',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Endpoint de teste para email de pagamento',
    usage: 'POST /api/test-payment-email (apenas para admins)',
    description: 'Envia um email de teste para chorstconsult@gmail.com simulando um pagamento aprovado'
  });
}
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { testType, planId, userEmail } = await request.json();

    // Usar um plano padrão se não fornecido
    const defaultPlanId = 'cmix2oshp0000kip69vlwpmgs';
    const defaultEmail = 'test@example.com';

    const finalPlanId = planId || defaultPlanId;
    const finalEmail = userEmail || defaultEmail;

    console.log(`[DEBUG] Testando ${testType} com:`, { finalPlanId, finalEmail });

    if (testType === 'pix') {
      // Testar API PIX
      const pixResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/payments/create-pix`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          planId: finalPlanId,
          userEmail: finalEmail,
        }),
      });

      const pixData = await pixResponse.json();

      return NextResponse.json({
        testType: 'pix',
        status: pixResponse.status,
        ok: pixResponse.ok,
        data: pixData,
        timestamp: new Date().toISOString()
      });

    } else if (testType === 'payment') {
      // Testar API Payment
      const paymentResponse = await fetch(`${process.env.NEXTAUTH_URL}/api/payments/create-public-intent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          planId: finalPlanId,
          userEmail: finalEmail,
        }),
      });

      const paymentData = await paymentResponse.json();

      return NextResponse.json({
        testType: 'payment',
        status: paymentResponse.status,
        ok: paymentResponse.ok,
        data: paymentData,
        timestamp: new Date().toISOString()
      });

    } else {
      return NextResponse.json(
        { error: 'testType deve ser "pix" ou "payment"' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Erro no teste de pagamento:', error);
    return NextResponse.json(
      { 
        error: 'Erro interno do servidor',
        details: error instanceof Error ? error.message : 'unknown',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { getPaymentInfo, isPaymentApproved, isPaymentPending, isPaymentRejected } from '@/lib/mercadopago';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ paymentId: string }> }
) {
  try {
    const { paymentId } = await context.params;

    if (!paymentId) {
      return NextResponse.json({ error: 'paymentId é obrigatório' }, { status: 400 });
    }

    const payment = await getPaymentInfo(paymentId);
    const status = String(payment?.status || 'unknown');

    return NextResponse.json({
      paymentId: String(payment?.id || paymentId),
      status,
      statusDetail: payment?.status_detail || null,
      isApproved: isPaymentApproved(status),
      isPending: isPaymentPending(status),
      isRejected: isPaymentRejected(status),
    });
  } catch (error) {
    console.error('Erro ao consultar status do pagamento:', error);
    return NextResponse.json({ error: 'Erro ao consultar status do pagamento' }, { status: 500 });
  }
}

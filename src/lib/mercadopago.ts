import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';
import crypto from 'crypto';

// Verificar se as variáveis estão definidas (não quebrar o build se não estiverem)
const accessToken = process.env.MERCADOPAGO_ACCESS_TOKEN;

if (!accessToken) {
  console.warn('MERCADOPAGO_ACCESS_TOKEN não está definido. Funcionalidades de pagamento não estarão disponíveis.');
}

// Configurar cliente do Mercado Pago (apenas se o token estiver disponível)
let client: MercadoPagoConfig | null = null;
let preference: Preference | null = null;
let payment: Payment | null = null;

if (accessToken) {
  client = new MercadoPagoConfig({
    accessToken: accessToken,
    options: {
      timeout: 5000,
    }
  });
  
  preference = new Preference(client);
  payment = new Payment(client);
}

export { preference, payment };

// Configurações para o Brasil
export const MERCADOPAGO_CONFIG = {
  currency: 'BRL',
  country: 'BR',
  locale: 'pt-BR',
  paymentMethods: {
    excluded_payment_methods: [], // Não excluir nenhum método
    excluded_payment_types: [], // Não excluir nenhum tipo
    installments: 12, // Até 12 parcelas
  },
};

// Função para criar preferência de pagamento
export async function createPaymentPreference(
  title: string,
  amount: number,
  quantity: number = 1,
  metadata?: Record<string, any>
) {
  console.log('[MP] Iniciando criação de preferência de pagamento');
  console.log('[MP] Parâmetros:', { title, amount, quantity, metadata });
  
  if (!preference) {
    console.error('[MP] Preference client não está configurado');
    throw new Error('Mercado Pago não configurado - preference client não disponível');
  }

  try {
    // Determinar URL base correta para produção
    let baseUrl = process.env.NEXTAUTH_URL;
    
    // Verificar se estamos em produção no Vercel
    const isProduction = process.env.NODE_ENV === 'production';
    const isVercel = process.env.VERCEL === '1';
    
    if (isProduction && isVercel) {
      // Em produção no Vercel, sempre usar a URL de produção
      baseUrl = 'https://financas-neon.vercel.app';
    } else if (!baseUrl || baseUrl.includes('localhost')) {
      // Fallback para desenvolvimento ou se NEXTAUTH_URL não estiver definida
      baseUrl = isProduction ? 'https://financas-neon.vercel.app' : 'http://localhost:3003';
    }
    
    // Limpar quebras de linha e espaços extras
    baseUrl = baseUrl.trim();
    
    console.log('[MP] Ambiente:', { NODE_ENV: process.env.NODE_ENV, VERCEL: process.env.VERCEL });
    console.log('[MP] Base URL determinada:', baseUrl);
    console.log('[MP] NEXTAUTH_URL original:', process.env.NEXTAUTH_URL);
    
    // Validar se a URL base está no formato correto
    if (!baseUrl.startsWith('http://') && !baseUrl.startsWith('https://')) {
      throw new Error(`URL base inválida: ${baseUrl}. Deve começar com http:// ou https://`);
    }

    // Construir URLs de retorno
    const backUrls = {
      success: `${baseUrl}/checkout-result/success`,
      failure: `${baseUrl}/checkout-result/failure`,
      pending: `${baseUrl}/checkout-result/pending`,
    };
    
    const notificationUrl = `${baseUrl}/api/webhooks/mercadopago`;
    
    console.log('[MP] URLs de retorno:', backUrls);
    console.log('[MP] URL de notificação:', notificationUrl);

    const preferenceData = {
      items: [
        {
          id: metadata?.planId || 'license',
          title,
          quantity,
          unit_price: amount,
          currency_id: 'BRL',
        }
      ],
      payer: {
        email: metadata?.userEmail,
        name: metadata?.userName || 'Cliente',
      },
      payment_methods: {
        excluded_payment_methods: [],
        excluded_payment_types: [],
        installments: 12,
      },
      back_urls: backUrls,
      notification_url: notificationUrl,
      external_reference: metadata?.orderId || `order_${Date.now()}`,
      metadata: {
        ...metadata,
        expectedAmount: amount,
        expectedCurrency: 'BRL',
        created_at: new Date().toISOString(),
      },
    };

    console.log('[MP] Dados da preferência:', JSON.stringify(preferenceData, null, 2));

    const result = await preference.create({ body: preferenceData });
    console.log('[MP] Preferência criada com sucesso:', result.id);
    return result;
  } catch (error) {
    console.error('[MP] Erro ao criar preferência de pagamento:', error);
    if (error instanceof Error) {
      console.error('[MP] Stack trace:', error.stack);
    }
    throw error;
  }
}

// Função para buscar informações de um pagamento
export async function getPaymentInfo(paymentId: string) {
  if (!payment) {
    throw new Error('Mercado Pago não configurado - payment client não disponível');
  }

  try {
    const result = await payment.get({ id: paymentId });
    return result;
  } catch (error) {
    console.error('Erro ao buscar informações do pagamento:', error);
    throw error;
  }
}

// Função para criar pagamento direto (Checkout API)
export async function createDirectPayment(
  token: string,
  amount: number,
  installments: number,
  payerInfo: {
    email: string;
    firstName: string;
    lastName: string;
    identification: {
      type: string;
      number: string;
    };
  },
  metadata?: Record<string, any>
) {
  if (!payment) {
    throw new Error('Mercado Pago não configurado - payment client não disponível');
  }

  try {
    const paymentData = {
      transaction_amount: amount,
      token,
      installments,
      payment_method_id: metadata?.paymentMethodId || 'visa',
      payer: {
        email: payerInfo.email,
        first_name: payerInfo.firstName,
        last_name: payerInfo.lastName,
        identification: {
          type: payerInfo.identification.type,
          number: payerInfo.identification.number,
        },
      },
      external_reference: metadata?.orderId || `order_${Date.now()}`,
      metadata: {
        ...metadata,
        created_at: new Date().toISOString(),
      },
    };

    const result = await payment.create({ body: paymentData });
    return result;
  } catch (error) {
    console.error('Erro ao criar pagamento direto:', error);
    throw error;
  }
}

// Função para criar pagamento PIX
export async function createPixPayment(
  amount: number,
  payerEmail: string,
  description: string,
  metadata?: Record<string, any>
) {
  console.log('[MP-PIX] Iniciando criação de pagamento PIX');
  console.log('[MP-PIX] Parâmetros:', { amount, payerEmail, description, metadata });
  
  if (!payment) {
    console.error('[MP-PIX] Payment client não está configurado');
    throw new Error('Mercado Pago não configurado - payment client não disponível');
  }

  try {
    const paymentData = {
      transaction_amount: amount,
      description,
      payment_method_id: 'pix',
      payer: {
        email: payerEmail,
        first_name: metadata?.userName?.split(' ')[0] || 'Cliente',
        last_name: metadata?.userName?.split(' ').slice(1).join(' ') || 'Mercado Pago',
      },
      external_reference: metadata?.orderId || `order_${Date.now()}`,
      metadata: {
        ...metadata,
        created_at: new Date().toISOString(),
      },
    };

    console.log('[MP-PIX] Dados do pagamento:', JSON.stringify(paymentData, null, 2));

    const result = await payment.create({ body: paymentData });
    console.log('[MP-PIX] Pagamento PIX criado com sucesso:', result.id);
    return result;
  } catch (error) {
    console.error('[MP-PIX] Erro ao criar pagamento PIX:', error);
    if (error instanceof Error) {
      console.error('[MP-PIX] Stack trace:', error.stack);
    }
    throw error;
  }
}

// Função para verificar webhook do Mercado Pago
export function verifyMercadoPagoWebhook(
  xSignature: string,
  xRequestId: string,
  dataId: string,
  secret: string
): boolean {
  try {
    if (!xSignature || !xRequestId || !dataId || !secret) {
      return false;
    }

    // Exemplo de header: "ts=1711111111,v1=abcdef123456..."
    const parsedHeader = xSignature
      .split(',')
      .map((part) => part.trim())
      .reduce<Record<string, string>>((acc, part) => {
        const [key, value] = part.split('=');
        if (key && value) {
          acc[key] = value;
        }
        return acc;
      }, {});

    const ts = parsedHeader.ts;
    const receivedSignature = parsedHeader.v1;

    if (!ts || !receivedSignature) {
      return false;
    }

    // Formato oficial do manifest para webhooks do Mercado Pago
    const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(manifest)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const receivedBuffer = Buffer.from(receivedSignature, 'utf8');

    if (expectedBuffer.length !== receivedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
  } catch (error) {
    console.error('Erro ao verificar webhook do Mercado Pago:', error);
    return false;
  }
}

// Função para formatar valor para exibição
export function formatCurrency(amount: number, currency: string = 'BRL'): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency,
  }).format(amount);
}

// Função para validar status de pagamento
export function isPaymentApproved(status: string): boolean {
  return status === 'approved';
}

export function isPaymentPending(status: string): boolean {
  return ['pending', 'in_process', 'in_mediation'].includes(status);
}

export function isPaymentRejected(status: string): boolean {
  return ['rejected', 'cancelled'].includes(status);
}

// Tipos para TypeScript
export interface PaymentStatus {
  id: string;
  status: string;
  status_detail: string;
  external_reference: string;
  transaction_amount: number;
  date_created: string;
  date_approved?: string;
  payer: {
    email: string;
    identification?: {
      type: string;
      number: string;
    };
  };
  payment_method_id: string;
  payment_type_id: string;
  metadata?: Record<string, any>;
}

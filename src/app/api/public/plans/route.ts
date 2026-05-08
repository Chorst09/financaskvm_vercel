import { NextResponse } from 'next/server';

// Planos de fallback para quando o banco não estiver disponível
const FALLBACK_PLANS = [
  {
    id: '1',
    name: 'monthly',
    displayName: 'Mensal',
    durationDays: 30,
    price: 29.90,
    features: [
      'Controle completo de finanças',
      'Relatórios detalhados',
      'Suporte por email',
      'Backup automático'
    ],
    isActive: true
  },
  {
    id: '2',
    name: 'quarterly',
    displayName: 'Trimestral',
    durationDays: 90,
    price: 79.90,
    features: [
      'Controle completo de finanças',
      'Relatórios detalhados',
      'Suporte prioritário',
      'Backup automático',
      'Análises avançadas'
    ],
    isActive: true
  },
  {
    id: '3',
    name: 'annual',
    displayName: 'Anual',
    durationDays: 365,
    price: 299.90,
    features: [
      'Controle completo de finanças',
      'Relatórios detalhados',
      'Suporte prioritário 24/7',
      'Backup automático',
      'Análises avançadas',
      'Consultoria financeira'
    ],
    isActive: true
  }
];

export async function GET() {
  try {
    // Por enquanto, sempre usar planos de fallback para garantir funcionamento
    const plans = FALLBACK_PLANS;

    const response = NextResponse.json(plans);
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type');

    return response;
  } catch (error) {
    console.error('Erro ao buscar planos públicos:', error);
    
    // Em caso de erro, retornar planos de fallback
    const response = NextResponse.json(FALLBACK_PLANS);
    response.headers.set('Access-Control-Allow-Origin', '*');
    return response;
  }
}

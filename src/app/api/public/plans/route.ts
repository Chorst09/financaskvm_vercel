import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const FALLBACK_PLANS = [
  {
    id: '1',
    name: 'monthly',
    displayName: 'Mensal',
    durationDays: 30,
    price: 29.90,
    features: ['Controle completo de finanças', 'Relatórios detalhados', 'Suporte por email', 'Backup automático'],
    isActive: true
  },
  {
    id: '2',
    name: 'quarterly',
    displayName: 'Trimestral',
    durationDays: 90,
    price: 79.90,
    features: ['Controle completo de finanças', 'Relatórios detalhados', 'Suporte prioritário', 'Backup automático', 'Análises avançadas'],
    isActive: true
  },
  {
    id: '3',
    name: 'annual',
    displayName: 'Anual',
    durationDays: 365,
    price: 299.90,
    features: ['Controle completo de finanças', 'Relatórios detalhados', 'Suporte prioritário 24/7', 'Backup automático', 'Análises avançadas', 'Consultoria financeira'],
    isActive: true
  }
];

export async function GET() {
  try {
    const plans = await prisma.licensePlan.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' },
    });

    // O plano Teste não faz mais parte da oferta pública.
    // Preservar seu registro mantém o histórico das licenças existentes.
    const result = (plans.length > 0 ? plans : FALLBACK_PLANS).filter(
      (plan) => plan.displayName.trim().toLocaleLowerCase('pt-BR') !== 'teste'
    );

    const response = NextResponse.json(result);
    response.headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    response.headers.set('Access-Control-Allow-Origin', '*');
    return response;
  } catch (error) {
    console.error('Erro ao buscar planos públicos:', error);
    const response = NextResponse.json(FALLBACK_PLANS);
    response.headers.set('Access-Control-Allow-Origin', '*');
    return response;
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    console.log('🔄 Iniciando atualização dos planos...');
    
    // Verificar autenticação de admin
    const session = await getServerSession(authOptions);
    
    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado - apenas admins' }, { status: 403 });
    }

    const correctPlans = [
      {
        name: '30_days',
        displayName: '30 Dias',
        durationDays: 30,
        price: 29.90,
        features: [
          'Acesso completo por 30 dias',
          'Backup automático no Google Drive',
          'Suporte por email',
          'Todas as funcionalidades',
        ],
      },
      {
        name: '90_days',
        displayName: '90 Dias',
        durationDays: 90,
        price: 82.50,
        features: [
          'Acesso completo por 90 dias',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Todas as funcionalidades',
          'Economia: R$ 2,40/mês',
        ],
      },
      {
        name: '180_days',
        displayName: '180 Dias',
        durationDays: 180,
        price: 152.40,
        features: [
          'Acesso completo por 180 dias',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Todas as funcionalidades',
          'Economia: R$ 4,50/mês',
        ],
      },
      {
        name: '365_days',
        displayName: '365 Dias',
        durationDays: 365,
        price: 286.80,
        features: [
          'Acesso completo por 365 dias',
          'Backup automático no Google Drive',
          'Suporte VIP',
          'Todas as funcionalidades',
          'Economia: R$ 6,00/mês',
          '🏆 Melhor Preço',
        ],
      },
    ];

    const results = [];

    for (const planData of correctPlans) {
      const existingPlan = await prisma.licensePlan.findFirst({
        where: { name: planData.name }
      });

      if (existingPlan) {
        const updated = await prisma.licensePlan.update({
          where: { id: existingPlan.id },
          data: {
            displayName: planData.displayName,
            durationDays: planData.durationDays,
            price: planData.price,
            features: planData.features,
            isActive: true,
          }
        });
        results.push({ action: 'updated', plan: updated });
        console.log(`✅ Atualizado: ${planData.displayName} - R$ ${planData.price.toFixed(2)}`);
      } else {
        const created = await prisma.licensePlan.create({
          data: {
            ...planData,
            isActive: true,
          }
        });
        results.push({ action: 'created', plan: created });
        console.log(`➕ Criado: ${planData.displayName} - R$ ${planData.price.toFixed(2)}`);
      }
    }
    
    // Verificar os valores finais
    const finalPlans = await prisma.licensePlan.findMany({
      where: { isActive: true },
      orderBy: { durationDays: 'asc' }
    });
    
    console.log('✨ Planos atualizados com sucesso!');
    
    return NextResponse.json({ 
      success: true,
      message: 'Planos atualizados com sucesso',
      results,
      finalPlans
    });
    
  } catch (error) {
    console.error('❌ Erro ao atualizar planos:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
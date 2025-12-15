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
        name: '12_months',
        displayName: '12 Meses',
        durationDays: 365,
        price: 299.90,
        features: [
          'Acesso completo por 12 meses',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Todas as funcionalidades',
          '2 meses grátis',
        ],
      },
      {
        name: '24_months',
        displayName: '24 Meses',
        durationDays: 730,
        price: 499.90,
        features: [
          'Acesso completo por 24 meses',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Todas as funcionalidades',
          '6 meses grátis',
        ],
      },
      {
        name: '36_months',
        displayName: '36 Meses',
        durationDays: 1095,
        price: 699.90,
        features: [
          'Acesso completo por 36 meses',
          'Backup automático no Google Drive',
          'Suporte VIP',
          'Todas as funcionalidades',
          '12 meses grátis',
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
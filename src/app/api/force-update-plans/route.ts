import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    console.log('🔄 FORCE UPDATE: Iniciando atualização forçada dos planos...');
    
    // Verificar autenticação de admin
    const session = await getServerSession(authOptions);
    
    if (!session?.user || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Acesso negado - apenas admins' }, { status: 403 });
    }

    // Primeiro, vamos ver o que existe
    const currentPlans = await prisma.licensePlan.findMany({
      orderBy: { durationDays: 'asc' }
    });
    
    console.log('📋 Planos atuais:', currentPlans.map(p => `${p.displayName}: R$ ${p.price}`));

    // Atualizar cada plano individualmente com valores específicos
    const updates = [];

    // 30 Dias - Mensal
    const plan30 = await prisma.licensePlan.updateMany({
      where: { 
        OR: [
          { name: '30_days' },
          { durationDays: 30 }
        ]
      },
      data: {
        name: '30_days',
        displayName: '30 Dias',
        durationDays: 30,
        price: 29.90,
        features: [
          'Acesso completo por 30 dias',
          'Backup automático no Google Drive',
          'Suporte por email',
          'Todas as funcionalidades'
        ],
        isActive: true
      }
    });
    updates.push({ plan: '30 Dias', updated: plan30.count });

    // 90 Dias - Trimestral
    const plan90 = await prisma.licensePlan.updateMany({
      where: { 
        OR: [
          { name: '90_days' },
          { name: '12_months' },
          { durationDays: 90 },
          { durationDays: 365 }
        ]
      },
      data: {
        name: '90_days',
        displayName: '90 Dias',
        durationDays: 90,
        price: 82.50,
        features: [
          'Acesso completo por 90 dias',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Todas as funcionalidades',
          'Economia: R$ 2,40/mês'
        ],
        isActive: true
      }
    });
    updates.push({ plan: '90 Dias', updated: plan90.count });

    // 180 Dias - Semestral
    const plan180 = await prisma.licensePlan.updateMany({
      where: { 
        OR: [
          { name: '180_days' },
          { name: '24_months' },
          { durationDays: 180 },
          { durationDays: 730 }
        ]
      },
      data: {
        name: '180_days',
        displayName: '180 Dias',
        durationDays: 180,
        price: 152.40,
        features: [
          'Acesso completo por 180 dias',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Todas as funcionalidades',
          'Economia: R$ 4,50/mês'
        ],
        isActive: true
      }
    });
    updates.push({ plan: '180 Dias', updated: plan180.count });

    // 365 Dias - Anual
    const plan365 = await prisma.licensePlan.updateMany({
      where: { 
        OR: [
          { name: '365_days' },
          { name: '36_months' },
          { durationDays: 365 },
          { durationDays: 1095 }
        ]
      },
      data: {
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
          '🏆 Melhor Preço'
        ],
        isActive: true
      }
    });
    updates.push({ plan: '365 Dias', updated: plan365.count });

    // Verificar os valores finais
    const finalPlans = await prisma.licensePlan.findMany({
      where: { isActive: true },
      orderBy: { durationDays: 'asc' }
    });
    
    console.log('✨ FORCE UPDATE: Planos atualizados!');
    console.log('📋 Valores finais:', finalPlans.map(p => `${p.displayName}: R$ ${p.price.toFixed(2)}`));
    
    return NextResponse.json({ 
      success: true,
      message: 'Planos atualizados com força bruta!',
      updates,
      finalPlans: finalPlans.map(p => ({
        id: p.id,
        name: p.name,
        displayName: p.displayName,
        durationDays: p.durationDays,
        price: p.price,
        isActive: p.isActive
      }))
    });
    
  } catch (error) {
    console.error('❌ FORCE UPDATE: Erro:', error);
    return NextResponse.json({ 
      error: 'Erro interno do servidor',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
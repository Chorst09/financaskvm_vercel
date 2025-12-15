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

    // 30 Dias
    const plan30 = await prisma.licensePlan.updateMany({
      where: { 
        OR: [
          { name: '30_days' },
          { durationDays: 30 }
        ]
      },
      data: {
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

    // 12 Meses
    const plan12 = await prisma.licensePlan.updateMany({
      where: { 
        OR: [
          { name: '12_months' },
          { durationDays: 365 }
        ]
      },
      data: {
        displayName: '12 Meses',
        durationDays: 365,
        price: 299.90,
        features: [
          'Acesso completo por 12 meses',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Todas as funcionalidades',
          '2 meses grátis'
        ],
        isActive: true
      }
    });
    updates.push({ plan: '12 Meses', updated: plan12.count });

    // 24 Meses
    const plan24 = await prisma.licensePlan.updateMany({
      where: { 
        OR: [
          { name: '24_months' },
          { durationDays: 730 }
        ]
      },
      data: {
        displayName: '24 Meses',
        durationDays: 730,
        price: 499.90,
        features: [
          'Acesso completo por 24 meses',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Todas as funcionalidades',
          '6 meses grátis'
        ],
        isActive: true
      }
    });
    updates.push({ plan: '24 Meses', updated: plan24.count });

    // 36 Meses
    const plan36 = await prisma.licensePlan.updateMany({
      where: { 
        OR: [
          { name: '36_months' },
          { durationDays: 1095 }
        ]
      },
      data: {
        displayName: '36 Meses',
        durationDays: 1095,
        price: 699.90,
        features: [
          'Acesso completo por 36 meses',
          'Backup automático no Google Drive',
          'Suporte VIP',
          'Todas as funcionalidades',
          '12 meses grátis'
        ],
        isActive: true
      }
    });
    updates.push({ plan: '36 Meses', updated: plan36.count });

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
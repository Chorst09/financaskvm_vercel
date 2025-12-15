import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updatePlans() {
  try {
    console.log('🔄 Atualizando planos para garantir valores corretos...');
    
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

    for (const planData of correctPlans) {
      const existingPlan = await prisma.licensePlan.findFirst({
        where: { name: planData.name }
      });

      if (existingPlan) {
        await prisma.licensePlan.update({
          where: { id: existingPlan.id },
          data: {
            displayName: planData.displayName,
            durationDays: planData.durationDays,
            price: planData.price,
            features: planData.features,
            isActive: true,
          }
        });
        console.log(`✅ Atualizado: ${planData.displayName} - R$ ${planData.price.toFixed(2)}`);
      } else {
        await prisma.licensePlan.create({
          data: {
            ...planData,
            isActive: true,
          }
        });
        console.log(`➕ Criado: ${planData.displayName} - R$ ${planData.price.toFixed(2)}`);
      }
    }
    
    console.log('\n✨ Planos atualizados com sucesso!');
    
    // Verificar os valores finais
    const finalPlans = await prisma.licensePlan.findMany({
      orderBy: { durationDays: 'asc' }
    });
    
    console.log('\n📋 Valores finais:');
    finalPlans.forEach(plan => {
      console.log(`   - ${plan.displayName}: R$ ${plan.price.toFixed(2)} (${plan.durationDays} dias)`);
    });
    
  } catch (error) {
    console.error('❌ Erro ao atualizar planos:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updatePlans();
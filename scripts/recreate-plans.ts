import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('🗑️  Deletando planos existentes...');
    await prisma.licensePlan.deleteMany();
    
    console.log('📝 Criando novos planos...');
    
    const plans = [
      {
        name: '30_days',
        displayName: 'Mensal',
        durationDays: 30,
        price: 29.90,
        features: [
          'Acesso completo por 30 dias',
          'Backup automático no Google Drive',
          'Suporte por email',
          'Todas as funcionalidades',
        ],
        isActive: true,
      },
      {
        name: '90_days',
        displayName: 'Trimestral',
        durationDays: 90,
        price: 82.50,
        features: [
          'Acesso completo por 90 dias',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Todas as funcionalidades',
          'Economia: R$ 2,40/mês',
        ],
        isActive: true,
      },
      {
        name: '180_days',
        displayName: 'Semestral',
        durationDays: 180,
        price: 152.40,
        features: [
          'Acesso completo por 180 dias',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Todas as funcionalidades',
          'Economia: R$ 4,50/mês',
        ],
        isActive: true,
      },
      {
        name: '365_days',
        displayName: 'Anual',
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
        isActive: true,
      },
    ];

    for (const planData of plans) {
      const plan = await prisma.licensePlan.create({
        data: planData,
      });
      console.log(`✅ ${plan.displayName} - R$ ${plan.price.toFixed(2)}`);
    }
    
    console.log('\n✨ Planos criados com sucesso!');
    
    // Verificar planos criados
    const allPlans = await prisma.licensePlan.findMany();
    console.log(`\n📊 Total de planos: ${allPlans.length}`);
    allPlans.forEach(plan => {
      console.log(`   - ${plan.displayName}: R$ ${plan.price} (${plan.durationDays} dias, ativo: ${plan.isActive})`);
    });
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();

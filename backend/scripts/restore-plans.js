const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function restorePlans() {
  try {
    console.log('🔄 Restaurando planos padrão...\n');

    const defaultPlans = [
      {
        name: '30_days',
        displayName: '30 Dias',
        durationDays: 30,
        price: 29.90,
        isActive: true,
        features: [
          'Gestão completa de finanças',
          'Relatórios detalhados',
          'Previsões financeiras',
          'Controle de investimentos',
          'Gestão de veículos',
          'Suporte por email'
        ]
      },
      {
        name: '12_months',
        displayName: '12 Meses',
        durationDays: 365,
        price: 299.90,
        isActive: true,
        features: [
          'Gestão completa de finanças',
          'Relatórios detalhados',
          'Previsões financeiras',
          'Controle de investimentos',
          'Gestão de veículos',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Análises avançadas'
        ]
      },
      {
        name: '24_months',
        displayName: '24 Meses',
        durationDays: 730,
        price: 499.90,
        isActive: true,
        features: [
          'Gestão completa de finanças',
          'Relatórios detalhados',
          'Previsões financeiras',
          'Controle de investimentos',
          'Gestão de veículos',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Análises avançadas',
          '20% de desconto',
          'Acesso antecipado a novas funcionalidades'
        ]
      },
      {
        name: '36_months',
        displayName: '36 Meses',
        durationDays: 1095,
        price: 699.90,
        isActive: true,
        features: [
          'Gestão completa de finanças',
          'Relatórios detalhados',
          'Previsões financeiras',
          'Controle de investimentos',
          'Gestão de veículos',
          'Backup automático no Google Drive',
          'Suporte prioritário',
          'Análises avançadas',
          '30% de desconto',
          'Acesso antecipado a novas funcionalidades',
          'Consultoria financeira mensal'
        ]
      }
    ];

    // Verificar se já existem planos
    const existingPlans = await prisma.licensePlan.findMany();
    if (existingPlans.length > 0) {
      console.log('⚠️ Já existem planos no banco. Removendo planos existentes...');
      await prisma.licensePlan.deleteMany();
    }

    // Inserir os planos padrão
    for (const planData of defaultPlans) {
      const plan = await prisma.licensePlan.create({
        data: planData
      });
      
      console.log(`✅ Plano criado: ${plan.displayName} - R$ ${plan.price.toFixed(2)}`);
    }

    console.log('\n🎉 Todos os planos foram restaurados com sucesso!');
    
    // Verificar os planos criados
    const allPlans = await prisma.licensePlan.findMany({
      orderBy: { durationDays: 'asc' }
    });
    
    console.log('\n📋 Planos disponíveis:');
    allPlans.forEach((plan, index) => {
      console.log(`${index + 1}. ${plan.displayName} - R$ ${plan.price.toFixed(2)} (${plan.durationDays} dias)`);
    });
    
  } catch (error) {
    console.error('❌ Erro ao restaurar planos:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restorePlans();
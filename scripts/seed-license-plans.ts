import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedLicensePlans() {
  try {
    console.log('🌱 Verificando planos de licença...');
    
    // Verificar se já existem planos
    const existingPlans = await prisma.licensePlan.findMany();
    
    if (existingPlans.length > 0) {
      console.log(`✅ ${existingPlans.length} planos já existem:`);
      existingPlans.forEach(plan => {
        console.log(`   - ${plan.displayName}: R$ ${plan.price} (${plan.durationDays} dias)`);
      });
      
      const readline = require('readline');
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
      });
      
      return new Promise((resolve) => {
        rl.question('\n❓ Deseja recriar os planos? (s/N): ', async (answer: string) => {
          rl.close();
          
          if (answer.toLowerCase() === 's' || answer.toLowerCase() === 'sim') {
            console.log('🗑️  Removendo planos existentes...');
            await prisma.licensePlan.deleteMany();
            await createPlans();
          } else {
            console.log('✅ Mantendo planos existentes');
          }
          resolve(true);
        });
      });
    } else {
      console.log('📝 Nenhum plano encontrado. Criando planos padrão...');
      await createPlans();
    }
    
  } catch (error) {
    console.error('❌ Erro ao verificar/criar planos:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

async function createPlans() {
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

  console.log('');
  console.log('📦 Criando planos de licença...');
  
  for (const planData of plans) {
    const plan = await prisma.licensePlan.create({
      data: planData,
    });
    
    console.log(`   ✅ ${plan.displayName} - R$ ${plan.price.toFixed(2)}`);
  }
  
  console.log('');
  console.log('✨ Planos criados com sucesso!');
  console.log('');
  console.log('📊 Resumo:');
  console.log(`   - Total de planos: ${plans.length}`);
  console.log(`   - Planos ativos: ${plans.filter(p => p.isActive).length}`);
  console.log('');
}

seedLicensePlans();

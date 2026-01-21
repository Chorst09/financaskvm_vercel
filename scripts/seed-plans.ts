import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedPlans() {
  console.log('🌱 Criando planos de licença...');

  const plans = [
    {
      name: '30_days',
      displayName: 'Mensal',
      durationDays: 30,
      price: 29.90,
      features: [
        'Acesso completo por 30 dias',
        'Backup automático',
        'Suporte por email',
      ],
    },
    {
      name: '90_days',
      displayName: 'Trimestral',
      durationDays: 90,
      price: 82.50,
      features: [
        'Acesso completo por 90 dias',
        'Backup automático',
        'Suporte prioritário',
        'Economia: R$ 2,40/mês',
      ],
    },
    {
      name: '180_days',
      displayName: 'Semestral',
      durationDays: 180,
      price: 152.40,
      features: [
        'Acesso completo por 180 dias',
        'Backup automático',
        'Suporte prioritário',
        'Economia: R$ 4,50/mês',
      ],
    },
    {
      name: '365_days',
      displayName: 'Anual',
      durationDays: 365,
      price: 286.80,
      features: [
        'Acesso completo por 365 dias',
        'Backup automático',
        'Suporte VIP',
        'Economia: R$ 6,00/mês',
        '🏆 Melhor Preço',
      ],
    },
  ];

  for (const plan of plans) {
    const existing = await prisma.licensePlan.findUnique({
      where: { name: plan.name },
    });

    if (existing) {
      console.log(`⏭️  Plano "${plan.displayName}" já existe`);
      continue;
    }

    await prisma.licensePlan.create({
      data: plan,
    });

    console.log(`✅ Plano "${plan.displayName}" criado`);
  }

  console.log('🎉 Planos criados com sucesso!');
}

seedPlans()
  .catch((error) => {
    console.error('❌ Erro:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

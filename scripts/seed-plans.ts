import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedPlans() {
  console.log('🌱 Criando planos de licença...');

  const plans = [
    {
      name: '30_days',
      displayName: '30 Dias',
      durationDays: 30,
      price: 29.90,
      features: [
        'Acesso completo por 30 dias',
        'Backup automático',
        'Suporte por email',
      ],
    },
    {
      name: '12_months',
      displayName: '12 Meses',
      durationDays: 365,
      price: 299.90,
      features: [
        'Acesso completo por 12 meses',
        'Backup automático',
        'Suporte prioritário',
        'Economize 17%',
      ],
    },
    {
      name: '24_months',
      displayName: '24 Meses',
      durationDays: 730,
      price: 499.90,
      features: [
        'Acesso completo por 24 meses',
        'Backup automático',
        'Suporte prioritário',
        'Economize 30%',
      ],
    },
    {
      name: '36_months',
      displayName: '36 Meses',
      durationDays: 1095,
      price: 699.90,
      features: [
        'Acesso completo por 36 meses',
        'Backup automático',
        'Suporte VIP',
        'Economize 35%',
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

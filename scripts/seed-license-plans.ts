import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Criando planos de licença...');

  const plans = [
    {
      name: '30_days',
      displayName: '30 Dias (Trial Estendido)',
      durationDays: 30,
      price: 29.90,
      features: [
        'Acesso completo ao sistema',
        'Gestão de contas bancárias',
        'Gestão de cartões de crédito',
        'Relatórios básicos',
        'Suporte por email',
      ],
    },
    {
      name: '12_months',
      displayName: '12 Meses (Anual)',
      durationDays: 365,
      price: 299.90,
      features: [
        'Tudo do plano 30 dias',
        'Relatórios avançados',
        'Previsões financeiras',
        'Gestão de investimentos',
        'Suporte prioritário',
        'Backup automático',
      ],
    },
    {
      name: '24_months',
      displayName: '24 Meses (Bienal)',
      durationDays: 730,
      price: 499.90,
      features: [
        'Tudo do plano anual',
        '20% de desconto',
        'Consultoria financeira (1x)',
        'Relatórios personalizados',
        'API de integração',
      ],
    },
    {
      name: '36_months',
      displayName: '36 Meses (Trienal)',
      durationDays: 1095,
      price: 699.90,
      features: [
        'Tudo do plano bienal',
        '30% de desconto',
        'Consultoria financeira (3x)',
        'Treinamento personalizado',
        'Suporte 24/7',
        'Recursos exclusivos',
      ],
    },
  ];

  for (const plan of plans) {
    const existing = await prisma.licensePlan.findUnique({
      where: { name: plan.name },
    });

    if (existing) {
      await prisma.licensePlan.update({
        where: { name: plan.name },
        data: plan,
      });
      console.log(`✅ Plano atualizado: ${plan.displayName} - R$ ${plan.price}`);
    } else {
      await prisma.licensePlan.create({
        data: plan,
      });
      console.log(`✅ Plano criado: ${plan.displayName} - R$ ${plan.price}`);
    }
  }

  console.log('✅ Planos de licença criados com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro ao criar planos:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

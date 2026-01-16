import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Atualizando planos de licença...\n');

  // Deletar todos os planos existentes
  console.log('🗑️  Deletando planos antigos...');
  await prisma.licensePlan.deleteMany({});
  console.log('✅ Planos antigos deletados\n');

  // Criar novos planos
  const plans = [
    {
      name: '1_month',
      displayName: 'Mensal',
      durationDays: 30,
      price: 29.90,
      isActive: true,
      features: [
        'Acesso completo por 30 dias',
        'Backup automático no Google Drive',
        'Suporte por email',
        'Todas as funcionalidades'
      ]
    },
    {
      name: '3_months',
      displayName: 'Trimestral',
      durationDays: 90,
      price: 82.50,
      isActive: true,
      features: [
        'Acesso completo por 3 meses',
        'Backup automático no Google Drive',
        'Suporte prioritário',
        'Todas as funcionalidades',
        '💰 Economia de R$ 2,40 por mês'
      ]
    },
    {
      name: '6_months',
      displayName: 'Semestral',
      durationDays: 180,
      price: 152.40,
      isActive: true,
      features: [
        'Acesso completo por 6 meses',
        'Backup automático no Google Drive',
        'Suporte prioritário',
        'Todas as funcionalidades',
        '💰 Economia de R$ 4,50 por mês'
      ]
    },
    {
      name: '12_months',
      displayName: 'Anual',
      durationDays: 365,
      price: 286.80,
      isActive: true,
      features: [
        'Acesso completo por 12 meses',
        'Backup automático no Google Drive',
        'Suporte VIP',
        'Todas as funcionalidades',
        '💰 Economia de R$ 6,00 por mês',
        '🏆 Melhor Preço'
      ]
    }
  ];

  console.log('📝 Criando novos planos...\n');

  for (const plan of plans) {
    const created = await prisma.licensePlan.create({
      data: plan
    });
    
    const monthlyPrice = (plan.price / (plan.durationDays / 30)).toFixed(2);
    const savings = plan.durationDays > 30 ? (29.90 - parseFloat(monthlyPrice)).toFixed(2) : '0.00';
    
    console.log(`✅ ${plan.displayName}`);
    console.log(`   - Duração: ${plan.durationDays} dias`);
    console.log(`   - Preço total: R$ ${plan.price.toFixed(2)}`);
    console.log(`   - Preço mensal: R$ ${monthlyPrice}`);
    if (parseFloat(savings) > 0) {
      console.log(`   - Economia: R$ ${savings}/mês`);
    }
    console.log('');
  }

  console.log('🎉 Planos atualizados com sucesso!\n');
  
  // Mostrar resumo
  console.log('📊 Resumo dos Planos:\n');
  console.log('┌─────────────┬──────────┬──────────────┬──────────────┬──────────────┐');
  console.log('│ Plano       │ Duração  │ Preço Total  │ Preço/Mês    │ Economia/Mês │');
  console.log('├─────────────┼──────────┼──────────────┼──────────────┼──────────────┤');
  
  for (const plan of plans) {
    const monthlyPrice = (plan.price / (plan.durationDays / 30)).toFixed(2);
    const savings = plan.durationDays > 30 ? (29.90 - parseFloat(monthlyPrice)).toFixed(2) : '-';
    
    console.log(
      `│ ${plan.displayName.padEnd(11)} │ ${(plan.durationDays + ' dias').padEnd(8)} │ R$ ${plan.price.toFixed(2).padEnd(9)} │ R$ ${monthlyPrice.padEnd(9)} │ ${savings === '-' ? '-'.padEnd(12) : ('R$ ' + savings).padEnd(12)} │`
    );
  }
  
  console.log('└─────────────┴──────────┴──────────────┴──────────────┴──────────────┘\n');
}

main()
  .catch((e) => {
    console.error('❌ Erro ao atualizar planos:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

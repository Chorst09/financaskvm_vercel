import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function restoreLicensePlans() {
  try {
    console.log('🔄 RESTAURANDO PLANOS DE LICENÇA\n');
    console.log('='.repeat(60) + '\n');
    
    // Limpar planos antigos
    console.log('🧹 Limpando planos antigos...');
    await prisma.licensePlan.deleteMany({});
    console.log('  ✅ Planos antigos removidos\n');
    
    // Criar novos planos
    const plans = [
      {
        name: 'monthly',
        displayName: 'Mensal',
        durationDays: 30,
        price: 29.90,
        isActive: true,
        features: [
          'Acesso completo ao sistema',
          'Suporte por email',
          'Atualizações automáticas',
          'Backup automático',
        ],
      },
      {
        name: 'quarterly',
        displayName: 'Trimestral',
        durationDays: 90,
        price: 82.50, // R$ 27,50/mês - Economia de R$ 2,40/mês
        isActive: true,
        features: [
          'Acesso completo ao sistema',
          'Suporte por email',
          'Atualizações automáticas',
          'Backup automático',
          '💰 Economia de R$ 2,40 por mês',
          '📊 R$ 27,50 por mês',
        ],
      },
      {
        name: 'semiannual',
        displayName: 'Semestral',
        durationDays: 180,
        price: 152.40, // R$ 25,40/mês - Economia de R$ 4,50/mês
        isActive: true,
        features: [
          'Acesso completo ao sistema',
          'Suporte prioritário',
          'Atualizações automáticas',
          'Backup automático',
          '💰 Economia de R$ 4,50 por mês',
          '📊 R$ 25,40 por mês',
        ],
      },
      {
        name: 'annual',
        displayName: 'Anual',
        durationDays: 365,
        price: 286.80, // R$ 23,90/mês - Economia de R$ 6,00/mês (MELHOR PREÇO)
        isActive: true,
        features: [
          'Acesso completo ao sistema',
          'Suporte prioritário VIP',
          'Atualizações automáticas',
          'Backup automático',
          '🏆 MELHOR PREÇO',
          '💰 Economia de R$ 6,00 por mês',
          '📊 R$ 23,90 por mês',
        ],
      },
    ];
    
    console.log('💳 Criando planos...\n');
    
    for (const plan of plans) {
      const created = await prisma.licensePlan.create({
        data: plan
      });
      
      const monthlyPrice = plan.price / (plan.durationDays / 30);
      const savings = 29.90 - monthlyPrice;
      
      console.log(`✅ ${plan.displayName}`);
      console.log(`   Preço total: R$ ${plan.price.toFixed(2)}`);
      console.log(`   Preço mensal: R$ ${monthlyPrice.toFixed(2)}`);
      if (savings > 0) {
        console.log(`   Economia: R$ ${savings.toFixed(2)}/mês`);
      }
      console.log(`   Duração: ${plan.durationDays} dias`);
      console.log('');
    }
    
    // Verificar resultado
    const total = await prisma.licensePlan.count();
    console.log('='.repeat(60));
    console.log(`\n✅ ${total} planos criados com sucesso!\n`);
    
    // Mostrar tabela comparativa
    console.log('📊 TABELA COMPARATIVA:\n');
    console.log('┌─────────────┬──────────────┬──────────────┬──────────────┐');
    console.log('│ Plano       │ Preço Total  │ Preço/Mês    │ Economia/Mês │');
    console.log('├─────────────┼──────────────┼──────────────┼──────────────┤');
    console.log('│ Mensal      │ R$ 29,90     │ R$ 29,90     │ -            │');
    console.log('│ Trimestral  │ R$ 82,50     │ R$ 27,50     │ R$ 2,40      │');
    console.log('│ Semestral   │ R$ 152,40    │ R$ 25,40     │ R$ 4,50      │');
    console.log('│ Anual       │ R$ 286,80    │ R$ 23,90     │ R$ 6,00 🏆   │');
    console.log('└─────────────┴──────────────┴──────────────┴──────────────┘\n');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreLicensePlans();

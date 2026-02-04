import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updatePlansNewPricing() {
  try {
    console.log('🔄 Atualizando planos com nova estrutura de preços...');
    console.log('');
    
    // Novos planos conforme solicitado
    const newPlans = [
      {
        name: '30_days',
        displayName: 'Mensal',
        durationDays: 30,
        price: 29.90,
        features: [
          'Acesso completo por 30 dias',
          'Backup automático no Google Drive',
          'Suporte por email',
          'Todas as funcionalidades'
        ]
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
          'Economia: R$ 2,40/mês'
        ]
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
          'Economia: R$ 4,50/mês'
        ]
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
          '🏆 Melhor Preço'
        ]
      }
    ];
    
    console.log('📋 NOVA ESTRUTURA DE PREÇOS:');
    newPlans.forEach((plan, index) => {
      const monthlyPrice = plan.price / (plan.durationDays / 30);
      const savings = index > 0 ? 29.90 - monthlyPrice : 0;
      console.log(`   ${index + 1}. ${plan.displayName} - R$ ${plan.price.toFixed(2)}`);
      console.log(`      Duração: ${plan.durationDays} dias`);
      console.log(`      Preço mensal: R$ ${monthlyPrice.toFixed(2)}`);
      if (savings > 0) {
        console.log(`      Economia: R$ ${savings.toFixed(2)}/mês`);
      }
      console.log('');
    });
    
    // Primeiro, desativar todos os planos existentes
    console.log('🧹 Desativando planos antigos...');
    await prisma.licensePlan.updateMany({
      data: { isActive: false }
    });
    
    // Criar ou atualizar cada plano
    const results = [];
    
    for (const planData of newPlans) {
      // Tentar encontrar plano existente
      const existingPlan = await prisma.licensePlan.findFirst({
        where: { 
          OR: [
            { name: planData.name },
            { durationDays: planData.durationDays }
          ]
        }
      });
      
      if (existingPlan) {
        // Atualizar plano existente
        const updated = await prisma.licensePlan.update({
          where: { id: existingPlan.id },
          data: {
            name: planData.name,
            displayName: planData.displayName,
            durationDays: planData.durationDays,
            price: planData.price,
            features: planData.features,
            isActive: true
          }
        });
        results.push({ action: 'updated', plan: updated });
        console.log(`✅ Atualizado: ${planData.displayName} - R$ ${planData.price.toFixed(2)}`);
      } else {
        // Criar novo plano
        const created = await prisma.licensePlan.create({
          data: {
            name: planData.name,
            displayName: planData.displayName,
            durationDays: planData.durationDays,
            price: planData.price,
            features: planData.features,
            isActive: true
          }
        });
        results.push({ action: 'created', plan: created });
        console.log(`➕ Criado: ${planData.displayName} - R$ ${planData.price.toFixed(2)}`);
      }
    }
    
    // Remover planos antigos que não estão na nova estrutura
    console.log('🗑️ Removendo planos obsoletos...');
    const validNames = newPlans.map(p => p.name);
    const obsoletePlans = await prisma.licensePlan.findMany({
      where: {
        name: {
          notIn: validNames
        }
      }
    });
    
    for (const obsoletePlan of obsoletePlans) {
      await prisma.licensePlan.delete({
        where: { id: obsoletePlan.id }
      });
      console.log(`🗑️ Removido: ${obsoletePlan.displayName}`);
    }
    
    // Verificar resultado final
    console.log('');
    console.log('🔍 Verificando planos finais...');
    const finalPlans = await prisma.licensePlan.findMany({
      where: { isActive: true },
      orderBy: { durationDays: 'asc' }
    });
    
    console.log('📊 PLANOS ATIVOS NO BANCO:');
    finalPlans.forEach((plan, index) => {
      const monthlyPrice = plan.price / (plan.durationDays / 30);
      const savings = index > 0 ? 29.90 - monthlyPrice : 0;
      console.log(`   ${index + 1}. ${plan.displayName} - R$ ${plan.price.toFixed(2)} (R$ ${monthlyPrice.toFixed(2)}/mês)`);
      if (savings > 0) {
        console.log(`      💰 Economia: R$ ${savings.toFixed(2)}/mês`);
      }
    });
    
    console.log('');
    console.log('🎉 Atualização de preços concluída com sucesso!');
    console.log(`📋 Total de planos ativos: ${finalPlans.length}`);
    
    return {
      success: true,
      results,
      finalPlans
    };
    
  } catch (error) {
    console.error('❌ Erro durante a atualização:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  updatePlansNewPricing()
    .then(() => {
      console.log('✅ Script executado com sucesso!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Erro na execução:', error);
      process.exit(1);
    });
}

export default updatePlansNewPricing;
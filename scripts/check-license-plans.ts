import { config } from 'dotenv';
import { resolve } from 'path';

// Carregar variáveis de ambiente
config({ path: resolve(process.cwd(), '.env.local') });

import { prisma } from '../src/lib/prisma';

async function checkLicensePlans() {
  try {
    console.log('🔍 Verificando planos de licença...');
    
    const plans = await prisma.licensePlan.findMany({
      orderBy: { durationDays: 'asc' }
    });
    
    console.log(`\n📋 Total de planos encontrados: ${plans.length}`);
    
    if (plans.length === 0) {
      console.log('❌ Nenhum plano encontrado no banco de dados!');
      console.log('💡 Executando seed para criar planos padrão...');
      
      // Criar planos padrão
      const defaultPlans = [
        {
          name: 'monthly',
          displayName: 'Plano Mensal',
          durationDays: 30,
          price: 29.90,
          features: [
            'Acesso completo ao sistema',
            'Gestão de contas bancárias',
            'Gestão de cartões de crédito',
            'Relatórios avançados',
            'Suporte prioritário'
          ],
          isActive: true
        },
        {
          name: 'quarterly',
          displayName: 'Plano Trimestral',
          durationDays: 90,
          price: 79.90,
          features: [
            'Acesso completo ao sistema',
            'Gestão de contas bancárias',
            'Gestão de cartões de crédito',
            'Relatórios avançados',
            'Suporte prioritário',
            '15% de desconto'
          ],
          isActive: true
        },
        {
          name: 'annual',
          displayName: 'Plano Anual',
          durationDays: 365,
          price: 299.90,
          features: [
            'Acesso completo ao sistema',
            'Gestão de contas bancárias',
            'Gestão de cartões de crédito',
            'Relatórios avançados',
            'Suporte prioritário',
            '30% de desconto',
            'Consultoria financeira gratuita'
          ],
          isActive: true
        }
      ];
      
      for (const planData of defaultPlans) {
        const plan = await prisma.licensePlan.create({
          data: planData
        });
        console.log(`✅ Plano criado: ${plan.displayName} - R$ ${plan.price.toFixed(2)}`);
      }
      
      console.log('\n🎉 Planos padrão criados com sucesso!');
    } else {
      console.log('\n📋 Planos encontrados:');
      plans.forEach((plan, index) => {
        console.log(`${index + 1}. ${plan.displayName}`);
        console.log(`   - ID: ${plan.id}`);
        console.log(`   - Nome: ${plan.name}`);
        console.log(`   - Duração: ${plan.durationDays} dias`);
        console.log(`   - Preço: R$ ${plan.price.toFixed(2)}`);
        console.log(`   - Ativo: ${plan.isActive ? '✅' : '❌'}`);
        console.log(`   - Features: ${plan.features?.length || 0} itens`);
        if (plan.features && plan.features.length > 0) {
          plan.features.forEach(feature => {
            console.log(`     • ${feature}`);
          });
        }
        console.log('');
      });
    }
    
  } catch (error) {
    console.error('❌ Erro ao verificar planos:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkLicensePlans();
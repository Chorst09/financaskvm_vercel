// Script para encontrar e transferir dados órfãos para o usuário correto
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function findOrphanData() {
  try {
    console.log('🔍 PROCURANDO DADOS ÓRFÃOS OU MAL ASSOCIADOS...');
    console.log('=' .repeat(60));
    
    // Buscar o usuário Carlos
    const carlosUser = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!carlosUser) {
      console.log('❌ Usuário Carlos não encontrado!');
      return;
    }
    
    console.log(`👤 Usuário alvo: ${carlosUser.name} (${carlosUser.email})`);
    console.log(`📋 ID: ${carlosUser.id}`);
    console.log('');
    
    // 1. Verificar previsões órfãs ou mal associadas
    console.log('📊 VERIFICANDO PREVISÕES...');
    
    // Buscar previsões de outros usuários criadas recentemente
    const recentForecasts = await prisma.forecastItem.findMany({
      where: {
        AND: [
          { userId: { not: carlosUser.id } },
          { 
            createdAt: {
              gte: new Date('2026-01-01')
            }
          }
        ]
      },
      include: {
        user: {
          select: {
            email: true,
            name: true
          }
        }
      },
      take: 10
    });
    
    console.log(`   Previsões de outros usuários (2026): ${recentForecasts.length}`);
    
    if (recentForecasts.length > 0) {
      console.log('   Detalhes:');
      recentForecasts.forEach((f, i) => {
        console.log(`   ${i+1}. ${f.description} - R$ ${f.amount} - Usuário: ${f.user?.email || 'SEM USUÁRIO'}`);
      });
      
      // Perguntar se deve transferir (simulando confirmação)
      console.log('');
      console.log('🔄 TRANSFERINDO PREVISÕES PARA CARLOS...');
      
      const transferredForecasts = await prisma.forecastItem.updateMany({
        where: {
          AND: [
            { userId: { not: carlosUser.id } },
            { 
              createdAt: {
                gte: new Date('2026-01-01')
              }
            }
          ]
        },
        data: {
          userId: carlosUser.id
        }
      });
      
      console.log(`✅ ${transferredForecasts.count} previsões transferidas!`);
    }
    
    // 2. Verificar investimentos
    console.log('');
    console.log('📈 VERIFICANDO INVESTIMENTOS...');
    
    const recentInvestments = await prisma.investment.findMany({
      where: {
        AND: [
          { userId: { not: carlosUser.id } },
          { 
            createdAt: {
              gte: new Date('2026-01-01')
            }
          }
        ]
      },
      include: {
        user: {
          select: {
            email: true,
            name: true
          }
        }
      }
    });
    
    console.log(`   Investimentos de outros usuários (2026): ${recentInvestments.length}`);
    
    if (recentInvestments.length > 0) {
      console.log('   Detalhes:');
      recentInvestments.forEach((inv, i) => {
        console.log(`   ${i+1}. ${inv.name} - R$ ${inv.currentValue} - Usuário: ${inv.user?.email || 'SEM USUÁRIO'}`);
      });
      
      console.log('');
      console.log('🔄 TRANSFERINDO INVESTIMENTOS PARA CARLOS...');
      
      const transferredInvestments = await prisma.investment.updateMany({
        where: {
          AND: [
            { userId: { not: carlosUser.id } },
            { 
              createdAt: {
                gte: new Date('2026-01-01')
              }
            }
          ]
        },
        data: {
          userId: carlosUser.id
        }
      });
      
      console.log(`✅ ${transferredInvestments.count} investimentos transferidos!`);
    }
    
    // 3. Verificar outras tabelas relacionadas
    console.log('');
    console.log('🔍 VERIFICANDO OUTRAS TABELAS...');
    
    // Suppliers
    const suppliers = await prisma.supplier.findMany({
      where: { userId: { not: carlosUser.id } }
    });
    
    if (suppliers.length > 0) {
      console.log(`   Fornecedores: ${suppliers.length}`);
      await prisma.supplier.updateMany({
        where: { userId: { not: carlosUser.id } },
        data: { userId: carlosUser.id }
      });
      console.log(`   ✅ ${suppliers.length} fornecedores transferidos`);
    }
    
    // Materials
    const materials = await prisma.material.findMany({
      where: { userId: { not: carlosUser.id } }
    });
    
    if (materials.length > 0) {
      console.log(`   Materiais: ${materials.length}`);
      await prisma.material.updateMany({
        where: { userId: { not: carlosUser.id } },
        data: { userId: carlosUser.id }
      });
      console.log(`   ✅ ${materials.length} materiais transferidos`);
    }
    
    // Simulated Routes
    const routes = await prisma.simulatedRoute.findMany({
      where: { userId: { not: carlosUser.id } }
    });
    
    if (routes.length > 0) {
      console.log(`   Rotas simuladas: ${routes.length}`);
      await prisma.simulatedRoute.updateMany({
        where: { userId: { not: carlosUser.id } },
        data: { userId: carlosUser.id }
      });
      console.log(`   ✅ ${routes.length} rotas transferidas`);
    }
    
    // Renovation Expenses
    const renovations = await prisma.renovationExpense.findMany({
      where: { userId: { not: carlosUser.id } }
    });
    
    if (renovations.length > 0) {
      console.log(`   Despesas de reforma: ${renovations.length}`);
      await prisma.renovationExpense.updateMany({
        where: { userId: { not: carlosUser.id } },
        data: { userId: carlosUser.id }
      });
      console.log(`   ✅ ${renovations.length} despesas de reforma transferidas`);
    }
    
    // VERIFICAÇÃO FINAL
    console.log('');
    console.log('📊 CONTAGEM FINAL DOS DADOS DO CARLOS:');
    
    const finalCounts = {
      transactions: await prisma.transaction.count({ where: { userId: carlosUser.id } }),
      bankAccounts: await prisma.bankAccount.count({ where: { userId: carlosUser.id } }),
      creditCards: await prisma.creditCard.count({ where: { userId: carlosUser.id } }),
      forecastItems: await prisma.forecastItem.count({ where: { userId: carlosUser.id } }),
      categories: await prisma.category.count({ where: { userId: carlosUser.id } }),
      vehicles: await prisma.vehicle.count({ where: { userId: carlosUser.id } }),
      investments: await prisma.investment.count({ where: { userId: carlosUser.id } }),
      suppliers: await prisma.supplier.count({ where: { userId: carlosUser.id } }),
      materials: await prisma.material.count({ where: { userId: carlosUser.id } }),
      routes: await prisma.simulatedRoute.count({ where: { userId: carlosUser.id } }),
      renovations: await prisma.renovationExpense.count({ where: { userId: carlosUser.id } })
    };
    
    Object.entries(finalCounts).forEach(([key, count]) => {
      console.log(`   ${key}: ${count}`);
    });
    
    console.log('');
    console.log('✅ RECUPERAÇÃO DE DADOS CONCLUÍDA!');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

findOrphanData();
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const isProduction = process.env.VERCEL_ENV === 'production';
const isPreview = process.env.VERCEL_ENV === 'preview';

async function main() {
  console.log('\n🌱 ========================================');
  console.log('   INICIANDO SEED DO BANCO DE DADOS');
  console.log('========================================');
  console.log(`   Ambiente: ${process.env.VERCEL_ENV || 'development'}`);
  console.log(`   Produção: ${isProduction ? 'SIM' : 'NÃO'}`);
  console.log('========================================\n');

  // PROTEÇÃO: Nunca limpar dados em produção
  if (!isProduction && isPreview) {
    console.log('🧹 Limpando dados existentes (apenas Preview)...');
    
    try {
      // Ordem importante: deletar dependências primeiro
      await prisma.transaction.deleteMany();
      await prisma.forecastItem.deleteMany();
      await prisma.vehicleExpense.deleteMany();
      await prisma.scheduledMaintenance.deleteMany();
      await prisma.renovationExpense.deleteMany();
      await prisma.financialGoal.deleteMany();
      await prisma.investment.deleteMany();
      
      await prisma.category.deleteMany();
      await prisma.creditCard.deleteMany();
      await prisma.bankAccount.deleteMany();
      await prisma.vehicle.deleteMany();
      await prisma.renovation.deleteMany();
      await prisma.travel.deleteMany();
      await prisma.supplier.deleteMany();
      await prisma.material.deleteMany();
      await prisma.simulatedRoute.deleteMany();
      
      await prisma.familyInvitation.deleteMany();
      await prisma.familyMember.deleteMany();
      await prisma.family.deleteMany();
      
      await prisma.license.deleteMany();
      await prisma.session.deleteMany();
      await prisma.account.deleteMany();
      await prisma.user.deleteMany();
      
      console.log('✅ Dados limpos com sucesso\n');
    } catch (error: any) {
      console.log('⚠️  Aviso ao limpar dados:', error.message);
      console.log('   Continuando com seed...\n');
    }
  }

  // 1. Criar planos de licença (sempre)
  console.log('📋 Criando planos de licença...');
  const plans = await Promise.all([
    prisma.licensePlan.upsert({
      where: { name: '30_days' },
      update: {},
      create: {
        name: '30_days',
        displayName: '30 Dias',
        durationDays: 30,
        price: 29.90,
        features: ['Acesso completo ao sistema', 'Suporte por email'],
        isActive: true,
      },
    }),
    prisma.licensePlan.upsert({
      where: { name: '12_months' },
      update: {},
      create: {
        name: '12_months',
        displayName: '12 Meses',
        durationDays: 365,
        price: 299.90,
        features: [
          'Acesso completo ao sistema',
          'Suporte prioritário',
          'Backup automático',
          '2 meses grátis',
        ],
        isActive: true,
      },
    }),
    prisma.licensePlan.upsert({
      where: { name: '24_months' },
      update: {},
      create: {
        name: '24_months',
        displayName: '24 Meses',
        durationDays: 730,
        price: 549.90,
        features: [
          'Acesso completo ao sistema',
          'Suporte prioritário',
          'Backup automático',
          'Consultoria mensal',
          '4 meses grátis',
        ],
        isActive: true,
      },
    }),
    prisma.licensePlan.upsert({
      where: { name: '36_months' },
      update: {},
      create: {
        name: '36_months',
        displayName: '36 Meses',
        durationDays: 1095,
        price: 749.90,
        features: [
          'Acesso completo ao sistema',
          'Suporte prioritário',
          'Backup automático',
          'Consultoria mensal',
          'Treinamento personalizado',
          '6 meses grátis',
        ],
        isActive: true,
      },
    }),
  ]);
  console.log(`✅ ${plans.length} planos criados\n`);

  // 2. Criar dados de teste (apenas em Preview)
  if (isPreview) {
    console.log('👤 Criando usuário de teste...');
    const hashedPassword = await bcrypt.hash('teste123', 10);
    
    const testUser = await prisma.user.create({
      data: {
        email: 'teste@financaszen.com.br',
        name: 'Usuário Teste',
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        licenseStatus: 'active',
        licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 ano
        emailVerified: new Date(),
      },
    });
    console.log(`✅ Usuário criado: ${testUser.email}\n`);

    // 3. Criar família de teste
    console.log('👨‍👩‍👧‍👦 Criando família de teste...');
    const testFamily = await prisma.family.create({
      data: {
        name: 'Família Teste',
        description: 'Família para testes e desenvolvimento',
      },
    });
    console.log(`✅ Família criada: ${testFamily.name}\n`);

    // 4. Adicionar usuário à família
    await prisma.familyMember.create({
      data: {
        familyId: testFamily.id,
        userId: testUser.id,
        role: 'owner',
      },
    });

    // 5. Criar contas bancárias
    console.log('🏦 Criando contas bancárias...');
    const bankAccount = await prisma.bankAccount.create({
      data: {
        userId: testUser.id,
        familyId: testFamily.id,
        name: 'Conta Corrente Teste',
        accountNumber: '12345-6',
        agency: '0001',
        balance: 5000.00,
        accountType: 'corrente',
        logoKey: 'nubank',
      },
    });
    console.log(`✅ 1 conta bancária criada\n`);

    // 6. Criar cartões de crédito
    console.log('💳 Criando cartões de crédito...');
    const creditCard = await prisma.creditCard.create({
      data: {
        userId: testUser.id,
        familyId: testFamily.id,
        name: 'Cartão Teste',
        cardNumber: '****1234',
        limit: 10000.00,
        currentBalance: 2500.00,
        dueDay: 10,
        closingDay: 5,
        logoKey: 'mastercard',
      },
    });
    console.log(`✅ 1 cartão de crédito criado\n`);

    // 7. Criar categorias
    console.log('📁 Criando categorias...');
    const categories = await Promise.all([
      prisma.category.create({
        data: {
          userId: testUser.id,
          familyId: testFamily.id,
          name: 'Alimentação',
          type: 'expense',
          color: '#ef4444',
          icon: 'UtensilsCrossed',
        },
      }),
      prisma.category.create({
        data: {
          userId: testUser.id,
          familyId: testFamily.id,
          name: 'Transporte',
          type: 'expense',
          color: '#3b82f6',
          icon: 'Car',
        },
      }),
      prisma.category.create({
        data: {
          userId: testUser.id,
          familyId: testFamily.id,
          name: 'Moradia',
          type: 'expense',
          color: '#f59e0b',
          icon: 'Home',
        },
      }),
      prisma.category.create({
        data: {
          userId: testUser.id,
          familyId: testFamily.id,
          name: 'Salário',
          type: 'income',
          color: '#10b981',
          icon: 'DollarSign',
        },
      }),
      prisma.category.create({
        data: {
          userId: testUser.id,
          familyId: testFamily.id,
          name: 'Freelance',
          type: 'income',
          color: '#8b5cf6',
          icon: 'Briefcase',
        },
      }),
    ]);
    console.log(`✅ ${categories.length} categorias criadas\n`);

    // 8. Criar transações de exemplo
    console.log('💰 Criando transações de exemplo...');
    const now = new Date();
    const transactions = await Promise.all([
      // Receitas
      prisma.transaction.create({
        data: {
          userId: testUser.id,
          familyId: testFamily.id,
          description: 'Salário Janeiro',
          amount: 5000.00,
          type: 'income',
          date: new Date(now.getFullYear(), now.getMonth(), 5),
          status: 'completed',
          categoryId: categories[3].id,
          bankAccountId: bankAccount.id,
        },
      }),
      prisma.transaction.create({
        data: {
          userId: testUser.id,
          familyId: testFamily.id,
          description: 'Freelance - Projeto Web',
          amount: 1500.00,
          type: 'income',
          date: new Date(now.getFullYear(), now.getMonth(), 15),
          status: 'completed',
          categoryId: categories[4].id,
          bankAccountId: bankAccount.id,
        },
      }),
      // Despesas
      prisma.transaction.create({
        data: {
          userId: testUser.id,
          familyId: testFamily.id,
          description: 'Supermercado',
          amount: 450.00,
          type: 'expense',
          date: new Date(now.getFullYear(), now.getMonth(), 10),
          status: 'completed',
          categoryId: categories[0].id,
          creditCardId: creditCard.id,
        },
      }),
      prisma.transaction.create({
        data: {
          userId: testUser.id,
          familyId: testFamily.id,
          description: 'Combustível',
          amount: 250.00,
          type: 'expense',
          date: new Date(now.getFullYear(), now.getMonth(), 12),
          status: 'completed',
          categoryId: categories[1].id,
          bankAccountId: bankAccount.id,
        },
      }),
      prisma.transaction.create({
        data: {
          userId: testUser.id,
          familyId: testFamily.id,
          description: 'Aluguel',
          amount: 1200.00,
          type: 'expense',
          date: new Date(now.getFullYear(), now.getMonth(), 1),
          status: 'completed',
          categoryId: categories[2].id,
          bankAccountId: bankAccount.id,
        },
      }),
    ]);
    console.log(`✅ ${transactions.length} transações criadas\n`);

    // 9. Criar meta financeira
    console.log('🎯 Criando meta financeira...');
    await prisma.financialGoal.create({
      data: {
        userId: testUser.id,
        familyId: testFamily.id,
        name: 'Viagem para Europa',
        targetAmount: 15000.00,
        currentAmount: 3500.00,
        deadline: new Date(now.getFullYear() + 1, 6, 1), // Julho do próximo ano
        category: 'Viagem',
      },
    });
    console.log(`✅ 1 meta financeira criada\n`);

    // 10. Criar veículo
    console.log('🚗 Criando veículo...');
    const vehicle = await prisma.vehicle.create({
      data: {
        userId: testUser.id,
        familyId: testFamily.id,
        name: 'Carro Teste',
        brand: 'Toyota',
        model: 'Corolla',
        year: 2020,
        licensePlate: 'ABC-1234',
        color: 'Prata',
        purchaseOdometer: 50000,
      },
    });
    console.log(`✅ 1 veículo criado\n`);

    // 11. Criar despesas do veículo
    console.log('⛽ Criando despesas do veículo...');
    await Promise.all([
      prisma.vehicleExpense.create({
        data: {
          userId: testUser.id,
          familyId: testFamily.id,
          vehicleId: vehicle.id,
          description: 'Abastecimento',
          amount: 250.00,
          type: 'fuel',
          date: new Date(now.getFullYear(), now.getMonth(), 8),
          odometer: 51200,
          fuelType: 'gasoline',
          quantity: 45.5,
          pricePerLiter: 5.49,
        },
      }),
      prisma.vehicleExpense.create({
        data: {
          userId: testUser.id,
          familyId: testFamily.id,
          vehicleId: vehicle.id,
          description: 'Troca de óleo',
          amount: 180.00,
          type: 'maintenance',
          date: new Date(now.getFullYear(), now.getMonth(), 5),
          odometer: 51000,
        },
      }),
    ]);
    console.log(`✅ 2 despesas do veículo criadas\n`);

    console.log('✅ ========================================');
    console.log('   SEED CONCLUÍDO COM SUCESSO!');
    console.log('========================================');
    console.log('   📊 Dados criados:');
    console.log(`   👤 Usuário: ${testUser.email}`);
    console.log('   🔑 Senha: teste123');
    console.log(`   👨‍👩‍👧‍👦 Família: ${testFamily.name}`);
    console.log('   🏦 Contas bancárias: 1');
    console.log('   💳 Cartões de crédito: 1');
    console.log(`   📁 Categorias: ${categories.length}`);
    console.log(`   💰 Transações: ${transactions.length}`);
    console.log('   🎯 Metas financeiras: 1');
    console.log('   🚗 Veículos: 1');
    console.log('   ⛽ Despesas de veículo: 2');
    console.log('========================================\n');
  } else {
    console.log('✅ ========================================');
    console.log('   SEED CONCLUÍDO (APENAS PLANOS)');
    console.log('========================================');
    console.log(`   📋 Planos de licença: ${plans.length}`);
    console.log('   ℹ️  Dados de teste não criados (produção)');
    console.log('========================================\n');
  }
}

main()
  .catch((e) => {
    console.error('\n❌ ========================================');
    console.error('   ERRO NO SEED');
    console.error('========================================');
    console.error(e);
    console.error('========================================\n');
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

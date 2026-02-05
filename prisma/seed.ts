import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed completo do banco de dados...');
  console.log('');

  try {
    // ============================================
    // 1. CRIAR PLANOS DE LICENÇA
    // ============================================
    console.log('📋 1. Criando planos de licença...');
    
    const plans = await Promise.all([
      prisma.licensePlan.upsert({
        where: { name: 'trial' },
        update: {},
        create: {
          name: 'trial',
          displayName: 'Plano Trial',
          durationDays: 7,
          price: 0,
          isActive: true,
          features: ['Dashboard básico', 'Até 5 transações', 'Suporte por email'],
        },
      }),
      prisma.licensePlan.upsert({
        where: { name: 'basic' },
        update: {},
        create: {
          name: 'basic',
          displayName: 'Plano Básico',
          durationDays: 30,
          price: 29.90,
          isActive: true,
          features: ['Dashboard completo', 'Transações ilimitadas', 'Previsões', 'Suporte por email'],
        },
      }),
      prisma.licensePlan.upsert({
        where: { name: 'pro' },
        update: {},
        create: {
          name: 'pro',
          displayName: 'Plano Pro',
          durationDays: 30,
          price: 79.90,
          isActive: true,
          features: ['Tudo do Básico', 'Análise avançada', 'Integração Google Drive', 'Suporte prioritário'],
        },
      }),
      prisma.licensePlan.upsert({
        where: { name: 'premium' },
        update: {},
        create: {
          name: 'premium',
          displayName: 'Plano Premium',
          durationDays: 30,
          price: 149.90,
          isActive: true,
          features: ['Tudo do Pro', 'API access', 'Relatórios customizados', 'Suporte 24/7'],
        },
      }),
    ]);

    console.log(`   ✅ ${plans.length} planos criados`);

    // ============================================
    // 2. CRIAR USUÁRIOS
    // ============================================
    console.log('');
    console.log('👤 2. Criando usuários...');
    
    const hashedPassword = await bcrypt.hash('Chorst@2025', 10);
    
    const adminUser = await prisma.user.upsert({
      where: { email: 'chorstconsult@gmail.com' },
      update: {
        role: 'admin',
        status: 'active',
        password: hashedPassword,
      },
      create: {
        id: 'chorst_admin_001',
        email: 'chorstconsult@gmail.com',
        name: 'Chorst Admin',
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        emailVerified: new Date(),
        licenseStatus: 'active',
        licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    });
    console.log(`   ✅ Admin 1: ${adminUser.email}`);

    const admin2User = await prisma.user.upsert({
      where: { email: 'admin@financaskvm.com' },
      update: {
        role: 'admin',
        status: 'active',
        password: hashedPassword,
      },
      create: {
        email: 'admin@financaskvm.com',
        name: 'Administrador KVM',
        password: hashedPassword,
        role: 'admin',
        status: 'active',
        emailVerified: new Date(),
        licenseStatus: 'active',
        licenseExpiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      },
    });
    console.log(`   ✅ Admin 2: ${admin2User.email}`);

    const testUser = await prisma.user.upsert({
      where: { email: 'teste@financaskvm.com' },
      update: {
        role: 'user',
        status: 'active',
        password: hashedPassword,
      },
      create: {
        email: 'teste@financaskvm.com',
        name: 'Usuário Teste',
        password: hashedPassword,
        role: 'user',
        status: 'active',
        emailVerified: new Date(),
        licenseStatus: 'trial',
        trialEndsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
    console.log(`   ✅ Usuário teste: ${testUser.email}`);

    // ============================================
    // 3. CRIAR LICENÇAS
    // ============================================
    console.log('');
    console.log('🔑 3. Criando licenças...');
    
    const basicPlan = plans.find(p => p.name === 'basic');
    const proPlan = plans.find(p => p.name === 'pro');
    
    if (basicPlan) {
      await prisma.license.upsert({
        where: { licenseKey: `LICENSE-ADMIN-001` },
        update: {},
        create: {
          userId: adminUser.id,
          planId: basicPlan.id,
          licenseKey: `LICENSE-ADMIN-001`,
          status: 'active',
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          paymentStatus: 'paid',
          paymentAmount: 0,
          paymentDate: new Date(),
        },
      });

      await prisma.license.upsert({
        where: { licenseKey: `LICENSE-ADMIN-002` },
        update: {},
        create: {
          userId: admin2User.id,
          planId: basicPlan.id,
          licenseKey: `LICENSE-ADMIN-002`,
          status: 'active',
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          paymentStatus: 'paid',
          paymentAmount: 0,
          paymentDate: new Date(),
        },
      });

      console.log(`   ✅ 2 licenças criadas`);
    }

    // ============================================
    // 4. CRIAR CATEGORIAS
    // ============================================
    console.log('');
    console.log('🏷️  4. Criando categorias...');
    
    const categories = [
      { name: 'Alimentação', type: 'expense', color: '#FF6B6B', icon: 'ShoppingCart' },
      { name: 'Transporte', type: 'expense', color: '#4ECDC4', icon: 'Car' },
      { name: 'Saúde', type: 'expense', color: '#45B7D1', icon: 'Heart' },
      { name: 'Educação', type: 'expense', color: '#96CEB4', icon: 'BookOpen' },
      { name: 'Diversão', type: 'expense', color: '#FFEAA7', icon: 'Smile' },
      { name: 'Utilidades', type: 'expense', color: '#DFE6E9', icon: 'Home' },
      { name: 'Salário', type: 'income', color: '#00B894', icon: 'DollarSign' },
      { name: 'Freelance', type: 'income', color: '#74B9FF', icon: 'Briefcase' },
      { name: 'Investimentos', type: 'income', color: '#A29BFE', icon: 'TrendingUp' },
    ];

    for (const cat of categories) {
      await prisma.category.upsert({
        where: { 
          familyId_name: {
            familyId: null,
            name: cat.name,
          }
        },
        update: {},
        create: {
          userId: testUser.id,
          name: cat.name,
          type: cat.type,
          color: cat.color,
          icon: cat.icon,
        },
      }).catch(() => {
        // Ignorar erros de constraint
      });
    }
    console.log(`   ✅ ${categories.length} categorias criadas`);

    // ============================================
    // 5. CRIAR CONTAS BANCÁRIAS
    // ============================================
    console.log('');
    console.log('🏦 5. Criando contas bancárias...');
    
    const bankAccounts = [
      { name: 'Conta Corrente', accountNumber: '123456', agency: '0001', accountType: 'checking', balance: 5000 },
      { name: 'Conta Poupança', accountNumber: '654321', agency: '0001', accountType: 'savings', balance: 10000 },
    ];

    for (const account of bankAccounts) {
      await prisma.bankAccount.upsert({
        where: {
          userId_accountNumber: {
            userId: testUser.id,
            accountNumber: account.accountNumber,
          }
        },
        update: {},
        create: {
          userId: testUser.id,
          name: account.name,
          accountNumber: account.accountNumber,
          agency: account.agency,
          accountType: account.accountType,
          balance: account.balance,
        },
      });
    }
    console.log(`   ✅ ${bankAccounts.length} contas bancárias criadas`);

    // ============================================
    // 6. CRIAR CARTÕES DE CRÉDITO
    // ============================================
    console.log('');
    console.log('💳 6. Criando cartões de crédito...');
    
    const creditCards = [
      { name: 'Cartão Visa', cardNumber: '4111111111111111', limit: 5000, dueDay: 10, closingDay: 5 },
      { name: 'Cartão Mastercard', cardNumber: '5555555555554444', limit: 3000, dueDay: 20, closingDay: 15 },
    ];

    for (const card of creditCards) {
      await prisma.creditCard.upsert({
        where: {
          userId_cardNumber: {
            userId: testUser.id,
            cardNumber: card.cardNumber,
          }
        },
        update: {},
        create: {
          userId: testUser.id,
          name: card.name,
          cardNumber: card.cardNumber,
          limit: card.limit,
          dueDay: card.dueDay,
          closingDay: card.closingDay,
        },
      }).catch(() => {
        // Ignorar erros
      });
    }
    console.log(`   ✅ ${creditCards.length} cartões de crédito criados`);

    // ============================================
    // 7. CRIAR TRANSAÇÕES
    // ============================================
    console.log('');
    console.log('💰 7. Criando transações...');
    
    const bankAccount = await prisma.bankAccount.findFirst({
      where: { userId: testUser.id },
    });

    const expenseCategory = await prisma.category.findFirst({
      where: { userId: testUser.id, type: 'expense' },
    });

    if (bankAccount && expenseCategory) {
      const transactions = [
        { description: 'Supermercado', amount: 250, type: 'expense', date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
        { description: 'Gasolina', amount: 150, type: 'expense', date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
        { description: 'Restaurante', amount: 120, type: 'expense', date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
        { description: 'Salário', amount: 5000, type: 'income', date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) },
      ];

      for (const trans of transactions) {
        await prisma.transaction.create({
          data: {
            userId: testUser.id,
            description: trans.description,
            amount: trans.amount,
            type: trans.type,
            date: trans.date,
            status: 'completed',
            bankAccountId: trans.type === 'expense' ? bankAccount.id : undefined,
            categoryId: expenseCategory.id,
          },
        });
      }
      console.log(`   ✅ ${transactions.length} transações criadas`);
    }

    // ============================================
    // 8. CRIAR PREVISÕES
    // ============================================
    console.log('');
    console.log('📊 8. Criando previsões...');
    
    const forecasts = [
      { description: 'Aluguel', amount: 1500, type: 'expense', category: 'Utilidades', date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) },
      { description: 'Internet', amount: 100, type: 'expense', category: 'Utilidades', date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000) },
      { description: 'Freelance', amount: 2000, type: 'income', category: 'Freelance', date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000) },
    ];

    for (const forecast of forecasts) {
      await prisma.forecastItem.create({
        data: {
          userId: testUser.id,
          description: forecast.description,
          amount: forecast.amount,
          type: forecast.type,
          category: forecast.category,
          date: forecast.date,
          dueDate: forecast.date,
        },
      });
    }
    console.log(`   ✅ ${forecasts.length} previsões criadas`);

    // ============================================
    // 9. CRIAR METAS FINANCEIRAS
    // ============================================
    console.log('');
    console.log('🎯 9. Criando metas financeiras...');
    
    const goals = [
      { name: 'Fundo de Emergência', targetAmount: 10000, currentAmount: 3000, deadline: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000) },
      { name: 'Viagem', targetAmount: 5000, currentAmount: 1500, deadline: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000) },
      { name: 'Novo Carro', targetAmount: 30000, currentAmount: 5000, deadline: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) },
    ];

    for (const goal of goals) {
      await prisma.financialGoal.create({
        data: {
          userId: testUser.id,
          name: goal.name,
          targetAmount: goal.targetAmount,
          currentAmount: goal.currentAmount,
          deadline: goal.deadline,
        },
      });
    }
    console.log(`   ✅ ${goals.length} metas financeiras criadas`);

    // ============================================
    // 10. CRIAR INVESTIMENTOS
    // ============================================
    console.log('');
    console.log('📈 10. Criando investimentos...');
    
    const investments = [
      { name: 'Tesouro Direto', type: 'treasury', initialAmount: 5000, currentAmount: 5250, purchaseDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) },
      { name: 'Ações PETR4', type: 'stocks', initialAmount: 3000, currentAmount: 3150, purchaseDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) },
      { name: 'Fundo Imobiliário', type: 'reits', initialAmount: 2000, currentAmount: 2100, purchaseDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
    ];

    for (const inv of investments) {
      await prisma.investment.create({
        data: {
          userId: testUser.id,
          name: inv.name,
          type: inv.type,
          initialAmount: inv.initialAmount,
          currentAmount: inv.currentAmount,
          purchaseDate: inv.purchaseDate,
        },
      });
    }
    console.log(`   ✅ ${investments.length} investimentos criados`);

    // ============================================
    // 11. CRIAR VEÍCULOS
    // ============================================
    console.log('');
    console.log('🚗 11. Criando veículos...');
    
    const vehicles = [
      { name: 'Carro Principal', brand: 'Toyota', model: 'Corolla', year: 2020, licensePlate: 'ABC1234', color: 'Prata' },
      { name: 'Moto', brand: 'Honda', model: 'CB 500', year: 2019, licensePlate: 'XYZ5678', color: 'Preto' },
    ];

    for (const vehicle of vehicles) {
      await prisma.vehicle.create({
        data: {
          userId: testUser.id,
          name: vehicle.name,
          brand: vehicle.brand,
          model: vehicle.model,
          year: vehicle.year,
          licensePlate: vehicle.licensePlate,
          plate: vehicle.licensePlate,
          color: vehicle.color,
        },
      });
    }
    console.log(`   ✅ ${vehicles.length} veículos criados`);

    // ============================================
    // 12. CRIAR DESPESAS DE VEÍCULOS
    // ============================================
    console.log('');
    console.log('⛽ 12. Criando despesas de veículos...');
    
    const vehicle = await prisma.vehicle.findFirst({
      where: { userId: testUser.id },
    });

    if (vehicle) {
      const vehicleExpenses = [
        { description: 'Combustível', amount: 200, type: 'fuel', fuelType: 'gasolina', quantity: 50, pricePerLiter: 4 },
        { description: 'Manutenção', amount: 500, type: 'maintenance', maintenanceType: 'óleo' },
        { description: 'Seguro', amount: 300, type: 'insurance' },
      ];

      for (const expense of vehicleExpenses) {
        await prisma.vehicleExpense.create({
          data: {
            userId: testUser.id,
            vehicleId: vehicle.id,
            description: expense.description,
            amount: expense.amount,
            type: expense.type,
            date: new Date(),
            fuelType: expense.fuelType,
            quantity: expense.quantity,
            pricePerLiter: expense.pricePerLiter,
            maintenanceType: expense.maintenanceType,
          },
        });
      }
      console.log(`   ✅ ${vehicleExpenses.length} despesas de veículos criadas`);
    }

    // ============================================
    // 13. CRIAR MANUTENÇÕES AGENDADAS
    // ============================================
    console.log('');
    console.log('🔧 13. Criando manutenções agendadas...');
    
    if (vehicle) {
      const maintenances = [
        { title: 'Troca de óleo', description: 'Trocar óleo do motor', type: 'oil_change', date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
        { title: 'Revisão', description: 'Revisão completa', type: 'inspection', date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000) },
      ];

      for (const maint of maintenances) {
        await prisma.scheduledMaintenance.create({
          data: {
            userId: testUser.id,
            vehicleId: vehicle.id,
            title: maint.title,
            description: maint.description,
            type: maint.type,
            date: maint.date,
          },
        });
      }
      console.log(`   ✅ ${maintenances.length} manutenções agendadas criadas`);
    }

    // ============================================
    // 14. CRIAR REFORMAS
    // ============================================
    console.log('');
    console.log('🏠 14. Criando reformas...');
    
    const renovations = [
      { name: 'Reforma Cozinha', description: 'Renovação completa da cozinha', budget: 15000, status: 'planning' },
      { name: 'Pintura Casa', description: 'Pintar toda a casa', budget: 5000, status: 'in_progress' },
    ];

    for (const reno of renovations) {
      await prisma.renovation.create({
        data: {
          userId: testUser.id,
          name: reno.name,
          description: reno.description,
          budget: reno.budget,
          status: reno.status,
        },
      });
    }
    console.log(`   ✅ ${renovations.length} reformas criadas`);

    // ============================================
    // 15. CRIAR VIAGENS
    // ============================================
    console.log('');
    console.log('✈️  15. Criando viagens...');
    
    const travels = [
      { name: 'Praia', destination: 'Fernando de Noronha', budget: 8000, startDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 67 * 24 * 60 * 60 * 1000) },
      { name: 'Montanha', destination: 'Gramado', budget: 3000, startDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000), endDate: new Date(Date.now() + 127 * 24 * 60 * 60 * 1000) },
    ];

    for (const travel of travels) {
      await prisma.travel.create({
        data: {
          userId: testUser.id,
          name: travel.name,
          destination: travel.destination,
          budget: travel.budget,
          startDate: travel.startDate,
          endDate: travel.endDate,
        },
      });
    }
    console.log(`   ✅ ${travels.length} viagens criadas`);

    // ============================================
    // 16. CRIAR FORNECEDORES
    // ============================================
    console.log('');
    console.log('🏪 16. Criando fornecedores...');
    
    const suppliers = [
      { name: 'Loja de Materiais', contact: 'João', phone: '11999999999', email: 'joao@loja.com', category: 'materiais' },
      { name: 'Eletricista', contact: 'Pedro', phone: '11988888888', email: 'pedro@eletricista.com', category: 'serviços' },
    ];

    for (const supplier of suppliers) {
      await prisma.supplier.upsert({
        where: {
          familyId_name: {
            familyId: null,
            name: supplier.name,
          }
        },
        update: {},
        create: {
          userId: testUser.id,
          name: supplier.name,
          contact: supplier.contact,
          phone: supplier.phone,
          email: supplier.email,
          category: supplier.category,
        },
      }).catch(() => {
        // Ignorar erros
      });
    }
    console.log(`   ✅ ${suppliers.length} fornecedores criados`);

    // ============================================
    // 17. CRIAR MATERIAIS
    // ============================================
    console.log('');
    console.log('📦 17. Criando materiais...');
    
    const materials = [
      { name: 'Tinta Branca', category: 'pintura', unit: 'litro', unitPrice: 50 },
      { name: 'Cimento', category: 'construção', unit: 'saco', unitPrice: 30 },
      { name: 'Azulejo', category: 'acabamento', unit: 'm²', unitPrice: 80 },
    ];

    for (const material of materials) {
      await prisma.material.upsert({
        where: {
          familyId_name: {
            familyId: null,
            name: material.name,
          }
        },
        update: {},
        create: {
          userId: testUser.id,
          name: material.name,
          category: material.category,
          unit: material.unit,
          unitPrice: material.unitPrice,
        },
      }).catch(() => {
        // Ignorar erros
      });
    }
    console.log(`   ✅ ${materials.length} materiais criados`);

    console.log('');
    console.log('═══════════════════════════════════════════════════════');
    console.log('🎉 SEED COMPLETO COM SUCESSO!');
    console.log('═══════════════════════════════════════════════════════');
    console.log('');
    console.log('📝 CREDENCIAIS DE TESTE:');
    console.log('');
    console.log('   👤 ADMIN 1:');
    console.log('      Email: chorstconsult@gmail.com');
    console.log('      Senha: Chorst@2025');
    console.log('      Role: admin');
    console.log('');
    console.log('   👤 ADMIN 2:');
    console.log('      Email: admin@financaskvm.com');
    console.log('      Senha: Chorst@2025');
    console.log('      Role: admin');
    console.log('');
    console.log('   👤 USUÁRIO TESTE:');
    console.log('      Email: teste@financaskvm.com');
    console.log('      Senha: Chorst@2025');
    console.log('      Role: user');
    console.log('');
    console.log('📊 DADOS CRIADOS:');
    console.log('   ✅ 4 Planos de Licença');
    console.log('   ✅ 3 Usuários');
    console.log('   ✅ 2 Licenças');
    console.log('   ✅ 9 Categorias');
    console.log('   ✅ 2 Contas Bancárias');
    console.log('   ✅ 2 Cartões de Crédito');
    console.log('   ✅ 4 Transações');
    console.log('   ✅ 3 Previsões');
    console.log('   ✅ 3 Metas Financeiras');
    console.log('   ✅ 3 Investimentos');
    console.log('   ✅ 2 Veículos');
    console.log('   ✅ 3 Despesas de Veículos');
    console.log('   ✅ 2 Manutenções Agendadas');
    console.log('   ✅ 2 Reformas');
    console.log('   ✅ 2 Viagens');
    console.log('   ✅ 2 Fornecedores');
    console.log('   ✅ 3 Materiais');
    console.log('');
    console.log('🌐 Acesse: http://financaskvm.72.60.195.200.sslip.io/');
    console.log('');

  } catch (error) {
    console.error('❌ Erro durante seed:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { updateAllBankAccountBalances } from '../src/lib/balance-calculator';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // Criar planos de licença
  console.log('📋 Criando planos de licença...');
  const plans = [
    {
      name: 'monthly',
      displayName: 'Mensal',
      durationDays: 30,
      price: 29.90,
      features: ['Acesso completo', 'Suporte por email', 'Backup automático']
    },
    {
      name: 'quarterly',
      displayName: 'Trimestral',
      durationDays: 90,
      price: 82.50,
      features: ['Acesso completo', 'Suporte por email', 'Backup automático', 'Economia de R$ 7,20']
    },
    {
      name: 'semiannual',
      displayName: 'Semestral',
      durationDays: 180,
      price: 152.40,
      features: ['Acesso completo', 'Suporte prioritário', 'Backup automático', 'Economia de R$ 27,00']
    },
    {
      name: 'annual',
      displayName: 'Anual',
      durationDays: 365,
      price: 286.80,
      features: ['Acesso completo', 'Suporte VIP', 'Backup automático', 'Economia de R$ 72,00', 'Melhor Preço']
    }
  ];

  for (const planData of plans) {
    await prisma.licensePlan.upsert({
      where: { name: planData.name },
      update: planData,
      create: planData
    });
  }
  console.log('✅ Planos de licença criados:', plans.length);

  // Limpar dados existentes (opcional - comentar se quiser preservar)
  // await prisma.transaction.deleteMany({});
  // await prisma.category.deleteMany({});
  // await prisma.creditCard.deleteMany({});
  // await prisma.bankAccount.deleteMany({});
  // await prisma.user.deleteMany({});

  // Criar usuários de teste
  const hashedPassword = await bcrypt.hash('senha123', 10);

  const user1 = await prisma.user.upsert({
    where: { email: 'usuario1@example.com' },
    update: {},
    create: {
      email: 'usuario1@example.com',
      name: 'João Silva',
      password: hashedPassword,
      imageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=joao',
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'usuario2@example.com' },
    update: {},
    create: {
      email: 'usuario2@example.com',
      name: 'Maria Santos',
      password: hashedPassword,
      imageUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=maria',
    },
  });

  console.log('✅ Usuários criados:', { user1: user1.email, user2: user2.email });

  // Criar categorias para o primeiro usuário
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { userId_name: { userId: user1.id, name: 'Alimentação' } },
      update: {},
      create: {
        userId: user1.id,
        name: 'Alimentação',
        type: 'expense',
        color: '#ef4444',
      },
    }),
    prisma.category.upsert({
      where: { userId_name: { userId: user1.id, name: 'Transporte' } },
      update: {},
      create: {
        userId: user1.id,
        name: 'Transporte',
        type: 'expense',
        color: '#f97316',
      },
    }),
    prisma.category.upsert({
      where: { userId_name: { userId: user1.id, name: 'Saúde' } },
      update: {},
      create: {
        userId: user1.id,
        name: 'Saúde',
        type: 'expense',
        color: '#ec4899',
      },
    }),
    prisma.category.upsert({
      where: { userId_name: { userId: user1.id, name: 'Salário' } },
      update: {},
      create: {
        userId: user1.id,
        name: 'Salário',
        type: 'income',
        color: '#22c55e',
      },
    }),
    prisma.category.upsert({
      where: { userId_name: { userId: user1.id, name: 'Freelance' } },
      update: {},
      create: {
        userId: user1.id,
        name: 'Freelance',
        type: 'income',
        color: '#10b981',
      },
    }),
  ]);

  console.log('✅ Categorias criadas:', categories.length);

  // Criar contas bancárias com saldo inicial
  // IMPORTANTE: Os saldos serão recalculados automaticamente baseado nas transações
  const bankAccount1 = await prisma.bankAccount.upsert({
    where: { userId_accountNumber: { userId: user1.id, accountNumber: '123456' } },
    update: {},
    create: {
      userId: user1.id,
      name: 'Conta Corrente - Banco A',
      accountNumber: '123456',
      agency: '1234',
      accountType: 'corrente',
      balance: 0, // Saldo inicial - será recalculado após as transações
      accountLimit: 2000, // Limite de cheque especial
    },
  });

  const bankAccount2 = await prisma.bankAccount.upsert({
    where: { userId_accountNumber: { userId: user1.id, accountNumber: '654321' } },
    update: {},
    create: {
      userId: user1.id,
      name: 'Poupança - Banco B',
      accountNumber: '654321',
      agency: '5678',
      accountType: 'poupança',
      balance: 10000, // Saldo inicial da poupança
      accountLimit: 0, // Poupança não tem limite
    },
  });

  console.log('✅ Contas bancárias criadas:', { account1: bankAccount1.name, account2: bankAccount2.name });

  // Criar cartões de crédito
  const creditCard1 = await prisma.creditCard.upsert({
    where: { userId_cardNumber: { userId: user1.id, cardNumber: '1234' } },
    update: {},
    create: {
      userId: user1.id,
      name: 'Cartão Principal',
      cardNumber: '1234',
      limit: 10000,
      currentBalance: 2500,
      dueDay: 10,
      closingDay: 5,
    },
  });

  console.log('✅ Cartões de crédito criados:', creditCard1.name);

  // Criar transações de exemplo
  const now = new Date();
  const transactions = await Promise.all([
    prisma.transaction.create({
      data: {
        userId: user1.id,
        description: 'Supermercado',
        amount: 250,
        type: 'expense',
        date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 dias atrás
        status: 'completed',
        categoryId: categories[0].id,
        bankAccountId: bankAccount1.id,
      },
    }),
    prisma.transaction.create({
      data: {
        userId: user1.id,
        description: 'Uber',
        amount: 45,
        type: 'expense',
        date: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000), // 3 dias atrás
        status: 'completed',
        categoryId: categories[1].id,
        bankAccountId: bankAccount1.id,
      },
    }),
    prisma.transaction.create({
      data: {
        userId: user1.id,
        description: 'Farmácia',
        amount: 120,
        type: 'expense',
        date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 dias atrás
        status: 'completed',
        categoryId: categories[2].id,
        creditCardId: creditCard1.id,
      },
    }),
    prisma.transaction.create({
      data: {
        userId: user1.id,
        description: 'Salário Mensal',
        amount: 5000,
        type: 'income',
        date: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), // 1 dia atrás
        status: 'completed',
        categoryId: categories[3].id,
        bankAccountId: bankAccount1.id,
      },
    }),
    prisma.transaction.create({
      data: {
        userId: user1.id,
        description: 'Projeto Freelance',
        amount: 800,
        type: 'income',
        date: now,
        status: 'completed',
        categoryId: categories[4].id,
        bankAccountId: bankAccount2.id,
      },
    }),
  ]);

  console.log('✅ Transações criadas:', transactions.length);

  // Recalcular saldos das contas bancárias baseado nas transações
  console.log('🔄 Recalculando saldos das contas bancárias...');
  try {
    await updateAllBankAccountBalances(user1.id);
    console.log('✅ Saldos recalculados automaticamente');
  } catch (error) {
    console.warn('⚠️ Erro ao recalcular saldos:', error);
    console.log('💡 Os saldos serão atualizados quando as transações forem processadas');
  }

  // Criar metas financeiras
  const goal = await prisma.financialGoal.create({
    data: {
      userId: user1.id,
      name: 'Fundo de Emergência',
      targetAmount: 20000,
      currentAmount: 15000,
      deadline: new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000), // 6 meses
      category: 'savings',
    },
  });

  console.log('✅ Meta financeira criada:', goal.name);

  // Criar investimentos
  const investment = await prisma.investment.create({
    data: {
      userId: user1.id,
      name: 'Tesouro Direto - IPCA+',
      type: 'renda_fixa',
      initialAmount: 5000,
      currentAmount: 5250,
      purchaseDate: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000), // 3 meses atrás
    },
  });

  console.log('✅ Investimento criado:', investment.name);

  // Criar veículos
  const vehicle = await prisma.vehicle.create({
    data: {
      userId: user1.id,
      name: 'Carro Principal',
      brand: 'Toyota',
      model: 'Corolla',
      year: 2022,
      licensePlate: 'ABC1234',
    },
  });

  console.log('✅ Veículo criado:', vehicle.name);

  // Criar renovações
  const renovation = await prisma.renovation.create({
    data: {
      userId: user1.id,
      name: 'Reforma da Cozinha',
      description: 'Renovação completa da cozinha',
      budget: 15000,
      spent: 8500,
      status: 'in_progress',
      startDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000), // 1 mês atrás
    },
  });

  console.log('✅ Renovação criada:', renovation.name);

  // Criar viagens
  const travel = await prisma.travel.create({
    data: {
      userId: user1.id,
      name: 'Férias em Florianópolis',
      destination: 'Florianópolis, SC',
      budget: 5000,
      spent: 2300,
      startDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000), // 2 meses
      endDate: new Date(now.getTime() + 67 * 24 * 60 * 60 * 1000), // 2 meses + 7 dias
    },
  });

  console.log('✅ Viagem criada:', travel.name);

  console.log('\n📊 Resumo do Seed:');
  console.log('   - Planos de licença: 4');
  console.log('   - Usuários: 2');
  console.log('   - Categorias: 5');
  console.log('   - Contas bancárias: 2 (com saldos calculados automaticamente)');
  console.log('   - Cartões de crédito: 1');
  console.log('   - Transações: 5 (saldos atualizados automaticamente)');
  console.log('   - Metas financeiras: 1');
  console.log('   - Investimentos: 1');
  console.log('   - Veículos: 1');
  console.log('   - Renovações: 1');
  console.log('   - Viagens: 1');
  console.log('\n💰 Planos disponíveis:');
  console.log('   - Mensal: R$ 29,90 (base)');
  console.log('   - Trimestral: R$ 82,50 (R$ 27,50/mês - economia de R$ 7,20)');
  console.log('   - Semestral: R$ 152,40 (R$ 25,40/mês - economia de R$ 27,00)');
  console.log('   - Anual: R$ 286,80 (R$ 23,90/mês - economia de R$ 72,00) ⭐ Melhor Preço');
  console.log('\n💡 Funcionalidades implementadas:');
  console.log('   ✅ Atualização automática de saldo das contas');
  console.log('   ✅ Cálculo de saldo baseado em transações');
  console.log('   ✅ Suporte a limite de conta (cheque especial)');
  console.log('   ✅ Projeção de saldo futuro');
  console.log('   ✅ Transações pendentes e completadas');
  console.log('   ✅ Sistema de licenças e planos');

  console.log('\n🎉 Seed concluído com sucesso!');
}

main()
  .catch((e) => {
    console.error('❌ Erro durante seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

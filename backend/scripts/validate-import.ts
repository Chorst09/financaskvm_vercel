import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function validateImport(userId: string) {
  try {
    console.log('🔍 Validando dados importados...')
    console.log(`👤 Usuário: ${userId}`)
    console.log('')

    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!user) {
      throw new Error(`Usuário não encontrado: ${userId}`)
    }

    console.log(`✅ Usuário: ${user.email}`)
    console.log('')

    // Contar registros
    const [
      bankAccountsCount,
      creditCardsCount,
      categoriesCount,
      transactionsCount,
      vehiclesCount,
      goalsCount,
    ] = await Promise.all([
      prisma.bankAccount.count({ where: { userId } }),
      prisma.creditCard.count({ where: { userId } }),
      prisma.category.count({ where: { userId } }),
      prisma.transaction.count({ where: { userId } }),
      prisma.vehicle.count({ where: { userId } }),
      prisma.financialGoal.count({ where: { userId } }),
    ])

    console.log('📊 Dados encontrados:')
    console.log(`   🏦 Contas bancárias: ${bankAccountsCount}`)
    console.log(`   💳 Cartões de crédito: ${creditCardsCount}`)
    console.log(`   🏷️  Categorias: ${categoriesCount}`)
    console.log(`   💰 Transações: ${transactionsCount}`)
    console.log(`   🚗 Veículos: ${vehiclesCount}`)
    console.log(`   🎯 Metas financeiras: ${goalsCount}`)
    console.log('')

    // Validar transações
    const transactionsWithoutCategory = await prisma.transaction.count({
      where: {
        userId,
        categoryId: null,
      },
    })

    const transactionsWithoutAccount = await prisma.transaction.count({
      where: {
        userId,
        bankAccountId: null,
        creditCardId: null,
      },
    })

    console.log('⚠️  Avisos:')
    if (transactionsWithoutCategory > 0) {
      console.log(`   - ${transactionsWithoutCategory} transações sem categoria`)
    }
    if (transactionsWithoutAccount > 0) {
      console.log(`   - ${transactionsWithoutAccount} transações sem conta/cartão`)
    }
    if (transactionsWithoutCategory === 0 && transactionsWithoutAccount === 0) {
      console.log('   ✅ Nenhum aviso encontrado')
    }
    console.log('')

    // Calcular totais
    const incomeTotal = await prisma.transaction.aggregate({
      where: {
        userId,
        type: 'income',
      },
      _sum: {
        amount: true,
      },
    })

    const expenseTotal = await prisma.transaction.aggregate({
      where: {
        userId,
        type: 'expense',
      },
      _sum: {
        amount: true,
      },
    })

    console.log('💵 Totais:')
    console.log(`   📈 Receitas: R$ ${(incomeTotal._sum.amount || 0).toFixed(2)}`)
    console.log(`   📉 Despesas: R$ ${Math.abs(expenseTotal._sum.amount || 0).toFixed(2)}`)
    console.log(`   💰 Saldo: R$ ${((incomeTotal._sum.amount || 0) + (expenseTotal._sum.amount || 0)).toFixed(2)}`)
    console.log('')

    // Listar contas bancárias
    if (bankAccountsCount > 0) {
      console.log('🏦 Contas bancárias:')
      const accounts = await prisma.bankAccount.findMany({
        where: { userId },
        select: {
          name: true,
          accountType: true,
          balance: true,
        },
      })
      accounts.forEach((account) => {
        console.log(`   - ${account.name} (${account.accountType}): R$ ${account.balance.toFixed(2)}`)
      })
      console.log('')
    }

    // Listar cartões de crédito
    if (creditCardsCount > 0) {
      console.log('💳 Cartões de crédito:')
      const cards = await prisma.creditCard.findMany({
        where: { userId },
        select: {
          name: true,
          limit: true,
          currentBalance: true,
          dueDay: true,
        },
      })
      cards.forEach((card) => {
        console.log(`   - ${card.name}: Limite R$ ${card.limit.toFixed(2)} | Vencimento dia ${card.dueDay}`)
      })
      console.log('')
    }

    console.log('✅ Validação concluída!')
    console.log('')
    console.log('💡 Próximos passos:')
    console.log('   1. Acesse o sistema e verifique visualmente os dados')
    console.log('   2. Teste as funcionalidades principais')
    console.log('   3. Corrija manualmente dados inconsistentes, se necessário')
    console.log('')

  } catch (error) {
    console.error('❌ Erro na validação:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Uso do script
const userId = process.argv[2]

if (!userId) {
  console.error('❌ Uso: npm run validate-import <userId>')
  console.error('💡 Exemplo: npm run validate-import cm4xqvwxe0000uxwz1234abcd')
  process.exit(1)
}

validateImport(userId)
  .then(() => {
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Erro fatal:', error)
    process.exit(1)
  })

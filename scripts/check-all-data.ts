import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function checkAllData() {
  try {
    console.log('🔍 Verificando todos os dados do sistema...\n')

    // Contar usuários
    const users = await prisma.user.count()
    console.log(`👥 Usuários: ${users}`)

    // Contar famílias
    const families = await prisma.family.count()
    console.log(`👨‍👩‍👧‍👦 Famílias: ${families}`)

    // Contar contas bancárias
    const bankAccounts = await prisma.bankAccount.count()
    console.log(`📊 Contas bancárias: ${bankAccounts}`)

    // Contar cartões de crédito
    const creditCards = await prisma.creditCard.count()
    console.log(`💳 Cartões de crédito: ${creditCards}`)

    // Contar categorias
    const categories = await prisma.category.count()
    console.log(`🏷️  Categorias: ${categories}`)

    // Contar transações
    const transactions = await prisma.transaction.count()
    console.log(`💰 Transações: ${transactions}`)

    // Contar previsões
    const forecastItems = await prisma.forecastItem.count()
    console.log(`📅 Itens de previsão: ${forecastItems}`)

    // Contar veículos
    const vehicles = await prisma.vehicle.count()
    console.log(`🚗 Veículos: ${vehicles}`)

    // Contar despesas de veículos
    const vehicleExpenses = await prisma.vehicleExpense.count()
    console.log(`⛽ Despesas de veículos: ${vehicleExpenses}`)

    // Contar investimentos
    const investments = await prisma.investment.count()
    console.log(`📈 Investimentos: ${investments}`)

    // Contar metas financeiras
    const financialGoals = await prisma.financialGoal.count()
    console.log(`🎯 Metas financeiras: ${financialGoals}`)

    console.log('\n' + '='.repeat(60))

    // Mostrar detalhes das contas bancárias
    if (bankAccounts > 0) {
      console.log('\n📊 CONTAS BANCÁRIAS:')
      const accounts = await prisma.bankAccount.findMany({
        include: {
          user: { select: { email: true } }
        }
      })
      accounts.forEach(acc => {
        console.log(`  • ${acc.name} - Saldo: R$ ${acc.balance.toFixed(2)} (${acc.user.email})`)
      })
    }

    // Mostrar detalhes dos cartões
    if (creditCards > 0) {
      console.log('\n💳 CARTÕES DE CRÉDITO:')
      const cards = await prisma.creditCard.findMany({
        include: {
          user: { select: { email: true } }
        }
      })
      cards.forEach(card => {
        console.log(`  • ${card.name} - Limite: R$ ${card.limit.toFixed(2)} (${card.user.email})`)
      })
    }

    // Mostrar resumo de transações
    if (transactions > 0) {
      console.log('\n💰 TRANSAÇÕES:')
      const totalIncome = await prisma.transaction.aggregate({
        where: { type: 'income' },
        _sum: { amount: true }
      })
      const totalExpense = await prisma.transaction.aggregate({
        where: { type: 'expense' },
        _sum: { amount: true }
      })
      console.log(`  • Receitas: R$ ${(totalIncome._sum.amount || 0).toFixed(2)}`)
      console.log(`  • Despesas: R$ ${(totalExpense._sum.amount || 0).toFixed(2)}`)
      console.log(`  • Saldo: R$ ${((totalIncome._sum.amount || 0) - (totalExpense._sum.amount || 0)).toFixed(2)}`)
    }

  } catch (error) {
    console.error('❌ Erro ao verificar dados:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkAllData()

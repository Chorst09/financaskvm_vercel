import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function checkDashboardData() {
  try {
    const user = await prisma.user.findFirst({
      where: { email: 'chorstconsult@gmail.com' }
    })
    
    if (!user) {
      console.log('❌ Usuário não encontrado')
      return
    }
    
    // Buscar família do usuário
    const familyMember = await prisma.familyMember.findFirst({
      where: { userId: user.id },
      include: { family: true }
    })
    
    if (!familyMember) {
      console.log('❌ Família não encontrada')
      return
    }
    
    const familyId = familyMember.familyId
    
    console.log('👤 Usuário:', user.email)
    console.log('👨‍👩‍👧‍👦 Família:', familyMember.family.name)
    console.log('🆔 Family ID:', familyId)
    console.log()
    
    // Verificar transações por mês
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
    
    console.log('📅 Período:', startOfMonth.toLocaleDateString('pt-BR'), 'a', endOfMonth.toLocaleDateString('pt-BR'))
    console.log()
    
    const transactions = await prisma.transaction.findMany({
      where: {
        familyId,
        date: {
          gte: startOfMonth,
          lte: endOfMonth
        }
      },
      include: {
        category: true
      },
      orderBy: {
        date: 'desc'
      }
    })
    
    console.log('💰 Transações no mês atual (Janeiro 2026):', transactions.length)
    
    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
    const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + Math.abs(t.amount), 0)
    
    console.log('   📈 Receitas:', 'R$', income.toFixed(2))
    console.log('   📉 Despesas:', 'R$', expense.toFixed(2))
    console.log('   💰 Balanço:', 'R$', (income - expense).toFixed(2))
    console.log()
    
    // Listar transações
    if (transactions.length > 0) {
      console.log('📋 Transações do mês:')
      transactions.forEach(t => {
        const type = t.type === 'income' ? '📈' : '📉'
        const date = new Date(t.date).toLocaleDateString('pt-BR')
        const category = t.category ? ` [${t.category.name}]` : ''
        console.log(`   ${type} ${t.description}${category} - R$ ${t.amount.toFixed(2)} (${date})`)
      })
    } else {
      console.log('⚠️  Nenhuma transação encontrada no mês atual')
    }
    
    // Verificar todas as transações (qualquer mês)
    const allTransactions = await prisma.transaction.findMany({
      where: { familyId },
      orderBy: { date: 'desc' },
      take: 10
    })
    
    console.log()
    console.log('📊 Total de transações (todos os períodos):', await prisma.transaction.count({ where: { familyId } }))
    
    if (allTransactions.length > 0) {
      console.log()
      console.log('🔍 Últimas 10 transações (qualquer período):')
      allTransactions.forEach(t => {
        const type = t.type === 'income' ? '📈' : '📉'
        const date = new Date(t.date).toLocaleDateString('pt-BR')
        console.log(`   ${type} ${t.description} - R$ ${t.amount.toFixed(2)} (${date})`)
      })
    }
    
    // Verificar previsões
    console.log()
    const forecastItems = await prisma.forecastItem.count({ where: { familyId } })
    console.log('📅 Itens de previsão:', forecastItems)
    
    // Verificar contas e cartões
    const bankAccounts = await prisma.bankAccount.count({ where: { familyId } })
    const creditCards = await prisma.creditCard.count({ where: { familyId } })
    console.log('🏦 Contas bancárias:', bankAccounts)
    console.log('💳 Cartões de crédito:', creditCards)
    
  } catch (error) {
    console.error('❌ Erro:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkDashboardData()

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function checkData() {
  try {
    const userId = 'cminj6g6r00002i3qjc5ph6hk'
    
    console.log('🔍 Verificando dados importados...\n')
    
    const bankAccounts = await prisma.bankAccount.count({ where: { userId } })
    console.log(`📊 Contas bancárias: ${bankAccounts}`)
    
    const creditCards = await prisma.creditCard.count({ where: { userId } })
    console.log(`💳 Cartões de crédito: ${creditCards}`)
    
    const categories = await prisma.category.count({ where: { userId } })
    console.log(`🏷️  Categorias: ${categories}`)
    
    const transactions = await prisma.transaction.count({ where: { userId } })
    console.log(`💰 Transações: ${transactions}`)
    
    const vehicles = await prisma.vehicle.count({ where: { userId } })
    console.log(`🚗 Veículos: ${vehicles}`)
    
    console.log('\n📋 Detalhes das contas:')
    const accounts = await prisma.bankAccount.findMany({ 
      where: { userId },
      select: { id: true, name: true, balance: true }
    })
    accounts.forEach(acc => {
      console.log(`  - ${acc.name}: R$ ${acc.balance} (ID: ${acc.id})`)
    })
    
    console.log('\n💳 Detalhes dos cartões:')
    const cards = await prisma.creditCard.findMany({ 
      where: { userId },
      select: { id: true, name: true, limit: true }
    })
    cards.forEach(card => {
      console.log(`  - ${card.name}: Limite R$ ${card.limit} (ID: ${card.id})`)
    })
    
    console.log('\n💰 Últimas transações:')
    const trans = await prisma.transaction.findMany({ 
      where: { userId },
      take: 5,
      orderBy: { date: 'desc' },
      select: { description: true, amount: true, type: true, date: true }
    })
    trans.forEach(t => {
      console.log(`  - ${t.description}: R$ ${t.amount} (${t.type}) - ${t.date.toLocaleDateString()}`)
    })
    
  } catch (error) {
    console.error('❌ Erro:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkData()

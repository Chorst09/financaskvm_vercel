import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function verifyData() {
  try {
    const user = await prisma.user.findUnique({
      where: { email: 'carloshjlg@gmail.com' },
      include: {
        bankAccounts: true,
        creditCards: true,
        categories: true,
        transactions: {
          include: {
            category: true,
            bankAccount: true,
            creditCard: true,
          },
          orderBy: { date: 'desc' },
          take: 5,
        },
        vehicles: true,
      },
    })

    if (!user) {
      console.error('❌ Usuário não encontrado')
      return
    }

    console.log('👤 Usuário:', user.email)
    console.log('🔑 Role:', user.role)
    console.log('📊 Status:', user.status)
    console.log('🎫 Licença:', user.licenseStatus)
    console.log('\n📊 Contas Bancárias:')
    user.bankAccounts.forEach(acc => {
      console.log(`   - ${acc.name} (${acc.accountType}): R$ ${acc.balance}`)
    })

    console.log('\n💳 Cartões de Crédito:')
    user.creditCards.forEach(card => {
      console.log(`   - ${card.name}: Limite R$ ${card.limit}`)
    })

    console.log('\n🏷️  Categorias:')
    user.categories.forEach(cat => {
      console.log(`   - ${cat.name} (${cat.type})`)
    })

    console.log('\n💰 Últimas 5 Transações:')
    user.transactions.forEach(t => {
      const account = t.bankAccount ? t.bankAccount.name : t.creditCard ? t.creditCard.name : 'N/A'
      const category = t.category ? t.category.name : 'N/A'
      console.log(`   - ${new Date(t.date).toLocaleDateString('pt-BR')}: ${t.description}`)
      console.log(`     Valor: R$ ${t.amount} | Tipo: ${t.type} | Status: ${t.status}`)
      console.log(`     Categoria: ${category} | Conta: ${account}`)
    })

    console.log('\n🚗 Veículos:')
    user.vehicles.forEach(v => {
      console.log(`   - ${v.name} (${v.brand} ${v.model} ${v.year}) - Placa: ${v.licensePlate}`)
    })

  } catch (error) {
    console.error('❌ Erro:', error)
  } finally {
    await prisma.$disconnect()
  }
}

verifyData()

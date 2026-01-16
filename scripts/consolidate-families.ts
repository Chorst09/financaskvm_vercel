import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function consolidateFamilies() {
  try {
    console.log('🔄 Consolidando famílias...\n')

    const user = await prisma.user.findFirst({
      where: { email: 'chorstconsult@gmail.com' },
      include: {
        familyMemberships: {
          include: {
            family: true
          }
        }
      }
    })

    if (!user) {
      console.error('❌ Usuário não encontrado!')
      return
    }

    console.log(`Usuário: ${user.email}`)
    console.log(`Total de famílias: ${user.familyMemberships.length}\n`)

    // Listar todas as famílias e seus dados
    for (const membership of user.familyMemberships) {
      const family = membership.family
      
      const counts = {
        transactions: await prisma.transaction.count({ where: { familyId: family.id } }),
        bankAccounts: await prisma.bankAccount.count({ where: { familyId: family.id } }),
        creditCards: await prisma.creditCard.count({ where: { familyId: family.id } }),
        categories: await prisma.category.count({ where: { familyId: family.id } }),
        forecastItems: await prisma.forecastItem.count({ where: { familyId: family.id } }),
        vehicles: await prisma.vehicle.count({ where: { familyId: family.id } }),
        vehicleExpenses: await prisma.vehicleExpense.count({ where: { familyId: family.id } }),
        investments: await prisma.investment.count({ where: { familyId: family.id } })
      }

      const total = Object.values(counts).reduce((sum, count) => sum + count, 0)

      console.log(`📁 Família: ${family.name}`)
      console.log(`   ID: ${family.id}`)
      console.log(`   Role: ${membership.role}`)
      console.log(`   Dados:`)
      console.log(`     - Transações: ${counts.transactions}`)
      console.log(`     - Contas: ${counts.bankAccounts}`)
      console.log(`     - Cartões: ${counts.creditCards}`)
      console.log(`     - Categorias: ${counts.categories}`)
      console.log(`     - Previsões: ${counts.forecastItems}`)
      console.log(`     - Veículos: ${counts.vehicles}`)
      console.log(`     - Despesas veículos: ${counts.vehicleExpenses}`)
      console.log(`     - Investimentos: ${counts.investments}`)
      console.log(`   Total de registros: ${total}\n`)
    }

    // Identificar a família principal (com mais dados)
    let mainFamily = user.familyMemberships[0]
    let maxRecords = 0

    for (const membership of user.familyMemberships) {
      const total = await prisma.transaction.count({ where: { familyId: membership.familyId } }) +
                    await prisma.bankAccount.count({ where: { familyId: membership.familyId } }) +
                    await prisma.creditCard.count({ where: { familyId: membership.familyId } }) +
                    await prisma.category.count({ where: { familyId: membership.familyId } }) +
                    await prisma.forecastItem.count({ where: { familyId: membership.familyId } }) +
                    await prisma.vehicle.count({ where: { familyId: membership.familyId } }) +
                    await prisma.vehicleExpense.count({ where: { familyId: membership.familyId } }) +
                    await prisma.investment.count({ where: { familyId: membership.familyId } })

      if (total > maxRecords) {
        maxRecords = total
        mainFamily = membership
      }
    }

    console.log('='.repeat(60))
    console.log(`✅ Família principal identificada: ${mainFamily.family.name}`)
    console.log(`   ID: ${mainFamily.familyId}`)
    console.log(`   Total de registros: ${maxRecords}`)
    console.log('='.repeat(60))

    // Perguntar se deseja remover as outras famílias vazias
    const emptyFamilies = user.familyMemberships.filter(m => m.familyId !== mainFamily.familyId)
    
    if (emptyFamilies.length > 0) {
      console.log(`\n⚠️  Encontradas ${emptyFamilies.length} famílias adicionais`)
      console.log('Para remover as famílias vazias, execute:')
      console.log('npx tsx scripts/remove-empty-families.ts')
    }

  } catch (error) {
    console.error('❌ Erro:', error)
  } finally {
    await prisma.$disconnect()
  }
}

consolidateFamilies()

import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function removeEmptyFamilies() {
  try {
    console.log('🗑️  Removendo famílias vazias...\n')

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

    let removed = 0

    for (const membership of user.familyMemberships) {
      const family = membership.family
      
      // Contar registros
      const total = await prisma.transaction.count({ where: { familyId: family.id } }) +
                    await prisma.bankAccount.count({ where: { familyId: family.id } }) +
                    await prisma.creditCard.count({ where: { familyId: family.id } }) +
                    await prisma.category.count({ where: { familyId: family.id } }) +
                    await prisma.forecastItem.count({ where: { familyId: family.id } }) +
                    await prisma.vehicle.count({ where: { familyId: family.id } }) +
                    await prisma.vehicleExpense.count({ where: { familyId: family.id } }) +
                    await prisma.investment.count({ where: { familyId: family.id } })

      if (total === 0) {
        console.log(`🗑️  Removendo família vazia: ${family.name} (${family.id})`)
        
        // Remover membros da família
        await prisma.familyMember.deleteMany({
          where: { familyId: family.id }
        })
        
        // Remover a família
        await prisma.family.delete({
          where: { id: family.id }
        })
        
        console.log(`   ✅ Família removida\n`)
        removed++
      } else {
        console.log(`✓ Mantendo família com dados: ${family.name} (${total} registros)`)
      }
    }

    console.log('='.repeat(60))
    console.log(`📊 Resumo:`)
    console.log(`   Famílias removidas: ${removed}`)
    console.log(`   Famílias mantidas: ${user.familyMemberships.length - removed}`)
    console.log('='.repeat(60))

  } catch (error) {
    console.error('❌ Erro:', error)
  } finally {
    await prisma.$disconnect()
  }
}

removeEmptyFamilies()

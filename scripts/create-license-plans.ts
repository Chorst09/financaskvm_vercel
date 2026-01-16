import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function createLicensePlans() {
  try {
    console.log('📋 Criando planos de licença...\n')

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
    ]

    let created = 0
    let existing = 0

    for (const planData of plans) {
      const existingPlan = await prisma.licensePlan.findUnique({
        where: { name: planData.name }
      })

      if (existingPlan) {
        console.log(`⏭️  Plano já existe: ${planData.displayName}`)
        existing++
        continue
      }

      await prisma.licensePlan.create({
        data: planData
      })

      console.log(`✅ Criado: ${planData.displayName} - R$ ${planData.price.toFixed(2)}`)
      created++
    }

    console.log('\n' + '='.repeat(60))
    console.log('📊 RESUMO')
    console.log('='.repeat(60))
    console.log(`✅ Planos criados: ${created}`)
    console.log(`⏭️  Planos existentes: ${existing}`)
    console.log(`📋 Total de planos: ${plans.length}`)
    console.log('='.repeat(60))

  } catch (error) {
    console.error('❌ Erro ao criar planos:', error)
  } finally {
    await prisma.$disconnect()
  }
}

createLicensePlans()

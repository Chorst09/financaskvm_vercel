import { PrismaClient } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient()

interface VehicleExpenseBackup {
  id?: string
  vehicleId: string
  date: string
  description: string
  amount: number
  expenseType: string
  odometer?: number
  liters?: number
  station?: string
  fuelType?: string
  maintenanceType?: string
}

async function restoreVehicleAndExpenses() {
  try {
    console.log('🚀 Iniciando restauração de veículo e despesas...\n')

    // Ler o arquivo JSON
    const backupPath = path.join(process.cwd(), 'vehicle-expenses-backup.json')
    
    if (!fs.existsSync(backupPath)) {
      console.error('❌ Arquivo vehicle-expenses-backup.json não encontrado!')
      return
    }

    const backupData: VehicleExpenseBackup[] = JSON.parse(fs.readFileSync(backupPath, 'utf-8'))
    console.log(`📦 ${backupData.length} despesas encontradas no backup\n`)

    // Pegar o ID do veículo do backup
    const vehicleId = backupData[0]?.vehicleId
    if (!vehicleId) {
      console.error('❌ Nenhum veículo encontrado no backup!')
      return
    }

    // Verificar se o veículo existe
    let vehicle = await prisma.vehicle.findUnique({
      where: { id: vehicleId }
    })

    if (!vehicle) {
      console.log('⚠️  Veículo não encontrado pelo ID. Verificando por placa...')
      
      // Buscar o usuário atual
      const user = await prisma.user.findFirst({
        where: { email: 'chorstconsult@gmail.com' }
      })

      if (!user) {
        console.error('❌ Usuário não encontrado!')
        return
      }

      // Buscar ou criar família do usuário
      let familyMember = await prisma.familyMember.findFirst({
        where: { 
          userId: user.id,
          role: 'owner'
        },
        include: { family: true }
      })

      let family
      if (!familyMember) {
        // Criar família
        family = await prisma.family.create({
          data: {
            name: `Família de ${user.name || user.email}`
          }
        })
        
        // Adicionar usuário como owner
        await prisma.familyMember.create({
          data: {
            familyId: family.id,
            userId: user.id,
            role: 'owner'
          }
        })
        
        console.log(`✓ Família criada: ${family.name}`)
      } else {
        family = familyMember.family
      }

      // Verificar se já existe um veículo com essa placa na família
      vehicle = await prisma.vehicle.findFirst({
        where: {
          familyId: family.id,
          licensePlate: 'RHI6C35'
        }
      })

      if (vehicle) {
        console.log(`✓ Veículo encontrado por placa: ${vehicle.brand} ${vehicle.model} (${vehicle.year})`)
        console.log(`  ID do veículo: ${vehicle.id}`)
        console.log(`  ⚠️  Usando este veículo para importar as despesas\n`)
      } else {
        console.log('⚠️  Criando novo veículo...')
        
        // Criar o veículo baseado nas informações das despesas
        const latestExpense = backupData.sort((a, b) => 
          new Date(b.date).getTime() - new Date(a.date).getTime()
        )[0]

        vehicle = await prisma.vehicle.create({
          data: {
            id: vehicleId,
            userId: user.id,
            familyId: family.id,
            name: 'Rav4',
            brand: 'Toyota',
            model: 'Rav4 Sx Hybrid',
            year: 2021,
            licensePlate: 'RHI6C35',
            color: 'Branco',
            purchaseOdometer: latestExpense.odometer || 34396
          }
        })

        console.log(`✓ Veículo criado: ${vehicle.brand} ${vehicle.model} (${vehicle.year})`)
        console.log(`  Placa: ${vehicle.licensePlate}\n`)
      }
    } else {
      console.log(`✓ Veículo encontrado: ${vehicle.brand} ${vehicle.model} (${vehicle.year})`)
      console.log(`  Placa: ${vehicle.licensePlate}\n`)
    }

    let imported = 0
    let skipped = 0
    let errors = 0

    console.log('📥 Importando despesas...\n')

    // Buscar usuário e família do veículo
    const vehicleWithRelations = await prisma.vehicle.findUnique({
      where: { id: vehicle.id },
      include: {
        user: true,
        family: true
      }
    })

    if (!vehicleWithRelations) {
      console.error('❌ Erro ao buscar relações do veículo')
      return
    }

    for (const expense of backupData) {
      try {
        // Verificar se já existe
        if (expense.id) {
          const existing = await prisma.vehicleExpense.findUnique({
            where: { id: expense.id }
          })
          
          if (existing) {
            console.log(`⏭️  Já existe: ${expense.description} (${new Date(expense.date).toLocaleDateString()})`)
            skipped++
            continue
          }
        }

        // Preparar dados para inserção
        const expenseData: any = {
          vehicleId: vehicle.id, // Usar o ID do veículo encontrado
          userId: vehicleWithRelations.userId,
          familyId: vehicleWithRelations.familyId,
          date: new Date(expense.date),
          description: expense.description,
          amount: expense.amount,
          type: expense.expenseType, // Mapear expenseType para type
        }

        // Adicionar ID se existir
        if (expense.id) {
          expenseData.id = expense.id
        }

        // Adicionar campos opcionais
        if (expense.odometer !== undefined) expenseData.odometer = expense.odometer
        if (expense.liters !== undefined) expenseData.quantity = expense.liters // Mapear liters para quantity
        if (expense.fuelType) expenseData.fuelType = expense.fuelType

        // Calcular preço por litro se tiver litros
        if (expense.liters && expense.amount) {
          expenseData.pricePerLiter = expense.amount / expense.liters
        }

        // Criar despesa
        await prisma.vehicleExpense.create({
          data: expenseData
        })

        const dateStr = new Date(expense.date).toLocaleDateString('pt-BR')
        const amountStr = expense.amount.toFixed(2)
        console.log(`✓ ${expense.description} - R$ ${amountStr} (${dateStr})`)
        imported++

      } catch (error: any) {
        console.error(`❌ Erro: ${expense.description} - ${error.message}`)
        errors++
      }
    }

    console.log('\n' + '='.repeat(60))
    console.log('📊 RESUMO DA RESTAURAÇÃO')
    console.log('='.repeat(60))
    console.log(`✅ Importadas: ${imported}`)
    console.log(`⏭️  Ignoradas (já existiam): ${skipped}`)
    console.log(`❌ Erros: ${errors}`)
    console.log(`📦 Total no backup: ${backupData.length}`)
    console.log('='.repeat(60))

    if (imported > 0) {
      console.log('\n✅ Restauração concluída com sucesso!')
    }

  } catch (error) {
    console.error('❌ Erro na restauração:', error)
  } finally {
    await prisma.$disconnect()
  }
}

restoreVehicleAndExpenses()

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

async function restoreVehicleExpenses() {
  try {
    console.log('🚀 Iniciando restauração de despesas de veículos...\n')

    // Ler o arquivo JSON
    const backupPath = path.join(process.cwd(), 'vehicle-expenses-backup.json')
    
    if (!fs.existsSync(backupPath)) {
      console.error('❌ Arquivo vehicle-expenses-backup.json não encontrado!')
      return
    }

    const backupData: VehicleExpenseBackup[] = JSON.parse(fs.readFileSync(backupPath, 'utf-8'))
    console.log(`📦 ${backupData.length} despesas encontradas no backup\n`)

    // Verificar se o veículo existe
    const vehicleId = backupData[0]?.vehicleId
    if (vehicleId) {
      const vehicle = await prisma.vehicle.findUnique({
        where: { id: vehicleId }
      })
      
      if (!vehicle) {
        console.error(`❌ Veículo ${vehicleId} não encontrado no banco de dados!`)
        console.log('💡 Execute primeiro o script para restaurar veículos.')
        return
      }
      
      console.log(`✓ Veículo encontrado: ${vehicle.brand} ${vehicle.model} (${vehicle.year})`)
      console.log(`  Placa: ${vehicle.licensePlate}\n`)
    }

    let imported = 0
    let skipped = 0
    let errors = 0

    for (const expense of backupData) {
      try {
        // Verificar se já existe
        if (expense.id) {
          const existing = await prisma.vehicleExpense.findUnique({
            where: { id: expense.id }
          })
          
          if (existing) {
            console.log(`⏭️  Despesa já existe: ${expense.description} (${new Date(expense.date).toLocaleDateString()})`)
            skipped++
            continue
          }
        }

        // Preparar dados para inserção
        const expenseData: any = {
          vehicleId: expense.vehicleId,
          date: new Date(expense.date),
          description: expense.description,
          amount: expense.amount,
          expenseType: expense.expenseType,
        }

        // Adicionar ID se existir
        if (expense.id) {
          expenseData.id = expense.id
        }

        // Adicionar campos opcionais
        if (expense.odometer !== undefined) expenseData.odometer = expense.odometer
        if (expense.liters !== undefined) expenseData.liters = expense.liters
        if (expense.station) expenseData.station = expense.station
        if (expense.fuelType) expenseData.fuelType = expense.fuelType
        if (expense.maintenanceType) expenseData.maintenanceType = expense.maintenanceType

        // Criar despesa
        await prisma.vehicleExpense.create({
          data: expenseData
        })

        console.log(`✓ Importado: ${expense.description} - R$ ${expense.amount.toFixed(2)} (${new Date(expense.date).toLocaleDateString()})`)
        imported++

      } catch (error: any) {
        console.error(`❌ Erro ao importar despesa: ${expense.description}`)
        console.error(`   ${error.message}`)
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

restoreVehicleExpenses()

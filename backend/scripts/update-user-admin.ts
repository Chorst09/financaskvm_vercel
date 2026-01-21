import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function updateUserToAdmin() {
  try {
    const user = await prisma.user.update({
      where: { email: 'carloshjlg@gmail.com' },
      data: {
        role: 'admin',
        status: 'active',
        licenseStatus: 'active',
      },
    })

    console.log('✅ Usuário atualizado para admin:')
    console.log(`   Email: ${user.email}`)
    console.log(`   Role: ${user.role}`)
    console.log(`   Status: ${user.status}`)
    console.log(`   License: ${user.licenseStatus}`)
  } catch (error) {
    console.error('❌ Erro:', error)
  } finally {
    await prisma.$disconnect()
  }
}

updateUserToAdmin()

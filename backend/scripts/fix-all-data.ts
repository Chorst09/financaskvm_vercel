import { prisma } from '../src/lib/prisma';

async function main() {
  const adminEmail = 'chorstconsult@gmail.com';
  
  const admin = await prisma.user.findUnique({
    where: { email: adminEmail }
  });
  
  if (!admin) {
    console.log('❌ Usuário admin não encontrado');
    return;
  }
  
  console.log('✅ Admin encontrado:', admin.id);
  
  // Atualizar todas as entidades para o admin
  const updates = await Promise.all([
    prisma.bankAccount.updateMany({ data: { userId: admin.id } }),
    prisma.creditCard.updateMany({ data: { userId: admin.id } }),
    prisma.transaction.updateMany({ data: { userId: admin.id } }),
    prisma.category.updateMany({ data: { userId: admin.id } }),
    prisma.financialGoal.updateMany({ data: { userId: admin.id } }),
    prisma.investment.updateMany({ data: { userId: admin.id } }),
    prisma.vehicle.updateMany({ data: { userId: admin.id } }),
    prisma.renovation.updateMany({ data: { userId: admin.id } }),
    prisma.travel.updateMany({ data: { userId: admin.id } }),
  ]);
  
  console.log('✅ Dados atualizados:');
  console.log(`   - Contas bancárias: ${updates[0].count}`);
  console.log(`   - Cartões de crédito: ${updates[1].count}`);
  console.log(`   - Transações: ${updates[2].count}`);
  console.log(`   - Categorias: ${updates[3].count}`);
  console.log(`   - Metas financeiras: ${updates[4].count}`);
  console.log(`   - Investimentos: ${updates[5].count}`);
  console.log(`   - Veículos: ${updates[6].count}`);
  console.log(`   - Reformas: ${updates[7].count}`);
  console.log(`   - Viagens: ${updates[8].count}`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

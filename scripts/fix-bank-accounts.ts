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
  
  // Buscar contas bancárias órfãs (sem userId válido)
  const accounts = await prisma.bankAccount.findMany();
  
  console.log(`📊 Total de contas: ${accounts.length}`);
  
  if (accounts.length === 0) {
    console.log('ℹ️  Nenhuma conta bancária encontrada');
    return;
  }
  
  // Atualizar todas as contas para o admin
  const result = await prisma.bankAccount.updateMany({
    data: {
      userId: admin.id
    }
  });
  
  console.log(`✅ ${result.count} contas atualizadas para o usuário admin`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());

import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function exportProductionData() {
  try {
    console.log('📥 Exportando dados de produção...\n');
    
    // Buscar todos os usuários
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        password: true,
        role: true,
        status: true,
        licenseStatus: true,
        emailVerified: true,
        createdAt: true,
      }
    });
    
    console.log(`✅ ${users.length} usuários encontrados\n`);
    
    // Buscar contas bancárias de todos os usuários
    const bankAccounts = await prisma.bankAccount.findMany({
      include: {
        user: {
          select: { email: true }
        }
      }
    });
    
    console.log(`✅ ${bankAccounts.length} contas bancárias encontradas\n`);
    
    // Buscar cartões de crédito de todos os usuários
    const creditCards = await prisma.creditCard.findMany({
      include: {
        user: {
          select: { email: true }
        }
      }
    });
    
    console.log(`✅ ${creditCards.length} cartões de crédito encontrados\n`);
    
    // Buscar transações
    const transactions = await prisma.transaction.findMany({
      include: {
        user: {
          select: { email: true }
        }
      }
    });
    
    console.log(`✅ ${transactions.length} transações encontradas\n`);
    
    const backup = {
      exportDate: new Date().toISOString(),
      users,
      bankAccounts,
      creditCards,
      transactions,
    };
    
    const filename = `production-backup-${new Date().toISOString().replace(/:/g, '-')}.json`;
    const filepath = path.join(process.cwd(), 'Backup', filename);
    
    fs.writeFileSync(filepath, JSON.stringify(backup, null, 2));
    
    console.log(`✅ Backup salvo em: ${filename}\n`);
    
    // Mostrar resumo por usuário
    console.log('📊 Resumo por usuário:\n');
    for (const user of users) {
      const userBankAccounts = bankAccounts.filter(ba => ba.userId === user.id);
      const userCreditCards = creditCards.filter(cc => cc.userId === user.id);
      const userTransactions = transactions.filter(t => t.userId === user.id);
      
      console.log(`${user.name} (${user.email})`);
      console.log(`  Contas: ${userBankAccounts.length}`);
      console.log(`  Cartões: ${userCreditCards.length}`);
      console.log(`  Transações: ${userTransactions.length}\n`);
    }
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

exportProductionData();

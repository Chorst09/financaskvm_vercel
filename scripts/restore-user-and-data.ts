import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function restoreUserAndData() {
  try {
    console.log('🔍 Verificando usuário existente...\n');
    
    // Verificar se já existe usuário
    const existingUser = await prisma.user.findFirst();
    
    let userId: string;
    let familyId: string | null = null;
    
    if (existingUser) {
      console.log(`✅ Usuário encontrado: ${existingUser.email}`);
      userId = existingUser.id;
    } else {
      console.log('❌ Nenhum usuário encontrado. Criando usuário...\n');
      
      // Criar usuário padrão
      const hashedPassword = await bcrypt.hash('Chorst@2025', 10);
      
      const newUser = await prisma.user.create({
        data: {
          email: 'chorstconsult@gmail.com',
          name: 'Carlos Horst',
          password: hashedPassword,
          role: 'admin',
          status: 'active',
          licenseStatus: 'active',
          emailVerified: new Date(),
        }
      });
      
      console.log(`✅ Usuário criado: ${newUser.email}`);
      console.log(`   ID: ${newUser.id}`);
      console.log(`   Senha: Chorst@2025\n`);
      userId = newUser.id;
    }
    
    // Carregar backup
    console.log('📥 Carregando backup...\n');
    const backupPath = path.join(process.cwd(), 'Backup', 'backup-completo-2026-01-22T16-15-46-163Z.json');
    const backupData = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));
    
    console.log(`   Contas bancárias: ${backupData.bankAccounts?.length || 0}`);
    console.log(`   Cartões de crédito: ${backupData.creditCards?.length || 0}`);
    console.log(`   Transações: ${backupData.transactions?.length || 0}\n`);
    
    // Restaurar contas bancárias
    if (backupData.bankAccounts && backupData.bankAccounts.length > 0) {
      console.log('💳 Restaurando contas bancárias...');
      
      for (const account of backupData.bankAccounts) {
        try {
          await prisma.bankAccount.create({
            data: {
              userId,
              familyId,
              name: account.name || account.bankName,
              accountNumber: account.accountNumber,
              agency: account.agency,
              accountType: account.accountType || 'corrente',
              balance: parseFloat(account.balance) || 0,
              accountLimit: account.accountLimit ? parseFloat(account.accountLimit) : null,
              logoKey: account.logoKey,
              photoUrl: account.photoUrl,
            }
          });
          console.log(`   ✅ ${account.name || account.bankName}`);
        } catch (error: any) {
          console.log(`   ⚠️ ${account.name || account.bankName} - ${error.message}`);
        }
      }
    }
    
    // Restaurar cartões de crédito
    if (backupData.creditCards && backupData.creditCards.length > 0) {
      console.log('\n💳 Restaurando cartões de crédito...');
      
      for (const card of backupData.creditCards) {
        try {
          await prisma.creditCard.create({
            data: {
              userId,
              familyId,
              name: card.name || card.bankName,
              cardNumber: card.cardNumber || card.cardFlag,
              limit: card.limit || card.creditLimit || 0,
              dueDay: card.dueDay || card.dueDateDay || 10,
              closingDay: card.closingDay || card.dueDateDay || 10,
              logoKey: card.logoKey,
              photoUrl: null, // Não restaurar imagens grandes
            }
          });
          console.log(`   ✅ ${card.name || card.bankName}`);
        } catch (error: any) {
          console.log(`   ⚠️ ${card.name || card.bankName} - ${error.message}`);
        }
      }
    }
    
    // Verificar resultado
    console.log('\n📊 Verificando dados restaurados...\n');
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        _count: {
          select: {
            bankAccounts: true,
            creditCards: true,
            transactions: true,
          }
        }
      }
    });
    
    console.log(`✅ Usuário: ${user?.email}`);
    console.log(`   Contas bancárias: ${user?._count.bankAccounts}`);
    console.log(`   Cartões de crédito: ${user?._count.creditCards}`);
    console.log(`   Transações: ${user?._count.transactions}\n`);
    
    console.log('✅ Restauração concluída!');
    console.log('\n📝 Próximos passos:');
    console.log('   1. Faça login com: chorstconsult@gmail.com / Chorst@2025');
    console.log('   2. Acesse Contas Bancárias e Cartões de Crédito');
    console.log('   3. Se necessário, importe as transações via página de importação\n');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreUserAndData();

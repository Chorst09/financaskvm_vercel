import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function restoreForecastsClean() {
  try {
    console.log('🔄 RESTAURANDO PREVISÕES LIMPAS\n');
    console.log('='.repeat(60) + '\n');
    
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log(`✅ Usuário: ${user.email}\n`);
    
    // Limpar TODAS as previsões antigas
    console.log('🧹 Limpando previsões antigas...');
    const deleted = await prisma.forecastItem.deleteMany({
      where: { userId: user.id }
    });
    console.log(`  ✅ ${deleted.count} previsões antigas removidas\n`);
    
    // Carregar backup completo
    const backupPath = path.join(process.cwd(), 'public', 'Backup', 'backup-full-2026-01-20T13-39-14.json');
    const backup = JSON.parse(fs.readFileSync(backupPath, 'utf-8'));
    
    console.log(`📥 Backup carregado: ${backup.forecastItems?.length || 0} previsões\n`);
    
    if (!backup.forecastItems || backup.forecastItems.length === 0) {
      console.log('⚠️ Nenhuma previsão encontrada no backup');
      return;
    }
    
    // Buscar cartões de crédito para mapear
    const creditCards = await prisma.creditCard.findMany({
      where: { userId: user.id }
    });
    
    console.log(`💳 ${creditCards.length} cartões encontrados para mapeamento\n`);
    
    // Criar mapa de cartões por nome
    const cardMap = new Map();
    creditCards.forEach(card => {
      cardMap.set(card.name.toLowerCase(), card.id);
    });
    
    console.log('📊 Restaurando previsões...');
    let count = 0;
    let skipped = 0;
    const seen = new Set();
    
    for (const f of backup.forecastItems) {
      try {
        // Criar chave única para detectar duplicatas
        const key = `${f.description}-${f.amount}-${f.type}-${f.date}`;
        
        if (seen.has(key)) {
          skipped++;
          continue;
        }
        
        seen.add(key);
        
        // Tentar mapear creditCardId se houver explicitBankName
        let creditCardId = null;
        if (f.explicitBankName) {
          const cardId = cardMap.get(f.explicitBankName.toLowerCase());
          if (cardId) {
            creditCardId = cardId;
          }
        }
        
        await prisma.forecastItem.create({
          data: {
            userId: user.id,
            familyId: null,
            description: f.description || 'Previsão',
            amount: parseFloat(f.amount),
            type: f.type || 'expense',
            category: f.category || 'Outros',
            date: new Date(f.date),
            dueDate: f.dueDate ? new Date(f.dueDate) : null,
            creditCardId: creditCardId,
            explicitBankName: f.explicitBankName || null,
            bankAccountId: null,
            isFixed: f.isFixed ?? false,
            installmentId: f.installmentId || null,
            currentInstallment: f.currentInstallment || null,
            totalInstallments: f.totalInstallments || null,
          }
        });
        
        count++;
        
        if (count % 50 === 0) {
          console.log(`  ✅ ${count} previsões restauradas...`);
        }
      } catch (error: any) {
        console.log(`  ⚠️ Erro: ${f.description} - ${error.message.substring(0, 60)}`);
      }
    }
    
    console.log(`\n✅ Total: ${count} previsões restauradas!`);
    console.log(`⚠️ ${skipped} duplicatas ignoradas\n`);
    
    // Verificar resultado
    const total = await prisma.forecastItem.count({
      where: { userId: user.id }
    });
    
    console.log(`📊 Previsões no banco: ${total}\n`);
    
    // Estatísticas
    const withInstallments = await prisma.forecastItem.count({
      where: { 
        userId: user.id,
        installmentId: { not: null }
      }
    });
    
    const withCreditCard = await prisma.forecastItem.count({
      where: { 
        userId: user.id,
        creditCardId: { not: null }
      }
    });
    
    console.log('📈 Estatísticas:');
    console.log(`  Previsões com parcelamento: ${withInstallments}`);
    console.log(`  Previsões com cartão de crédito: ${withCreditCard}\n`);
    
    // Mostrar algumas previsões parceladas
    const installmentSample = await prisma.forecastItem.findMany({
      where: { 
        userId: user.id,
        installmentId: { not: null }
      },
      take: 3,
      orderBy: { date: 'desc' }
    });
    
    if (installmentSample.length > 0) {
      console.log('📋 Exemplos de previsões parceladas:');
      installmentSample.forEach((f, i) => {
        console.log(`  ${i + 1}. ${f.description} - R$ ${f.amount}`);
        console.log(`     Parcela ${f.currentInstallment}/${f.totalInstallments}`);
        console.log(`     Data: ${f.date.toLocaleDateString('pt-BR')}`);
        console.log('');
      });
    }
    
    console.log('='.repeat(60));
    console.log('\n✅ RESTAURAÇÃO DE PREVISÕES CONCLUÍDA!\n');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

restoreForecastsClean();

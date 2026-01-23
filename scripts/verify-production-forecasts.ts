import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function verifyProductionForecasts() {
  try {
    console.log('🔍 VERIFICANDO PREVISÕES EM PRODUÇÃO\n');
    console.log('='.repeat(60) + '\n');
    
    // Verificar conexão
    console.log('📡 Conectando ao banco...');
    console.log(`   URL: ${process.env.DATABASE_URL?.substring(0, 50)}...\n`);
    
    const user = await prisma.user.findUnique({
      where: { email: 'chorstconsult@gmail.com' },
      select: { id: true, email: true, name: true }
    });
    
    if (!user) {
      console.log('❌ Usuário não encontrado!');
      return;
    }
    
    console.log(`✅ Usuário: ${user.name} (${user.email})`);
    console.log(`   ID: ${user.id}\n`);
    
    // Contar previsões
    const total = await prisma.forecastItem.count({
      where: { userId: user.id }
    });
    
    console.log(`📊 Total de previsões: ${total}\n`);
    
    // Estatísticas
    const withInstallments = await prisma.forecastItem.count({
      where: { 
        userId: user.id,
        installmentId: { not: null }
      }
    });
    
    const byType = await prisma.forecastItem.groupBy({
      by: ['type'],
      where: { userId: user.id },
      _count: true
    });
    
    console.log('📈 Estatísticas:');
    console.log(`  Com parcelamento: ${withInstallments}`);
    byType.forEach(t => {
      console.log(`  Tipo ${t.type}: ${t._count}`);
    });
    console.log('');
    
    // Últimas 10 previsões
    const recent = await prisma.forecastItem.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 10
    });
    
    console.log('📋 Últimas 10 previsões criadas:');
    recent.forEach((f, i) => {
      console.log(`  ${i + 1}. ${f.description} - R$ ${f.amount}`);
      console.log(`     Tipo: ${f.type} | Categoria: ${f.category}`);
      console.log(`     Data: ${f.date.toLocaleDateString('pt-BR')}`);
      if (f.installmentId) {
        console.log(`     Parcela: ${f.currentInstallment}/${f.totalInstallments}`);
      }
      console.log(`     Criado em: ${f.createdAt.toLocaleString('pt-BR')}`);
      console.log('');
    });
    
    // Previsões parceladas
    if (withInstallments > 0) {
      const installments = await prisma.forecastItem.findMany({
        where: { 
          userId: user.id,
          installmentId: { not: null }
        },
        orderBy: { date: 'desc' },
        take: 5
      });
      
      console.log('💳 Exemplos de previsões parceladas:');
      installments.forEach((f, i) => {
        console.log(`  ${i + 1}. ${f.description} - R$ ${f.amount}`);
        console.log(`     Parcela ${f.currentInstallment}/${f.totalInstallments}`);
        console.log(`     Data: ${f.date.toLocaleDateString('pt-BR')}`);
        console.log('');
      });
    }
    
    console.log('='.repeat(60));
    console.log('\n✅ Verificação concluída!\n');
    
  } catch (error) {
    console.error('❌ Erro:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyProductionForecasts();

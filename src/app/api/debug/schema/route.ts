import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Verificando schema do banco de dados...');

    // Verificar se as tabelas existem
    const tables = await prisma.$queryRaw`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('credit_cards', 'bank_accounts', 'users')
    `;

    console.log('📋 Tabelas encontradas:', tables);

    // Verificar estrutura da tabela credit_cards
    const creditCardColumns = await prisma.$queryRaw`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_schema = 'public' 
      AND table_name = 'credit_cards'
      ORDER BY ordinal_position
    `;

    console.log('💳 Colunas da tabela credit_cards:', creditCardColumns);

    // Verificar estrutura da tabela bank_accounts
    const bankAccountColumns = await prisma.$queryRaw`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_schema = 'public' 
      AND table_name = 'bank_accounts'
      ORDER BY ordinal_position
    `;

    console.log('🏦 Colunas da tabela bank_accounts:', bankAccountColumns);

    // Teste de conexão básica
    const userCount = await prisma.user.count();
    const cardCount = await prisma.creditCard.count();
    const accountCount = await prisma.bankAccount.count();

    return NextResponse.json({
      success: true,
      database: {
        tables: tables,
        creditCardColumns: creditCardColumns,
        bankAccountColumns: bankAccountColumns,
        counts: {
          users: userCount,
          creditCards: cardCount,
          bankAccounts: accountCount
        },
        environment: process.env.NODE_ENV,
        databaseUrl: process.env.DATABASE_URL ? 'Definida' : 'Não definida'
      }
    });

  } catch (error) {
    console.error('❌ Erro ao verificar schema:', error);
    return NextResponse.json({
      error: 'Erro ao verificar schema',
      details: error instanceof Error ? error.message : 'Erro desconhecido',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}
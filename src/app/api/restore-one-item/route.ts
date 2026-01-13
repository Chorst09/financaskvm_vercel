import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { type, item } = await request.json();

    console.log(`Restaurando ${type}:`, item.name || item.description);

    switch (type) {
      case 'bankAccount':
        // Verificar se já existe
        const existingAccount = await prisma.bankAccount.findFirst({
          where: {
            userId: session.user.id,
            name: item.name
          }
        });

        if (existingAccount) {
          return NextResponse.json({ 
            success: true, 
            message: 'Conta já existe',
            item: existingAccount 
          });
        }

        const account = await prisma.bankAccount.create({
          data: {
            userId: session.user.id,
            name: item.name || 'Conta Restaurada',
            accountNumber: item.accountNumber || item.number || `CONTA-${Date.now()}`,
            agency: item.agency || '0000',
            balance: parseFloat(item.balance) || 0,
            accountLimit: item.accountLimit ? parseFloat(item.accountLimit) : null,
            accountType: ['corrente', 'poupança', 'investimento'].includes(item.accountType || item.type) 
              ? (item.accountType || item.type) 
              : 'corrente',
            logoKey: item.logoKey || null,
            photoUrl: item.photoUrl || null
          }
        });
        return NextResponse.json({ success: true, item: account });

      case 'creditCard':
        // Verificar se já existe
        const existingCard = await prisma.creditCard.findFirst({
          where: {
            userId: session.user.id,
            name: item.name || item.bankName
          }
        });

        if (existingCard) {
          return NextResponse.json({ 
            success: true, 
            message: 'Cartão já existe',
            item: existingCard 
          });
        }

        const card = await prisma.creditCard.create({
          data: {
            userId: session.user.id,
            name: item.name || item.bankName || 'Cartão Restaurado',
            cardNumber: item.cardNumber || item.number || `CARD-${Date.now()}`,
            limit: parseFloat(item.limit || item.creditLimit) || 0,
            currentBalance: parseFloat(item.currentBalance) || 0,
            dueDay: parseInt(item.dueDay || item.dueDateDay) || 10,
            closingDay: parseInt(item.closingDay || item.dueDateDay) || 5,
            logoKey: item.logoKey || null,
            photoUrl: item.photoUrl || null
          }
        });
        return NextResponse.json({ success: true, item: card });

      case 'forecastItem':
        // Verificar se já existe
        const existingForecast = await prisma.forecastItem.findFirst({
          where: {
            userId: session.user.id,
            description: item.description
          }
        });

        if (existingForecast) {
          return NextResponse.json({ 
            success: true, 
            message: 'Previsão já existe',
            item: existingForecast 
          });
        }

        const forecast = await prisma.forecastItem.create({
          data: {
            userId: session.user.id,
            description: item.description || 'Previsão Restaurada',
            amount: parseFloat(item.amount) || 0,
            type: ['income', 'expense'].includes(item.type) ? item.type : 'expense',
            category: item.category || 'Outros',
            date: item.date ? new Date(item.date) : new Date(),
            isFixed: Boolean(item.isFixed),
            creditCardId: null,
            explicitBankName: item.explicitBankName || null,
            bankAccountId: null,
            installmentId: item.installmentId || null,
            currentInstallment: item.currentInstallment ? parseInt(item.currentInstallment) : null,
            totalInstallments: item.totalInstallments ? parseInt(item.totalInstallments) : null
          }
        });
        return NextResponse.json({ success: true, item: forecast });

      default:
        return NextResponse.json({ error: 'Tipo não suportado' }, { status: 400 });
    }

  } catch (error: any) {
    console.error('Erro ao restaurar item:', error);
    return NextResponse.json({ 
      error: 'Erro ao restaurar item',
      details: error.message 
    }, { status: 500 });
  }
}
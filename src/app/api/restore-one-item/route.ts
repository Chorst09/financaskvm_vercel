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
        const account = await prisma.bankAccount.create({
          data: {
            userId: session.user.id,
            name: item.name || 'Conta Restaurada',
            accountNumber: item.accountNumber || item.number || 'XXXX',
            agency: item.agency || '0000',
            balance: parseFloat(item.balance) || 0,
            accountLimit: item.accountLimit ? parseFloat(item.accountLimit) : null,
            accountType: item.accountType || item.type || 'corrente'
          }
        });
        return NextResponse.json({ success: true, item: account });

      case 'creditCard':
        const card = await prisma.creditCard.create({
          data: {
            userId: session.user.id,
            name: item.name || item.bankName || 'Cartão Restaurado',
            cardNumber: item.cardNumber || item.number || 'XXXX',
            limit: parseFloat(item.limit || item.creditLimit) || 0,
            currentBalance: parseFloat(item.currentBalance) || 0,
            dueDay: parseInt(item.dueDay || item.dueDateDay) || 10,
            closingDay: parseInt(item.closingDay || item.dueDateDay) || 5
          }
        });
        return NextResponse.json({ success: true, item: card });

      case 'forecastItem':
        const forecast = await prisma.forecastItem.create({
          data: {
            userId: session.user.id,
            description: item.description || 'Previsão Restaurada',
            amount: parseFloat(item.amount) || 0,
            type: item.type || 'expense',
            category: item.category || 'Outros',
            date: new Date(item.date) || new Date(),
            isFixed: item.isFixed || false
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
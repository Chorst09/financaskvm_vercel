import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { getEffectiveFamilyIdWithSharedAccess } from '@/lib/shared-access-helper';
import { z } from 'zod';

const bankAccountSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  accountNumber: z.string().min(1, 'Número da conta é obrigatório'),
  agency: z.string().optional().nullable(),
  accountType: z.enum(['corrente', 'poupança', 'investimento']).default('corrente'),
  balance: z.number().default(0),
  accountLimit: z.number().optional().nullable(),
  logoKey: z.string().optional().nullable(),
  photoUrl: z.string().optional().nullable(),
});

// Função para mapear tipos de conta do inglês para português
function mapAccountType(type: string): string {
  const typeMap: { [key: string]: string } = {
    'checking': 'corrente',
    'savings': 'poupança',
    'investment': 'investimento',
    'corrente': 'corrente',
    'poupança': 'poupança',
    'investimento': 'investimento'
  };
  return typeMap[type] || 'corrente';
}

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 [GET] Iniciando busca de contas bancárias...');
    
    const session = await getServerSession(authOptions);
    console.log('👤 [GET] Sessão obtida:', {
      hasSession: !!session,
      hasUser: !!session?.user,
      hasUserId: !!session?.user?.id,
      userId: session?.user?.id,
      userEmail: session?.user?.email
    });

    if (!session?.user?.id) {
      console.log('❌ [GET] Não autorizado - sessão inválida');
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Obter parâmetro viewAsUserId da query string
    const { searchParams } = new URL(request.url);
    const viewAsUserId = searchParams.get('viewAsUserId');

    // Obter familyId efetivo considerando acesso compartilhado
    const { familyId, access, isSharedAccess } = await getEffectiveFamilyIdWithSharedAccess(
      session.user.id, 
      viewAsUserId
    );

    if (!access.allowed) {
      return NextResponse.json(
        { error: 'Você não tem permissão para visualizar estas contas' },
        { status: 403 }
      );
    }

    console.log(`🏦 [GET Bank Accounts] User: ${session.user.id}, ViewAs: ${viewAsUserId}, Family: ${familyId}, Shared: ${isSharedAccess}`);

    console.log('🔍 [GET] Buscando contas bancárias...');
    const accounts = await prisma.bankAccount.findMany({
      where: { familyId },
      include: {
        transactions: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log(`✅ [GET] Encontradas ${accounts.length} contas para família ${familyId}`);
    accounts.forEach((account, index) => {
      console.log(`  ${index + 1}. ${account.name} (${account.accountNumber}) - Saldo: R$ ${account.balance}`);
    });

    // Transformar dados para corresponder ao formato esperado pelo frontend
    const transformedAccounts = accounts.map(account => {
      console.log(`🔄 [GET] Transformando conta:`, {
        id: account.id,
        originalName: account.name,
        transformedBankName: account.name,
        accountType: account.accountType
      });
      
      return {
        ...account,
        bankName: account.name, // Mapear name para bankName
      };
    });

    console.log(`📤 [GET] Retornando ${transformedAccounts.length} contas transformadas`);
    return NextResponse.json(transformedAccounts);
  } catch (error: any) {
    console.error('❌ [GET] Erro ao buscar contas:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar contas', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    console.log('🔍 Session user ID:', session.user.id);

    const body = await request.json();
    const { viewAsUserId, ...accountData } = body;
    console.log('📝 Dados recebidos no POST:', body);
    
    // Obter familyId efetivo considerando acesso compartilhado
    const { familyId, access, isSharedAccess } = await getEffectiveFamilyIdWithSharedAccess(
      session.user.id, 
      viewAsUserId
    );

    // Verificar se pode editar
    if (!access.canEdit) {
      return NextResponse.json(
        { error: 'Você não tem permissão para criar contas bancárias' },
        { status: 403 }
      );
    }

    console.log(`🏦 [POST Bank Account] User: ${session.user.id}, ViewAs: ${viewAsUserId}, Family: ${familyId}, Shared: ${isSharedAccess}`);
    
    // Limpar e preparar dados
    const cleanData = {
      name: accountData.name?.trim(),
      accountNumber: accountData.accountNumber?.trim(),
      agency: accountData.agency?.trim() || null,
      accountType: mapAccountType(accountData.accountType),
      balance: parseFloat(accountData.balance) || 0,
      accountLimit: accountData.accountLimit ? parseFloat(accountData.accountLimit) : null,
      logoKey: accountData.logoKey || null,
      photoUrl: accountData.photoUrl || null,
    };
    
    console.log('🧹 Dados limpos:', cleanData);
    
    const validatedData = bankAccountSchema.parse(cleanData);
    console.log('✅ Dados validados:', validatedData);

    // Verificar se já existe conta com este número na família
    const existingAccount = await prisma.bankAccount.findFirst({
      where: {
        familyId,
        accountNumber: validatedData.accountNumber,
      },
    });

    if (existingAccount) {
      return NextResponse.json(
        { error: 'Já existe uma conta com este número' },
        { status: 400 }
      );
    }

    const account = await prisma.bankAccount.create({
      data: {
        userId: session.user.id,
        familyId,
        ...validatedData,
      },
    });

    return NextResponse.json(account, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Erro de validação Zod:', error.errors);
      return NextResponse.json(
        { 
          error: 'Dados inválidos', 
          details: error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
        },
        { status: 400 }
      );
    }

    console.error('❌ Erro ao criar conta:', error);
    return NextResponse.json(
      { error: 'Erro interno ao criar conta', details: error.message },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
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

    console.log('🔍 [GET] Verificando se usuário existe no banco...');
    const userExists = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true, name: true }
    });
    
    console.log('👤 [GET] Usuário no banco:', userExists);

    if (!userExists) {
      console.log('❌ [GET] Usuário não encontrado no banco');
      return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 400 });
    }

    console.log('🔍 [GET] Buscando contas bancárias...');
    const accounts = await prisma.bankAccount.findMany({
      where: { userId: session.user.id },
      include: {
        transactions: {
          select: { id: true },
        },
      },
      orderBy: { createdAt: 'desc' }
    });

    console.log(`✅ [GET] Encontradas ${accounts.length} contas para usuário ${session.user.id}`);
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
    
    // Verificar se o usuário existe
    const userExists = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true, name: true }
    });
    
    console.log('👤 Usuário encontrado:', userExists);
    
    if (!userExists) {
      console.error('❌ Usuário não existe no banco:', session.user.id);
      return NextResponse.json(
        { error: 'Usuário não encontrado. Por favor, faça logout e login novamente.' },
        { status: 400 }
      );
    }

    const body = await request.json();
    console.log('📝 Dados recebidos no POST:', body);
    
    // Limpar e preparar dados
    const cleanData = {
      name: body.name?.trim(),
      accountNumber: body.accountNumber?.trim(),
      agency: body.agency?.trim() || null,
      accountType: mapAccountType(body.accountType),
      balance: parseFloat(body.balance) || 0,
      accountLimit: body.accountLimit ? parseFloat(body.accountLimit) : null,
      logoKey: body.logoKey || null,
      photoUrl: body.photoUrl || null,
    };
    
    console.log('🧹 Dados limpos:', cleanData);
    
    const validatedData = bankAccountSchema.parse(cleanData);
    console.log('✅ Dados validados:', validatedData);

<<<<<<< Updated upstream
    // Verificar se já existe conta com este número
=======
    // Buscar o familyId do usuário através de FamilyMember
    let familyMember = await prisma.familyMember.findFirst({
      where: { userId: session.user.id },
      select: { familyId: true },
    });

    // Se não tem família, criar uma automaticamente
    if (!familyMember?.familyId) {
      console.log('⚠️ Usuário sem família, criando família padrão...');
      try {
        const { createDefaultFamily } = await import('@/lib/family-helper');
        const family = await createDefaultFamily(session.user.id, userExists.name || undefined);
        
        familyMember = { familyId: family.id };
        console.log(`✅ Família criada automaticamente: ${family.name} (${family.id})`);
      } catch (error) {
        console.error('❌ Erro ao criar família padrão:', error);
        return NextResponse.json(
          { error: 'Erro ao configurar família do usuário. Tente fazer logout e login novamente.' },
          { status: 500 }
        );
      }
    }

    console.log('👨‍👩‍👧‍👦 Família do usuário:', familyMember.familyId);

    // Verificar se já existe conta com este número na família
>>>>>>> Stashed changes
    const existingAccount = await prisma.bankAccount.findFirst({
      where: {
        userId: session.user.id,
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

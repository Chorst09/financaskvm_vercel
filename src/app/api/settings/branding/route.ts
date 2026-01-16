import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    // Buscar configurações globais do aplicativo
    let settings = await prisma.appSettings.findUnique({
      where: { id: 'default' },
    });

    // Se não existir, criar com valores padrão
    if (!settings) {
      settings = await prisma.appSettings.create({
        data: {
          id: 'default',
          appName: 'Finanças Zen',
          appLogo: null,
        },
      });
    }

    return NextResponse.json({
      logo: settings.appLogo,
      appName: settings.appName,
    });
  } catch (error) {
    console.error('Erro ao buscar branding:', error);
    return NextResponse.json({ 
      error: 'Erro ao buscar configurações' 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    // Verificar se é admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (user?.role !== 'admin') {
      return NextResponse.json({ 
        error: 'Apenas administradores podem alterar o branding' 
      }, { status: 403 });
    }

    const { logo, appName } = await request.json();

    // Validar tamanho do logo (base64)
    if (logo && logo.length > 3 * 1024 * 1024) { // ~2MB em base64
      return NextResponse.json({ 
        error: 'Logo muito grande. Máximo 2MB.' 
      }, { status: 400 });
    }

    // Salvar no banco de dados (configuração global)
    const settings = await prisma.appSettings.upsert({
      where: { id: 'default' },
      update: {
        appLogo: logo,
        appName: appName || 'Finanças Zen',
        updatedAt: new Date(),
      },
      create: {
        id: 'default',
        appLogo: logo,
        appName: appName || 'Finanças Zen',
      },
    });

    console.log('✅ Branding salvo no banco:', {
      appName: settings.appName,
      hasLogo: !!settings.appLogo,
    });

    return NextResponse.json({
      success: true,
      message: 'Configurações salvas com sucesso',
      data: {
        appName: settings.appName,
        appLogo: settings.appLogo,
      },
    });
  } catch (error) {
    console.error('Erro ao salvar branding:', error);
    return NextResponse.json({ 
      error: 'Erro ao salvar configurações' 
    }, { status: 500 });
  }
}

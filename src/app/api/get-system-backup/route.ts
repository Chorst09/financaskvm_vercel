import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import fs from 'fs';
import path from 'path';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    console.log('📋 [GET-SYSTEM-BACKUP] Carregando backup do sistema para:', session.user?.email);

    // Caminho para o arquivo backup.json
    const backupPath = path.join(process.cwd(), 'backup.json');
    
    // Verificar se o arquivo existe
    if (!fs.existsSync(backupPath)) {
      return NextResponse.json({ 
        error: 'Arquivo backup.json não encontrado',
        path: backupPath 
      }, { status: 404 });
    }

    // Ler o arquivo
    const backupContent = fs.readFileSync(backupPath, 'utf8');
    
    // Tentar fazer parse do JSON
    let backupData;
    try {
      backupData = JSON.parse(backupContent);
    } catch (parseError) {
      console.error('Erro ao fazer parse do JSON:', parseError);
      return NextResponse.json({ 
        error: 'Erro ao fazer parse do arquivo JSON',
        details: parseError instanceof Error ? parseError.message : 'Erro desconhecido'
      }, { status: 400 });
    }

    console.log('✅ [GET-SYSTEM-BACKUP] Backup carregado com sucesso');
    console.log('📊 Dados encontrados:', {
      transactions: backupData.transactions?.length || 0,
      bankAccounts: backupData.bankAccounts?.length || 0,
      creditCards: backupData.creditCards?.length || 0,
      vehicles: backupData.vehicles?.length || 0,
      customCategories: backupData.customCategories?.length || 0
    });

    return NextResponse.json({
      success: true,
      data: backupData,
      summary: {
        transactions: backupData.transactions?.length || 0,
        bankAccounts: backupData.bankAccounts?.length || 0,
        creditCards: backupData.creditCards?.length || 0,
        vehicles: backupData.vehicles?.length || 0,
        customCategories: backupData.customCategories?.length || 0
      }
    });

  } catch (error) {
    console.error('❌ [GET-SYSTEM-BACKUP] Erro:', error);
    return NextResponse.json({
      error: 'Erro interno ao carregar backup',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
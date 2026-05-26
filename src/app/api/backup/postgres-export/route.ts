import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-d1';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';

const execAsync = promisify(exec);

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }

    // Verificar se o usuário é admin
    const userRole = (session.user as any).role;
    if (userRole !== 'admin') {
      return NextResponse.json({ 
        error: 'Acesso negado',
        message: 'Apenas administradores podem fazer backup do PostgreSQL'
      }, { status: 403 });
    }

    console.log('🗄️ [POSTGRES BACKUP] Iniciando backup do PostgreSQL...');

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDir = '/tmp';
    const backupFile = path.join(backupDir, `postgres-backup-${timestamp}.dump`);

    // Fazer backup do PostgreSQL
    const pgPassword = process.env.DATABASE_URL?.match(/postgres:([^@]+)@/)?.[1] || '';
    const command = `PGPASSWORD="${pgPassword}" pg_dump -h 127.0.0.1 -U postgres -d postgres -F c -f "${backupFile}"`;

    try {
      await execAsync(command);
      console.log('✅ [POSTGRES BACKUP] Backup criado:', backupFile);

      // Ler o arquivo
      const fileBuffer = await fs.readFile(backupFile);

      // Deletar o arquivo temporário
      await fs.unlink(backupFile);

      // Retornar o arquivo para download
      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': 'application/octet-stream',
          'Content-Disposition': `attachment; filename="postgres-backup-${timestamp}.dump"`
        }
      });

    } catch (error) {
      console.error('❌ [POSTGRES BACKUP] Erro ao criar backup:', error);
      
      // Tentar deletar arquivo se existir
      try {
        await fs.unlink(backupFile);
      } catch {}

      throw error;
    }

  } catch (error) {
    console.error('❌ [POSTGRES BACKUP] Erro:', error);
    return NextResponse.json({
      error: 'Erro ao criar backup PostgreSQL',
      details: error instanceof Error ? error.message : 'Erro desconhecido'
    }, { status: 500 });
  }
}
// @ts-nocheck

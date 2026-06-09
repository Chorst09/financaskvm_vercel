import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth-unified';
import { execFile } from 'child_process';
import { spawn } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import { createWriteStream } from 'fs';
import path from 'path';
import { finished } from 'stream/promises';

const execFileAsync = promisify(execFile);

async function dumpFromDocker(databaseUrl: URL, backupFile: string) {
  const port = databaseUrl.port || '5432';
  const { stdout } = await execFileAsync('docker', ['ps', '--format', '{{.Names}}\t{{.Ports}}']);
  const containerLine = stdout
    .split('\n')
    .find((line) => line.includes(`:${port}->5432`));
  const containerName = containerLine?.split('\t')[0];

  if (!containerName) {
    throw new Error(`Container PostgreSQL da porta ${port} não encontrado`);
  }

  const output = createWriteStream(backupFile);
  const child = spawn('docker', [
    'exec',
    '-e',
    `PGPASSWORD=${decodeURIComponent(databaseUrl.password)}`,
    containerName,
    'pg_dump',
    '--username',
    decodeURIComponent(databaseUrl.username),
    '--dbname',
    databaseUrl.pathname.replace(/^\//, ''),
    '--format',
    'custom',
  ]);

  let stderr = '';
  child.stderr.on('data', (chunk) => {
    stderr += chunk.toString();
  });
  child.stdout.pipe(output);

  const exitCode = await new Promise<number>((resolve, reject) => {
    child.once('error', reject);
    child.once('close', resolve);
  });
  await finished(output);

  if (exitCode !== 0) {
    throw new Error(stderr || `pg_dump no container terminou com código ${exitCode}`);
  }
}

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

    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
      return NextResponse.json({ error: 'DATABASE_URL não configurada' }, { status: 500 });
    }
    const pgDumpUrl = new URL(databaseUrl);
    pgDumpUrl.searchParams.delete('schema');
    pgDumpUrl.searchParams.delete('connection_limit');

    try {
      try {
        await execFileAsync('pg_dump', [
          '--dbname',
          pgDumpUrl.toString(),
          '--format',
          'custom',
          '--file',
          backupFile,
        ]);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        if (!message.includes('server version mismatch')) throw error;
        await dumpFromDocker(pgDumpUrl, backupFile);
      }
      console.log('✅ [POSTGRES BACKUP] Backup criado:', backupFile);

      // Ler o arquivo
      const fileBuffer = await fs.readFile(backupFile);

      // Deletar o arquivo temporário
      await fs.unlink(backupFile);

      // Retornar o arquivo para download
      return new NextResponse(new Uint8Array(fileBuffer), {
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

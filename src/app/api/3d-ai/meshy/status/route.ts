import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/api-session';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const taskId = searchParams.get('taskId');
    const apiKey = (searchParams.get('apiKey') || process.env.MESHY_API_KEY || '').trim();

    if (!taskId) {
      return NextResponse.json({ error: 'taskId é obrigatório' }, { status: 400 });
    }

    if (!apiKey) {
      return NextResponse.json({ error: 'Chave de API do Meshy.ai não informada' }, { status: 400 });
    }

    const res = await fetch(`https://api.meshy.ai/openapi/v2/image-to-3d/${taskId}`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json({
        error: data.message || data.error || 'Erro ao consultar status no Meshy.ai'
      }, { status: res.status });
    }

    return NextResponse.json({
      id: data.id,
      status: data.status, // PENDING, IN_PROGRESS, SUCCEEDED, FAILED, EXPIRED
      progress: data.progress ?? 0,
      modelUrls: data.model_urls || null, // { glb: "...", fbx: "...", obj: "..." }
      thumbnailUrl: data.thumbnail_url || null,
      error: data.task_error?.message || null,
    });
  } catch (error: any) {
    console.error('Erro na rota /api/3d-ai/meshy/status:', error);
    return NextResponse.json({ error: error.message || 'Erro interno' }, { status: 500 });
  }
}

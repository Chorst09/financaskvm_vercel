import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/api-session';

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const body = await req.json();
    const { imageUrl, apiKey, enablePbr, aiModel } = body;

    if (!imageUrl) {
      return NextResponse.json({ error: 'imageUrl é obrigatória' }, { status: 400 });
    }

    // Chave da API do usuário (informada no modal) ou do servidor (.env)
    const meshyKey = (apiKey || process.env.MESHY_API_KEY || '').trim();
    if (!meshyKey) {
      return NextResponse.json({
        error: 'Chave de API do Meshy.ai não informada. Insira sua chave (obtenha gratuitamente em meshy.ai) para gerar o modelo 3D.'
      }, { status: 400 });
    }

    const payload = {
      image_url: imageUrl,
      enable_pbr: enablePbr !== undefined ? enablePbr : true,
      should_texture: true,
      ai_model: aiModel || 'meshy-4',
    };

    const res = await fetch('https://api.meshy.ai/openapi/v2/image-to-3d', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${meshyKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json({
        error: data.message || data.error || 'Erro ao iniciar geração 3D no Meshy.ai'
      }, { status: res.status });
    }

    const taskId = data.result || data.id;
    return NextResponse.json({ taskId });
  } catch (error: any) {
    console.error('Erro na rota /api/3d-ai/meshy/create:', error);
    return NextResponse.json({ error: error.message || 'Erro interno' }, { status: 500 });
  }
}

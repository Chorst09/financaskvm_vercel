import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1One } from '@/lib/d1-client';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const existingVehicle = await queryD1One(
      `SELECT id, name, userId
       FROM vehicles
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    if (!existingVehicle) {
      return NextResponse.json(
        { error: 'Veículo não encontrado' },
        { status: 404 }
      );
    }

    const updated = await executeD1(
      `UPDATE vehicles
       SET photoUrl = ?, updatedAt = ?
       WHERE id = ?`,
      [body.photoUrl || null, new Date().toISOString(), id]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar foto');
    }

    const vehicle = await queryD1One(
      `SELECT id, name, photoUrl
       FROM vehicles
       WHERE id = ?
       LIMIT 1`,
      [id]
    );

    return NextResponse.json({
      success: true,
      vehicle,
    });
  } catch (error) {
    console.error('Erro ao atualizar foto do veículo (D1):', error);
    return NextResponse.json(
      {
        error: 'Erro ao atualizar foto',
        details: error instanceof Error ? error.message : 'Erro desconhecido',
      },
      { status: 500 }
    );
  }
}

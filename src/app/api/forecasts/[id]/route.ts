import { NextRequest, NextResponse } from 'next/server';
import { executeD1, queryD1All, queryD1One } from '@/lib/d1-client';
import { getSessionUser } from '@/lib/api-session';

function cleanForecastData(data: any) {
  return {
    ...data,
    creditCardId:
      data.creditCardId && data.creditCardId !== 'NO_CARD_SELECTED'
        ? data.creditCardId
        : null,
    explicitBankName:
      !data.creditCardId || data.creditCardId === 'NO_CARD_SELECTED'
        ? data.explicitBankName || null
        : null,
    bankAccountId: data.bankAccountId && data.bankAccountId !== 'none' ? data.bankAccountId : null,
  };
}

async function findForecast(id: string, userId: string) {
  return queryD1One(
    `SELECT id, userId, description, amount, type, category, date, dueDate,
            creditCardId, explicitBankName, bankAccountId, isFixed,
            installmentId, currentInstallment, totalInstallments,
            createdAt, updatedAt, familyId
     FROM forecast_items
     WHERE id = ? AND userId = ?
     LIMIT 1`,
    [id, userId]
  );
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;
    const data = await request.json();

    const originalForecast = await findForecast(id, user.id);

    if (!originalForecast) {
      return NextResponse.json({ error: 'Previsão não encontrada' }, { status: 404 });
    }

    const cleanData = cleanForecastData(data);

    const updated = await executeD1(
      `UPDATE forecast_items
       SET description = ?, amount = ?, type = ?, category = ?, date = ?, dueDate = ?,
           creditCardId = ?, explicitBankName = ?, bankAccountId = ?, isFixed = ?,
           installmentId = ?, currentInstallment = ?, totalInstallments = ?, updatedAt = ?
       WHERE id = ? AND userId = ?`,
      [
        cleanData.description,
        cleanData.amount,
        cleanData.type,
        cleanData.category,
        cleanData.date ? new Date(cleanData.date).toISOString() : originalForecast.date,
        cleanData.dueDate ? new Date(cleanData.dueDate).toISOString() : null,
        cleanData.creditCardId,
        cleanData.explicitBankName,
        cleanData.bankAccountId,
        cleanData.isFixed ? 1 : 0,
        cleanData.installmentId || null,
        cleanData.currentInstallment ?? null,
        cleanData.totalInstallments ?? null,
        new Date().toISOString(),
        id,
        user.id,
      ]
    );

    if (!updated.success) {
      throw new Error(updated.error || 'Erro ao atualizar previsão');
    }

    const dueDateChanged =
      cleanData.dueDate &&
      originalForecast.dueDate &&
      new Date(cleanData.dueDate).getTime() !== new Date(originalForecast.dueDate).getTime();

    if (dueDateChanged && originalForecast.installmentId) {
      const dueDateDay = new Date(cleanData.dueDate).getDate();

      const futureForecasts = await queryD1All(
        `SELECT id, date
         FROM forecast_items
         WHERE userId = ?
           AND id <> ?
           AND installmentId = ?
           AND datetime(date) > datetime(?)
         ORDER BY datetime(date) ASC`,
        [user.id, id, originalForecast.installmentId, originalForecast.date]
      );

      for (const futureForecast of futureForecasts) {
        const forecastDate = new Date(futureForecast.date);
        const newFutureDueDate = new Date(
          forecastDate.getFullYear(),
          forecastDate.getMonth(),
          dueDateDay
        ).toISOString();

        await executeD1(
          `UPDATE forecast_items
           SET dueDate = ?, updatedAt = ?
           WHERE id = ?`,
          [newFutureDueDate, new Date().toISOString(), futureForecast.id]
        );
      }
    }

    const forecast = await findForecast(id, user.id);
    return NextResponse.json(forecast);
  } catch (error) {
    console.error('Erro ao atualizar previsão (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();

    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const existing = await findForecast(id, user.id);

    if (!existing) {
      return NextResponse.json({ error: 'Previsão não encontrada' }, { status: 404 });
    }

    const deleted = await executeD1(
      `DELETE FROM forecast_items
       WHERE id = ? AND userId = ?`,
      [id, user.id]
    );

    if (!deleted.success) {
      throw new Error(deleted.error || 'Erro ao deletar previsão');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Erro ao deletar previsão (D1):', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

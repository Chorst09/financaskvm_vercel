// Arquivo legado mantido apenas por compatibilidade.
// A implementação oficial está em /api/planning/budgets.

import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    { error: 'Deprecated route helper. Use /api/planning/budgets.' },
    { status: 410 }
  );
}

export async function POST() {
  return NextResponse.json(
    { error: 'Deprecated route helper. Use /api/planning/budgets.' },
    { status: 410 }
  );
}

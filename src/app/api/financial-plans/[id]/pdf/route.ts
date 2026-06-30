import { NextResponse } from 'next/server';
import PDFDocument from 'pdfkit/js/pdfkit.standalone';

import { getSessionUser } from '@/lib/api-session';
import { queryD1All, queryD1One } from '@/lib/d1-client';

export const runtime = 'nodejs';

type BudgetRow = {
  id: string;
  month: string;
  plannedAmount: number;
  notes?: string | null;
  category_name?: string | null;
  category_type?: string | null;
};

function formatBRL(amount: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);
}

function monthToLabel(month: string) {
  const date = new Date(`${month}-01T00:00:00`);
  if (Number.isNaN(date.getTime())) return month;
  return new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function formatDateBR(date: Date) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function sanitizeFilename(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 80) || 'planejamento-financeiro';
}

function collectPdf(doc: PDFKit.PDFDocument): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    doc.on('data', chunk => chunks.push(Buffer.from(chunk)));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
}

function ensureSpace(doc: PDFKit.PDFDocument, height: number) {
  if (doc.y + height <= doc.page.height - doc.page.margins.bottom) return;
  doc.addPage();
}

function drawKeyValue(doc: PDFKit.PDFDocument, label: string, value: string) {
  doc.font('Helvetica-Bold').fontSize(9).fillColor('#334155').text(label, { continued: true });
  doc.font('Helvetica').fillColor('#0f172a').text(` ${value}`);
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user?.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
    }

    const { id } = await params;

    const plan = await queryD1One(
      `SELECT id, userId, name, startMonth, endMonth, monthlySavingsTarget, status,
              createdAt, updatedAt, familyId
       FROM financial_plans
       WHERE id = ? AND userId = ?
       LIMIT 1`,
      [id, user.id]
    );

    if (!plan) {
      return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
    }

    const budgets = await queryD1All(
      `SELECT
         b.id,
         b.month,
         b.plannedAmount,
         b.notes,
         c.name as category_name,
         c.type as category_type
       FROM financial_plan_budgets b
       LEFT JOIN categories c ON c.id = b.categoryId
       WHERE b.planId = ? AND b.userId = ?
       ORDER BY b.month ASC, c.type ASC, c.name ASC`,
      [id, user.id]
    ) as BudgetRow[];

    const total = budgets.reduce((sum, item) => sum + Number(item.plannedAmount || 0), 0);
    const generatedAt = new Date();
    const doc = new PDFDocument({
      size: 'A4',
      margin: 42,
      bufferPages: true,
      info: {
        Title: `Planejamento Financeiro - ${plan.name}`,
        Author: 'Finanças Zen',
        Subject: 'Planejamento financeiro',
      },
    });
    const pdfPromise = collectPdf(doc);

    doc
      .fillColor('#075985')
      .font('Helvetica-Bold')
      .fontSize(20)
      .text('Planejamento Financeiro', { align: 'left' });

    doc
      .moveDown(0.25)
      .fillColor('#0f172a')
      .fontSize(16)
      .text(plan.name);

    doc
      .moveDown(0.4)
      .font('Helvetica')
      .fontSize(9)
      .fillColor('#64748b')
      .text(`Gerado em ${formatDateBR(generatedAt)} pelo Finanças Zen`);

    doc.moveDown(1);
    drawKeyValue(doc, 'Status:', plan.status === 'active' ? 'Ativo' : String(plan.status));
    drawKeyValue(doc, 'Período:', `${monthToLabel(plan.startMonth)} até ${plan.endMonth ? monthToLabel(plan.endMonth) : 'sem mês final'}`);
    drawKeyValue(doc, 'Total planejado:', formatBRL(total));
    drawKeyValue(doc, 'Itens salvos:', String(budgets.length));

    doc.moveDown(1);
    doc.font('Helvetica-Bold').fontSize(13).fillColor('#0f172a').text('Cronograma salvo');
    doc.moveDown(0.4);

    if (budgets.length === 0) {
      doc.font('Helvetica').fontSize(10).fillColor('#64748b').text('Este planejamento ainda não tem parcelas ou valores salvos.');
    } else {
      const left = doc.page.margins.left;
      const widths = {
        month: 92,
        category: 105,
        notes: 235,
        amount: 76,
      };

      ensureSpace(doc, 28);
      doc.rect(left, doc.y, 510, 22).fill('#e0f2fe');
      doc.fillColor('#0f172a').font('Helvetica-Bold').fontSize(9);
      doc.text('Mês', left + 8, doc.y + 6, { width: widths.month });
      doc.text('Categoria', left + 8 + widths.month, doc.y - 9, { width: widths.category });
      doc.text('Detalhes', left + 8 + widths.month + widths.category, doc.y - 9, { width: widths.notes });
      doc.text('Valor', left + 8 + widths.month + widths.category + widths.notes, doc.y - 9, {
        width: widths.amount,
        align: 'right',
      });
      doc.y += 18;

      budgets.forEach((item, index) => {
        const notes = item.notes || 'Sem detalhes';
        const category = item.category_name || 'Sem categoria';
        const rowHeight = Math.max(
          28,
          doc.heightOfString(notes, { width: widths.notes, lineGap: 1 }) + 14
        );

        ensureSpace(doc, rowHeight + 4);
        const y = doc.y;
        if (index % 2 === 0) {
          doc.rect(left, y, 510, rowHeight).fill('#f8fafc');
        }

        doc.fillColor('#0f172a').font('Helvetica').fontSize(9);
        doc.text(monthToLabel(item.month), left + 8, y + 8, { width: widths.month });
        doc.text(category, left + 8 + widths.month, y + 8, { width: widths.category });
        doc.text(notes, left + 8 + widths.month + widths.category, y + 8, {
          width: widths.notes,
          lineGap: 1,
        });
        doc.font('Helvetica-Bold').text(formatBRL(Number(item.plannedAmount || 0)), left + 8 + widths.month + widths.category + widths.notes, y + 8, {
          width: widths.amount,
          align: 'right',
        });
        doc.y = y + rowHeight;
      });
    }

    const pageCount = doc.bufferedPageRange().count;
    for (let i = 0; i < pageCount; i++) {
      doc.switchToPage(i);
      doc
        .font('Helvetica')
        .fontSize(8)
        .fillColor('#94a3b8')
        .text(
          `Finanças Zen | ${plan.name} | Página ${i + 1} de ${pageCount}`,
          doc.page.margins.left,
          doc.page.height - 28,
          { align: 'center' }
        );
    }

    doc.end();
    const pdf = await pdfPromise;
    const filename = `${sanitizeFilename(plan.name)}.pdf`;

    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${filename}"`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (error) {
    console.error('Erro ao gerar PDF do planejamento:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}

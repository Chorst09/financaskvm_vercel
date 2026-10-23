import { NextRequest, NextResponse } from 'next/server';
import { syncPluggyTransactions } from '@/lib/pluggy';

type PluggyWebhookBody = {
  event?: string;
  itemId?: string;
  item_id?: string;
  accountId?: string;
  account_id?: string;
  clientUserId?: string;
  client_user_id?: string;
  transactionIds?: string[];
  transaction_ids?: string[];
  transactionsCreatedAtFrom?: string;
  data?: {
    itemId?: string;
    item_id?: string;
    accountId?: string;
    account_id?: string;
    transactionIds?: string[];
    transaction_ids?: string[];
    transactionsCreatedAtFrom?: string;
  };
};

const SUPPORTED_EVENTS = new Set([
  'TRANSACTIONS_UPDATED',
  'transactions/created',
  'transactions/updated',
  'item/updated',
]);

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as PluggyWebhookBody;
    const event = body.event;

    if (!event) {
      return NextResponse.json({ error: 'Evento ausente' }, { status: 400 });
    }

    if (!SUPPORTED_EVENTS.has(event)) {
      return NextResponse.json({ ignored: true, event }, { status: 200 });
    }

    const itemId = body.itemId || body.item_id || body.data?.itemId || body.data?.item_id;
    const accountId =
      body.accountId || body.account_id || body.data?.accountId || body.data?.account_id;
    const transactionIds =
      body.transactionIds || body.transaction_ids || body.data?.transactionIds || body.data?.transaction_ids;

    if (!itemId) {
      return NextResponse.json({ error: 'itemId ausente' }, { status: 400 });
    }

    const result = await syncPluggyTransactions({
      itemId,
      accountId,
      transactionIds,
      createdAtFrom: body.transactionsCreatedAtFrom || body.data?.transactionsCreatedAtFrom,
    });

    return NextResponse.json({ success: true, event, ...result }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error('Erro no webhook Pluggy:', message);
    return NextResponse.json(
      { error: 'Erro ao processar webhook Pluggy', details: message },
      { status: 500 }
    );
  }
}

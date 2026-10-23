import { Router } from 'express';
import { z } from 'zod';
import { authenticateToken } from '@/middleware/auth';
import {
  createPluggyConnectToken,
  savePluggyItem,
  syncPluggyTransactions,
} from '@/services/pluggyService';

const router = Router();

const itemSchema = z.object({
  itemId: z.string().min(1),
});

const supportedEvents = new Set([
  'TRANSACTIONS_UPDATED',
  'transactions/created',
  'transactions/updated',
  'item/updated',
]);

router.post('/create-token', authenticateToken, async (req, res) => {
  try {
    const { user } = req as any;
    const token = await createPluggyConnectToken(user.id);
    res.status(200).json(token);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error('Erro ao criar connect token Pluggy:', message);
    res.status(500).json({ error: 'Erro ao criar token Pluggy', details: message });
  }
});

router.post('/items', authenticateToken, async (req, res) => {
  try {
    const { user } = req as any;
    const body = itemSchema.parse(req.body);
    await savePluggyItem(user.id, body.itemId);
    const result = await syncPluggyTransactions({ itemId: body.itemId, clientUserId: user.id });
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Dados invalidos', details: error.errors });
      return;
    }

    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error('Erro ao salvar item Pluggy:', message);
    res.status(500).json({ error: 'Erro ao salvar conexao Pluggy', details: message });
  }
});

router.post('/webhook', async (req, res) => {
  try {
    const body = req.body || {};
    const event = body.event;

    if (!event) {
      res.status(400).json({ error: 'Evento ausente' });
      return;
    }

    if (!supportedEvents.has(event)) {
      res.status(200).json({ ignored: true, event });
      return;
    }

    const itemId = body.itemId || body.item_id || body.data?.itemId || body.data?.item_id;
    if (!itemId) {
      res.status(400).json({ error: 'itemId ausente' });
      return;
    }

    const result = await syncPluggyTransactions({
      itemId,
      accountId: body.accountId || body.account_id || body.data?.accountId || body.data?.account_id,
      transactionIds:
        body.transactionIds || body.transaction_ids || body.data?.transactionIds || body.data?.transaction_ids,
      createdAtFrom: body.transactionsCreatedAtFrom || body.data?.transactionsCreatedAtFrom,
    });

    res.status(200).json({ success: true, event, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error('Erro no webhook Pluggy:', message);
    res.status(500).json({ error: 'Erro ao processar webhook Pluggy', details: message });
  }
});

export default router;

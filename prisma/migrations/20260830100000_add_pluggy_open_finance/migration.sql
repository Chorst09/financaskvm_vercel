-- Open Finance / Pluggy integration for the existing Transacoes module.
-- The system table is public.transactions (Prisma model Transaction).

CREATE TABLE IF NOT EXISTS public.pluggy_items (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  item_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'connected',
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pluggy_items_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS pluggy_items_item_id_key
  ON public.pluggy_items(item_id);

CREATE INDEX IF NOT EXISTS pluggy_items_user_id_idx
  ON public.pluggy_items(user_id);

ALTER TABLE public.transactions
  ADD COLUMN IF NOT EXISTS pluggy_transaction_id TEXT,
  ADD COLUMN IF NOT EXISTS pluggy_item_id TEXT,
  ADD COLUMN IF NOT EXISTS pluggy_account_id TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS transactions_pluggy_transaction_id_key
  ON public.transactions(pluggy_transaction_id);

CREATE INDEX IF NOT EXISTS transactions_pluggy_item_id_idx
  ON public.transactions(pluggy_item_id);

-- DDL requested in the implementation brief, mapped to the existing table:
-- id                  -> public.transactions.id
-- user_id             -> public.transactions."userId"
-- pluggy_transaction_id -> public.transactions.pluggy_transaction_id
-- valor               -> public.transactions.amount
-- descricao           -> public.transactions.description
-- data                -> public.transactions.date
-- tipo_movimento      -> public.transactions.type ('income' = receita, 'expense' = despesa)

-- PostgreSQL DDL for the Financas Zen Open Finance integration.
-- Production already uses public.transactions, so this script extends that table
-- instead of creating a duplicate transacoes table.

CREATE TABLE IF NOT EXISTS public.pluggy_items (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'connected',
  created_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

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

-- If a new standalone Portuguese table is required in another deployment:
-- CREATE EXTENSION IF NOT EXISTS pgcrypto;
-- CREATE TABLE public.transacoes (
--   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
--   user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
--   pluggy_transaction_id TEXT NOT NULL UNIQUE,
--   valor NUMERIC(14, 2) NOT NULL,
--   descricao TEXT NOT NULL,
--   data TIMESTAMP WITH TIME ZONE NOT NULL,
--   tipo_movimento TEXT NOT NULL CHECK (tipo_movimento IN ('receita', 'despesa'))
-- );

-- Data-preserving compatibility for installations created by older SQL scripts.
-- No tables, rows or monetary columns are removed or rewritten.
BEGIN;
DO $$
DECLARE
  item RECORD;
BEGIN
  FOR item IN SELECT * FROM (VALUES
    ('plan_actions', 'plan_id', 'planId'),
    ('plan_actions', 'user_id', 'userId'),
    ('plan_actions', 'due_date', 'dueDate'),
    ('plan_actions', 'created_at', 'createdAt'),
    ('plan_actions', 'updated_at', 'updatedAt'),
    ('vehicle_fixed_costs', 'user_id', 'userId'),
    ('vehicle_fixed_costs', 'vehicle_id', 'vehicleId'),
    ('vehicle_fixed_costs', 'cost_type', 'costType'),
    ('vehicle_fixed_costs', 'reference_year', 'referenceYear'),
    ('vehicle_fixed_costs', 'due_date', 'dueDate'),
    ('vehicle_fixed_costs', 'created_at', 'createdAt'),
    ('vehicle_fixed_costs', 'updated_at', 'updatedAt')
  ) AS changes(table_name, old_name, new_name)
  LOOP
    IF EXISTS (SELECT 1 FROM information_schema.columns c
      WHERE c.table_schema = 'public' AND c.table_name = item.table_name AND c.column_name = item.old_name) THEN
      IF EXISTS (SELECT 1 FROM information_schema.columns c
        WHERE c.table_schema = 'public' AND c.table_name = item.table_name AND c.column_name = item.new_name) THEN
        RAISE EXCEPTION 'Ambiguous legacy columns in %.%: manual review required', item.table_name, item.old_name;
      END IF;
      EXECUTE format('ALTER TABLE public.%I RENAME COLUMN %I TO %I', item.table_name, item.old_name, item.new_name);
    END IF;
  END LOOP;

  IF to_regclass('public.vehicle_history') IS NOT NULL THEN
    -- Remove text defaults before converting timestamps; the old normalization
    -- migration could not convert these defaults on some installations.
    ALTER TABLE public.vehicle_history ALTER COLUMN "createdAt" DROP DEFAULT,
      ALTER COLUMN "updatedAt" DROP DEFAULT;
    PERFORM set_config('TimeZone', 'UTC', true);
    ALTER TABLE public.vehicle_history
      ALTER COLUMN "eventDate" TYPE TIMESTAMP(3) USING ("eventDate"::timestamptz AT TIME ZONE 'UTC'),
      ALTER COLUMN "createdAt" TYPE TIMESTAMP(3) USING ("createdAt"::timestamptz AT TIME ZONE 'UTC'),
      ALTER COLUMN "updatedAt" TYPE TIMESTAMP(3) USING ("updatedAt"::timestamptz AT TIME ZONE 'UTC');
    ALTER TABLE public.vehicle_history ALTER COLUMN "createdAt" SET DEFAULT CURRENT_TIMESTAMP;
  END IF;
END $$;

-- These additions may already exist even when migration history is incomplete.
ALTER TABLE public.vehicle_expenses
  ADD COLUMN IF NOT EXISTS "fileDataUri" TEXT,
  ADD COLUMN IF NOT EXISTS "fileName" TEXT,
  ADD COLUMN IF NOT EXISTS "fileType" TEXT;
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS "resetToken" TEXT,
  ADD COLUMN IF NOT EXISTS "resetTokenExpiry" TIMESTAMP(3),
  ALTER COLUMN "status" SET DEFAULT 'active';
COMMIT;

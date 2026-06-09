DO $$
DECLARE
  column_pair TEXT[];
BEGIN
  IF to_regclass('public.vehicle_history') IS NULL THEN
    CREATE TABLE "public"."vehicle_history" (
      "id" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "vehicleId" TEXT NOT NULL,
      "eventType" TEXT NOT NULL,
      "title" TEXT NOT NULL,
      "description" TEXT,
      "eventDate" TIMESTAMP(3) NOT NULL,
      "odometer" INTEGER,
      "amount" DOUBLE PRECISION,
      "location" TEXT,
      "fileDataUri" TEXT,
      "fileName" TEXT,
      "fileType" TEXT,
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      "familyId" TEXT,
      CONSTRAINT "vehicle_history_pkey" PRIMARY KEY ("id")
    );
  ELSE
    FOREACH column_pair SLICE 1 IN ARRAY ARRAY[
      ['userid', 'userId'],
      ['vehicleid', 'vehicleId'],
      ['eventtype', 'eventType'],
      ['eventdate', 'eventDate'],
      ['filedatauri', 'fileDataUri'],
      ['filename', 'fileName'],
      ['filetype', 'fileType'],
      ['createdat', 'createdAt'],
      ['updatedat', 'updatedAt'],
      ['familyid', 'familyId']
    ]
    LOOP
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'vehicle_history'
          AND column_name = column_pair[1]
      ) AND NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'vehicle_history'
          AND column_name = column_pair[2]
      ) THEN
        EXECUTE format(
          'ALTER TABLE "public"."vehicle_history" RENAME COLUMN %I TO %I',
          column_pair[1],
          column_pair[2]
        );
      END IF;
    END LOOP;

    ALTER TABLE "public"."vehicle_history"
      ALTER COLUMN "eventDate" TYPE TIMESTAMP(3) USING "eventDate"::timestamp,
      ALTER COLUMN "createdAt" TYPE TIMESTAMP(3) USING "createdAt"::timestamp,
      ALTER COLUMN "updatedAt" TYPE TIMESTAMP(3) USING "updatedAt"::timestamp;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS "vehicle_history_userId_vehicleId_eventDate_idx"
ON "public"."vehicle_history"("userId", "vehicleId", "eventDate");

CREATE INDEX IF NOT EXISTS "vehicle_history_familyId_idx"
ON "public"."vehicle_history"("familyId");

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'vehicle_history_userId_fkey') THEN
    ALTER TABLE "public"."vehicle_history"
    ADD CONSTRAINT "vehicle_history_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'vehicle_history_vehicleId_fkey') THEN
    ALTER TABLE "public"."vehicle_history"
    ADD CONSTRAINT "vehicle_history_vehicleId_fkey"
    FOREIGN KEY ("vehicleId") REFERENCES "public"."vehicles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'vehicle_history_familyId_fkey') THEN
    ALTER TABLE "public"."vehicle_history"
    ADD CONSTRAINT "vehicle_history_familyId_fkey"
    FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

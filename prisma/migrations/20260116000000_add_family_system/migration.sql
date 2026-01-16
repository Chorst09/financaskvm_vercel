-- ============================================
-- MIGRAÇÃO: Sistema de Famílias (Multi-Tenant)
-- ============================================
-- Esta migração transforma o sistema de single-user para multi-tenant
-- baseado em famílias, permitindo compartilhamento real de dados.

-- 1. Criar tabela de Famílias
CREATE TABLE "public"."families" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "families_pkey" PRIMARY KEY ("id")
);

-- 2. Criar tabela de Membros da Família (N:N)
CREATE TABLE "public"."family_members" (
    "id" TEXT NOT NULL,
    "familyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'member',
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "family_members_pkey" PRIMARY KEY ("id")
);

-- 3. Criar tabela de Convites para Família
CREATE TABLE "public"."family_invitations" (
    "id" TEXT NOT NULL,
    "familyId" TEXT NOT NULL,
    "invitedBy" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'member',
    "status" TEXT NOT NULL DEFAULT 'pending',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "acceptedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "family_invitations_pkey" PRIMARY KEY ("id")
);

-- 4. Adicionar índices e constraints
CREATE UNIQUE INDEX "family_members_familyId_userId_key" ON "public"."family_members"("familyId", "userId");
CREATE INDEX "family_members_userId_idx" ON "public"."family_members"("userId");
CREATE INDEX "family_members_familyId_role_idx" ON "public"."family_members"("familyId", "role");

CREATE UNIQUE INDEX "family_invitations_token_key" ON "public"."family_invitations"("token");
CREATE INDEX "family_invitations_token_idx" ON "public"."family_invitations"("token");
CREATE INDEX "family_invitations_email_status_idx" ON "public"."family_invitations"("email", "status");
CREATE INDEX "family_invitations_familyId_status_idx" ON "public"."family_invitations"("familyId", "status");

-- 5. Adicionar foreign keys
ALTER TABLE "public"."family_members" ADD CONSTRAINT "family_members_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."family_members" ADD CONSTRAINT "family_members_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."family_invitations" ADD CONSTRAINT "family_invitations_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."family_invitations" ADD CONSTRAINT "family_invitations_invitedBy_fkey" FOREIGN KEY ("invitedBy") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ============================================
-- MIGRAÇÃO DE DADOS EXISTENTES
-- ============================================

-- 6. Para cada usuário existente, criar uma família padrão
INSERT INTO "public"."families" ("id", "name", "description", "createdAt", "updatedAt")
SELECT 
    'fam_' || "id" as "id",
    COALESCE("name", "email") || ' - Família' as "name",
    'Família criada automaticamente na migração' as "description",
    CURRENT_TIMESTAMP as "createdAt",
    CURRENT_TIMESTAMP as "updatedAt"
FROM "public"."users";

-- 7. Adicionar cada usuário como owner de sua própria família
INSERT INTO "public"."family_members" ("id", "familyId", "userId", "role", "joinedAt", "createdAt", "updatedAt")
SELECT 
    'mem_' || "id" as "id",
    'fam_' || "id" as "familyId",
    "id" as "userId",
    'owner' as "role",
    CURRENT_TIMESTAMP as "joinedAt",
    CURRENT_TIMESTAMP as "createdAt",
    CURRENT_TIMESTAMP as "updatedAt"
FROM "public"."users";

-- ============================================
-- ADICIONAR COLUNA familyId NAS TABELAS
-- ============================================

-- 8. Adicionar familyId em todas as tabelas (temporariamente nullable)
ALTER TABLE "public"."bank_accounts" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."credit_cards" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."categories" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."transactions" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."financial_goals" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."investments" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."vehicles" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."renovations" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."travels" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."forecast_items" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."vehicle_expenses" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."scheduled_maintenances" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."suppliers" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."materials" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."simulated_routes" ADD COLUMN "familyId" TEXT;
ALTER TABLE "public"."renovation_expenses" ADD COLUMN "familyId" TEXT;

-- 9. Preencher familyId com base no userId existente
UPDATE "public"."bank_accounts" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."credit_cards" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."categories" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."transactions" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."financial_goals" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."investments" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."vehicles" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."renovations" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."travels" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."forecast_items" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."vehicle_expenses" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."scheduled_maintenances" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."suppliers" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."materials" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."simulated_routes" SET "familyId" = 'fam_' || "userId";
UPDATE "public"."renovation_expenses" SET "familyId" = 'fam_' || "userId";

-- 10. Tornar familyId obrigatório (NOT NULL)
ALTER TABLE "public"."bank_accounts" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."credit_cards" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."categories" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."transactions" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."financial_goals" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."investments" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."vehicles" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."renovations" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."travels" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."forecast_items" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."vehicle_expenses" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."scheduled_maintenances" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."suppliers" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."materials" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."simulated_routes" ALTER COLUMN "familyId" SET NOT NULL;
ALTER TABLE "public"."renovation_expenses" ALTER COLUMN "familyId" SET NOT NULL;

-- 11. Adicionar foreign keys para familyId
ALTER TABLE "public"."bank_accounts" ADD CONSTRAINT "bank_accounts_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."credit_cards" ADD CONSTRAINT "credit_cards_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."categories" ADD CONSTRAINT "categories_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."transactions" ADD CONSTRAINT "transactions_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."financial_goals" ADD CONSTRAINT "financial_goals_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."investments" ADD CONSTRAINT "investments_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."vehicles" ADD CONSTRAINT "vehicles_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."renovations" ADD CONSTRAINT "renovations_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."travels" ADD CONSTRAINT "travels_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."forecast_items" ADD CONSTRAINT "forecast_items_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."vehicle_expenses" ADD CONSTRAINT "vehicle_expenses_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."scheduled_maintenances" ADD CONSTRAINT "scheduled_maintenances_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."suppliers" ADD CONSTRAINT "suppliers_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."materials" ADD CONSTRAINT "materials_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."simulated_routes" ADD CONSTRAINT "simulated_routes_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "public"."renovation_expenses" ADD CONSTRAINT "renovation_expenses_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- 12. Adicionar índices para familyId
CREATE INDEX "bank_accounts_familyId_idx" ON "public"."bank_accounts"("familyId");
CREATE INDEX "credit_cards_familyId_idx" ON "public"."credit_cards"("familyId");
CREATE INDEX "categories_familyId_idx" ON "public"."categories"("familyId");
CREATE INDEX "transactions_familyId_date_idx" ON "public"."transactions"("familyId", "date");
CREATE INDEX "transactions_userId_idx" ON "public"."transactions"("userId");
CREATE INDEX "financial_goals_familyId_idx" ON "public"."financial_goals"("familyId");
CREATE INDEX "investments_familyId_idx" ON "public"."investments"("familyId");
CREATE INDEX "vehicles_familyId_idx" ON "public"."vehicles"("familyId");
CREATE INDEX "renovations_familyId_idx" ON "public"."renovations"("familyId");
CREATE INDEX "travels_familyId_idx" ON "public"."travels"("familyId");
CREATE INDEX "forecast_items_familyId_idx" ON "public"."forecast_items"("familyId");
CREATE INDEX "vehicle_expenses_familyId_idx" ON "public"."vehicle_expenses"("familyId");
CREATE INDEX "scheduled_maintenances_familyId_idx" ON "public"."scheduled_maintenances"("familyId");
CREATE INDEX "suppliers_familyId_idx" ON "public"."suppliers"("familyId");
CREATE INDEX "materials_familyId_idx" ON "public"."materials"("familyId");
CREATE INDEX "simulated_routes_familyId_idx" ON "public"."simulated_routes"("familyId");
CREATE INDEX "renovation_expenses_familyId_idx" ON "public"."renovation_expenses"("familyId");

-- 13. Atualizar constraints únicos para usar familyId em vez de userId
DROP INDEX IF EXISTS "bank_accounts_userId_accountNumber_key";
CREATE UNIQUE INDEX "bank_accounts_familyId_accountNumber_key" ON "public"."bank_accounts"("familyId", "accountNumber");

DROP INDEX IF EXISTS "categories_userId_name_key";
CREATE UNIQUE INDEX "categories_familyId_name_key" ON "public"."categories"("familyId", "name");

DROP INDEX IF EXISTS "vehicles_userId_licensePlate_key";
CREATE UNIQUE INDEX "vehicles_familyId_licensePlate_key" ON "public"."vehicles"("familyId", "licensePlate");

DROP INDEX IF EXISTS "suppliers_userId_name_key";
CREATE UNIQUE INDEX "suppliers_familyId_name_key" ON "public"."suppliers"("familyId", "name");

DROP INDEX IF EXISTS "materials_userId_name_key";
CREATE UNIQUE INDEX "materials_familyId_name_key" ON "public"."materials"("familyId", "name");

-- 14. Remover índice antigo de transactions
DROP INDEX IF EXISTS "transactions_userId_date_idx";

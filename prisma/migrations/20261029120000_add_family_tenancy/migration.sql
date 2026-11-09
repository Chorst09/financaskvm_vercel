-- Additive migration: existing financial data is left untouched.
CREATE TYPE "public"."FamilyRole" AS ENUM ('ADMIN', 'MEMBER');
CREATE TYPE "public"."FamilyPlanStatus" AS ENUM ('TRIAL', 'ACTIVE', 'SUSPENDED', 'EXPIRED');
ALTER TABLE "public"."families"
 ADD COLUMN "schemaName" TEXT,
 ADD COLUMN "provisioningStatus" TEXT NOT NULL DEFAULT 'legacy',
 ADD COLUMN "schemaVersion" INTEGER NOT NULL DEFAULT 0,
 ADD COLUMN "planStatus" "public"."FamilyPlanStatus" NOT NULL DEFAULT 'TRIAL',
 ADD COLUMN "planExpiresAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "families_schemaName_key" ON "public"."families"("schemaName");
ALTER TABLE "public"."users" ADD COLUMN "familyId" TEXT, ADD COLUMN "familyRole" "public"."FamilyRole";
ALTER TABLE "public"."users" ADD CONSTRAINT "users_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "public"."users" ADD CONSTRAINT "users_family_role_check" CHECK (("familyId" IS NULL) = ("familyRole" IS NULL));
ALTER TABLE "public"."families" ADD CONSTRAINT "families_schema_name_check" CHECK ("schemaName" IS NULL OR "schemaName" ~ '^family_[0-9a-f]{32}$');
CREATE INDEX "users_familyId_idx" ON "public"."users"("familyId");
CREATE UNIQUE INDEX "users_one_family_admin_idx" ON "public"."users"("familyId") WHERE "familyRole" = 'ADMIN';

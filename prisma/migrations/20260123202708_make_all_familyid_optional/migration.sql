-- AlterTable
ALTER TABLE "public"."categories" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."family_invitations" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."family_members" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."financial_goals" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."forecast_items" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."investments" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."materials" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."renovation_expenses" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."renovations" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."scheduled_maintenances" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."simulated_routes" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."suppliers" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."transactions" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."travels" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."vehicle_expenses" ALTER COLUMN "familyId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."vehicles" ALTER COLUMN "familyId" DROP NOT NULL;

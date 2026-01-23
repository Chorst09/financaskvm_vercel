/*
  Warnings:

  - A unique constraint covering the columns `[familyId,name]` on the table `categories` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[familyId,name]` on the table `materials` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[familyId,name]` on the table `suppliers` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[familyId,licensePlate]` on the table `vehicles` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `familyId` to the `categories` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `financial_goals` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `forecast_items` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `investments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `materials` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `renovation_expenses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `renovations` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `scheduled_maintenances` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `simulated_routes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `suppliers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `transactions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `travels` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `vehicle_expenses` table without a default value. This is not possible if the table is not empty.
  - Added the required column `familyId` to the `vehicles` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "public"."categories_userId_name_key";

-- DropIndex
DROP INDEX "public"."materials_userId_name_key";

-- DropIndex
DROP INDEX "public"."suppliers_userId_name_key";

-- DropIndex
DROP INDEX "public"."transactions_userId_date_idx";

-- DropIndex
DROP INDEX "public"."vehicles_userId_licensePlate_key";

-- AlterTable
ALTER TABLE "public"."bank_accounts" ADD COLUMN     "familyId" TEXT;

-- AlterTable
ALTER TABLE "public"."categories" ADD COLUMN     "familyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."credit_cards" ADD COLUMN     "familyId" TEXT;

-- AlterTable
ALTER TABLE "public"."financial_goals" ADD COLUMN     "familyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."forecast_items" ADD COLUMN     "familyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."investments" ADD COLUMN     "familyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."materials" ADD COLUMN     "familyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."renovation_expenses" ADD COLUMN     "familyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."renovations" ADD COLUMN     "familyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."scheduled_maintenances" ADD COLUMN     "familyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."simulated_routes" ADD COLUMN     "familyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."suppliers" ADD COLUMN     "familyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."transactions" ADD COLUMN     "familyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."travels" ADD COLUMN     "familyId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "public"."vehicle_expenses" ADD COLUMN     "familyId" TEXT NOT NULL,
ADD COLUMN     "maintenanceType" TEXT,
ADD COLUMN     "station" TEXT;

-- AlterTable
ALTER TABLE "public"."vehicles" ADD COLUMN     "familyId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "public"."app_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "appName" TEXT NOT NULL DEFAULT 'Finanças Zen',
    "appLogo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "app_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."families" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "families_pkey" PRIMARY KEY ("id")
);

-- CreateTable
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

-- CreateTable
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

-- CreateIndex
CREATE UNIQUE INDEX "family_invitations_token_key" ON "public"."family_invitations"("token");

-- CreateIndex
CREATE INDEX "family_invitations_email_status_idx" ON "public"."family_invitations"("email", "status");

-- CreateIndex
CREATE INDEX "family_invitations_familyId_status_idx" ON "public"."family_invitations"("familyId", "status");

-- CreateIndex
CREATE INDEX "family_invitations_token_idx" ON "public"."family_invitations"("token");

-- CreateIndex
CREATE INDEX "family_members_familyId_role_idx" ON "public"."family_members"("familyId", "role");

-- CreateIndex
CREATE INDEX "family_members_userId_idx" ON "public"."family_members"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "family_members_familyId_userId_key" ON "public"."family_members"("familyId", "userId");

-- CreateIndex
CREATE INDEX "bank_accounts_familyId_idx" ON "public"."bank_accounts"("familyId");

-- CreateIndex
CREATE INDEX "categories_familyId_idx" ON "public"."categories"("familyId");

-- CreateIndex
CREATE UNIQUE INDEX "categories_familyId_name_key" ON "public"."categories"("familyId", "name");

-- CreateIndex
CREATE INDEX "credit_cards_familyId_idx" ON "public"."credit_cards"("familyId");

-- CreateIndex
CREATE INDEX "financial_goals_familyId_idx" ON "public"."financial_goals"("familyId");

-- CreateIndex
CREATE INDEX "forecast_items_familyId_idx" ON "public"."forecast_items"("familyId");

-- CreateIndex
CREATE INDEX "investments_familyId_idx" ON "public"."investments"("familyId");

-- CreateIndex
CREATE INDEX "materials_familyId_idx" ON "public"."materials"("familyId");

-- CreateIndex
CREATE UNIQUE INDEX "materials_familyId_name_key" ON "public"."materials"("familyId", "name");

-- CreateIndex
CREATE INDEX "renovation_expenses_familyId_idx" ON "public"."renovation_expenses"("familyId");

-- CreateIndex
CREATE INDEX "renovations_familyId_idx" ON "public"."renovations"("familyId");

-- CreateIndex
CREATE INDEX "scheduled_maintenances_familyId_idx" ON "public"."scheduled_maintenances"("familyId");

-- CreateIndex
CREATE INDEX "simulated_routes_familyId_idx" ON "public"."simulated_routes"("familyId");

-- CreateIndex
CREATE INDEX "suppliers_familyId_idx" ON "public"."suppliers"("familyId");

-- CreateIndex
CREATE UNIQUE INDEX "suppliers_familyId_name_key" ON "public"."suppliers"("familyId", "name");

-- CreateIndex
CREATE INDEX "transactions_familyId_date_idx" ON "public"."transactions"("familyId", "date");

-- CreateIndex
CREATE INDEX "transactions_userId_idx" ON "public"."transactions"("userId");

-- CreateIndex
CREATE INDEX "travels_familyId_idx" ON "public"."travels"("familyId");

-- CreateIndex
CREATE INDEX "vehicle_expenses_familyId_idx" ON "public"."vehicle_expenses"("familyId");

-- CreateIndex
CREATE INDEX "vehicles_familyId_idx" ON "public"."vehicles"("familyId");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_familyId_licensePlate_key" ON "public"."vehicles"("familyId", "licensePlate");

-- AddForeignKey
ALTER TABLE "public"."bank_accounts" ADD CONSTRAINT "bank_accounts_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."credit_cards" ADD CONSTRAINT "credit_cards_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."categories" ADD CONSTRAINT "categories_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."transactions" ADD CONSTRAINT "transactions_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."financial_goals" ADD CONSTRAINT "financial_goals_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."investments" ADD CONSTRAINT "investments_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."vehicles" ADD CONSTRAINT "vehicles_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."renovations" ADD CONSTRAINT "renovations_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."travels" ADD CONSTRAINT "travels_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."forecast_items" ADD CONSTRAINT "forecast_items_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."vehicle_expenses" ADD CONSTRAINT "vehicle_expenses_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."scheduled_maintenances" ADD CONSTRAINT "scheduled_maintenances_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."suppliers" ADD CONSTRAINT "suppliers_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."materials" ADD CONSTRAINT "materials_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."simulated_routes" ADD CONSTRAINT "simulated_routes_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."renovation_expenses" ADD CONSTRAINT "renovation_expenses_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."family_invitations" ADD CONSTRAINT "family_invitations_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."family_invitations" ADD CONSTRAINT "family_invitations_invitedBy_fkey" FOREIGN KEY ("invitedBy") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."family_members" ADD CONSTRAINT "family_members_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."family_members" ADD CONSTRAINT "family_members_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

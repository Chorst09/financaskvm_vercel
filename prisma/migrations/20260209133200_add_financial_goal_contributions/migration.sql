-- AlterTable
ALTER TABLE "public"."financial_goals" ADD COLUMN     "description" TEXT,
ADD COLUMN     "priority" INTEGER NOT NULL DEFAULT 3,
ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'active';

-- CreateTable
CREATE TABLE "public"."financial_goal_contributions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "goalId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'contribution',
    "amount" DOUBLE PRECISION NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "familyId" TEXT,

    CONSTRAINT "financial_goal_contributions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "financial_goal_contributions_goalId_date_idx" ON "public"."financial_goal_contributions"("goalId", "date");

-- CreateIndex
CREATE INDEX "financial_goal_contributions_userId_idx" ON "public"."financial_goal_contributions"("userId");

-- CreateIndex
CREATE INDEX "financial_goal_contributions_familyId_idx" ON "public"."financial_goal_contributions"("familyId");

-- CreateIndex
CREATE INDEX "financial_goals_userId_idx" ON "public"."financial_goals"("userId");

-- AddForeignKey
ALTER TABLE "public"."financial_goal_contributions" ADD CONSTRAINT "financial_goal_contributions_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."financial_goal_contributions" ADD CONSTRAINT "financial_goal_contributions_goalId_fkey" FOREIGN KEY ("goalId") REFERENCES "public"."financial_goals"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."financial_goal_contributions" ADD CONSTRAINT "financial_goal_contributions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

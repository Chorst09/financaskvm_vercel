-- CreateTable
CREATE TABLE "public"."financial_plans" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "startMonth" TEXT NOT NULL,
    "endMonth" TEXT,
    "monthlySavingsTarget" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'active',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "familyId" TEXT,

    CONSTRAINT "financial_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."financial_plan_budgets" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "plannedAmount" DOUBLE PRECISION NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "familyId" TEXT,

    CONSTRAINT "financial_plan_budgets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "financial_plans_userId_idx" ON "public"."financial_plans"("userId");

-- CreateIndex
CREATE INDEX "financial_plans_familyId_idx" ON "public"."financial_plans"("familyId");

-- CreateIndex
CREATE UNIQUE INDEX "financial_plan_budgets_planId_month_categoryId_key" ON "public"."financial_plan_budgets"("planId", "month", "categoryId");

-- CreateIndex
CREATE INDEX "financial_plan_budgets_planId_month_idx" ON "public"."financial_plan_budgets"("planId", "month");

-- CreateIndex
CREATE INDEX "financial_plan_budgets_userId_idx" ON "public"."financial_plan_budgets"("userId");

-- CreateIndex
CREATE INDEX "financial_plan_budgets_familyId_idx" ON "public"."financial_plan_budgets"("familyId");

-- AddForeignKey
ALTER TABLE "public"."financial_plans" ADD CONSTRAINT "financial_plans_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."financial_plans" ADD CONSTRAINT "financial_plans_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."financial_plan_budgets" ADD CONSTRAINT "financial_plan_budgets_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."financial_plan_budgets" ADD CONSTRAINT "financial_plan_budgets_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."financial_plan_budgets" ADD CONSTRAINT "financial_plan_budgets_planId_fkey" FOREIGN KEY ("planId") REFERENCES "public"."financial_plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."financial_plan_budgets" ADD CONSTRAINT "financial_plan_budgets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

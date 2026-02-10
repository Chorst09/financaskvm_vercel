-- CreateTable
CREATE TABLE "public"."family_financial_plannings" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "monthlyNetIncome" DOUBLE PRECISION NOT NULL,
    "familyComposition" TEXT NOT NULL,
    "fixedExpenses" DOUBLE PRECISION NOT NULL,
    "debts" TEXT NOT NULL,
    "objectives" TEXT[],
    "riskProfile" TEXT NOT NULL DEFAULT 'MODERADO',
    "report" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "familyId" TEXT,

    CONSTRAINT "family_financial_plannings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."cash_flow_projections" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "projectedBalance" DOUBLE PRECISION NOT NULL,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cash_flow_projections_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "family_financial_plannings_userId_updatedAt_idx" ON "public"."family_financial_plannings"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "family_financial_plannings_familyId_idx" ON "public"."family_financial_plannings"("familyId");

-- CreateIndex
CREATE INDEX "cash_flow_projections_userId_date_idx" ON "public"."cash_flow_projections"("userId", "date");

-- AddForeignKey
ALTER TABLE "public"."family_financial_plannings" ADD CONSTRAINT "family_financial_plannings_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "public"."families"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."family_financial_plannings" ADD CONSTRAINT "family_financial_plannings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."cash_flow_projections" ADD CONSTRAINT "cash_flow_projections_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;


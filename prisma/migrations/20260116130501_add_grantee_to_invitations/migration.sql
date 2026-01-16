-- AlterTable
ALTER TABLE "public"."family_invitations" ADD COLUMN     "granteeId" TEXT;

-- CreateTable
CREATE TABLE "public"."app_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "appName" TEXT NOT NULL DEFAULT 'Finanças Zen',
    "appLogo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "app_settings_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."family_invitations" ADD CONSTRAINT "family_invitations_granteeId_fkey" FOREIGN KEY ("granteeId") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

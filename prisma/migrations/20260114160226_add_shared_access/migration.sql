-- CreateTable
CREATE TABLE "public"."shared_accesses" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "granteeId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'viewer',
    "status" TEXT NOT NULL DEFAULT 'pending',
    "inviteEmail" TEXT,
    "inviteToken" TEXT,
    "expiresAt" TIMESTAMP(3),
    "acceptedAt" TIMESTAMP(3),
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shared_accesses_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "shared_accesses_inviteToken_key" ON "public"."shared_accesses"("inviteToken");

-- CreateIndex
CREATE INDEX "shared_accesses_inviteToken_idx" ON "public"."shared_accesses"("inviteToken");

-- CreateIndex
CREATE INDEX "shared_accesses_ownerId_status_idx" ON "public"."shared_accesses"("ownerId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "shared_accesses_ownerId_granteeId_key" ON "public"."shared_accesses"("ownerId", "granteeId");

-- AddForeignKey
ALTER TABLE "public"."shared_accesses" ADD CONSTRAINT "shared_accesses_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."shared_accesses" ADD CONSTRAINT "shared_accesses_granteeId_fkey" FOREIGN KEY ("granteeId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

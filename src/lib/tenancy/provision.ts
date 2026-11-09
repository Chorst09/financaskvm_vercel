import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import { centralPrisma } from "../prisma";
import { assertSchemaName } from "./policy";

export const TENANT_SCHEMA_VERSION = 1;
export async function applyInitialTenantMigration(tx: Prisma.TransactionClient, schemaName: string) {
  assertSchemaName(schemaName);
  // Identifiers cannot be SQL parameters: only validated server-generated names.
  await tx.$executeRawUnsafe(`CREATE SCHEMA "${schemaName}"`);
  // Transaction-local: pooled connections never retain another family search_path.
  await tx.$queryRaw`SELECT set_config('search_path', ${schemaName + ',pg_catalog'}, true)`;
  const sql = await readFile(path.join(process.cwd(), "prisma/tenant/migrations/0001_initial/migration.sql"), "utf8");
  // This checked-in Prisma-generated migration contains plain DDL only.
  for (const statement of sql.split(";").map(part => part.trim()).filter(Boolean)) {
    await tx.$executeRawUnsafe(statement);
  }
  // Central Prisma models are schema-qualified, but restore for raw callers too.
  await tx.$queryRaw`SELECT set_config('search_path', 'public,pg_catalog', true)`;
}

type Registration = {
  familyName: string; name: string; email: string; password: string;
  planId?: string | null;
};
export async function provisionFamily(input: Registration) {
  const familyId = randomUUID();
  const schemaName = assertSchemaName(`family_${familyId.replaceAll("-", "")}`);
  const password = await bcrypt.hash(input.password, 12);
  const trialEndsAt = new Date(Date.now() + 7 * 86400000);
  return centralPrisma.$transaction(async tx => {
    const selectedPlan = input.planId && input.planId !== "trial"
      ? await tx.licensePlan.findFirst({ where: { id: input.planId, isActive: true } }) : null;
    if (input.planId && input.planId !== "trial" && !selectedPlan) throw new Error("Plano inválido");
    await tx.families.create({ data: { id: familyId, name: input.familyName,
      schemaName, provisioningStatus: "provisioning", planStatus: "TRIAL",
      planExpiresAt: trialEndsAt, updatedAt: new Date() } });
    await applyInitialTenantMigration(tx, schemaName);
    const user = await tx.user.create({ data: {
      name: input.name, email: input.email.trim().toLowerCase(), password,
      // Platform privileges and family privileges must never be conflated.
      role: "user", familyRole: "ADMIN", familyId, status: "active",
      licenseStatus: "trial", trialEndsAt,
    }, select: { id: true, name: true, email: true, familyId: true, familyRole: true } });
    await tx.family_members.create({ data: { id: randomUUID(), userId: user.id,
      familyId, role: "admin", updatedAt: new Date() } });
    if (selectedPlan) await tx.license.create({ data: {
      userId: user.id, planId: selectedPlan.id, licenseKey: `PENDING-${randomUUID()}`,
      status: "pending", paymentStatus: "pending", paymentAmount: selectedPlan.price,
      expiryDate: new Date(Date.now() + selectedPlan.durationDays * 86400000),
    } });
    await tx.families.update({ where: { id: familyId }, data: {
      provisioningStatus: "ready", schemaVersion: TENANT_SCHEMA_VERSION,
    } });
    return { user, family: { id: familyId, name: input.familyName, schemaName }, trialEndsAt };
  }, { maxWait: 10000, timeout: 60000 });
}

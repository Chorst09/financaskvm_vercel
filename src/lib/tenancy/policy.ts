export class TenantAccessError extends Error {
  constructor(message: string, public readonly status = 403) { super(message); }
}

export function assertSchemaName(value: string): string {
  if (!/^family_[0-9a-f]{32}$/.test(value)) throw new TenantAccessError("Schema de família inválido");
  return value;
}

export function assertFamilyAccess(family: {
  provisioningStatus: string; schemaName: string | null;
  planStatus: string; planExpiresAt: Date | null;
}, now = new Date()) {
  if (family.provisioningStatus !== "ready" || !family.schemaName) {
    throw new TenantAccessError("Família ainda não provisionada");
  }
  assertSchemaName(family.schemaName);
  if (!["TRIAL", "ACTIVE"].includes(family.planStatus) ||
      (family.planStatus === "TRIAL" && !family.planExpiresAt) ||
      (family.planExpiresAt && family.planExpiresAt <= now)) {
    throw new TenantAccessError("Plano da família inativo ou expirado");
  }
}

// Legacy financial filters used user ownership. Inside a private family schema,
// every member can operate on every record; userId remains creation attribution.
export function familyWhere(value: unknown): any {
  if (Array.isArray(value)) return value.map(familyWhere);
  if (!value || typeof value !== "object" || value instanceof Date) return value;
  return Object.fromEntries(Object.entries(value).filter(([key]) => key !== "userId")
    .map(([key, item]) => [key, familyWhere(item)]));
}

import { getServerSession } from "next-auth";
import { authOptions } from "../auth-unified";
import { centralPrisma } from "../prisma";
import { assertFamilyAccess, TenantAccessError } from "./policy";

export async function getFamilyContext() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new TenantAccessError("Não autenticado", 401);
  // Revalidate membership, revocation and billing; never trust request headers,
  // request bodies, session.update(), or an old JWT as authorization authority.
  const user = await centralPrisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, status: true, familyId: true, familyRole: true, family: true },
  });
  if (!user || user.status !== "active") throw new TenantAccessError("Usuário inativo");
  if (!user.familyId) return null; // Explicit legacy mode, only for existing accounts.
  if (!user.family || !user.familyRole) throw new TenantAccessError("Vínculo familiar inválido");
  assertFamilyAccess(user.family);
  if (user.family.schemaVersion !== 1) throw new TenantAccessError('Versão do schema familiar incompatível');
  return { userId: user.id, familyId: user.familyId, role: user.familyRole,
    schemaName: user.family.schemaName!, family: user.family };
}

export async function requireFamilyAdmin() {
  const context = await getFamilyContext();
  if (!context || context.role !== "ADMIN") throw new TenantAccessError("Somente o administrador da família pode gerenciar membros");
  return context;
}

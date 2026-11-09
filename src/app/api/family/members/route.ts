import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { centralPrisma } from "@/lib/prisma";
import { requireFamilyAdmin } from "@/lib/tenancy/context";
import { assertFamilyAccess, TenantAccessError } from "@/lib/tenancy/policy";

export const runtime = "nodejs";
const memberSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().transform(value => value.toLowerCase()),
  password: z.string().min(8).refine(value => Buffer.byteLength(value, "utf8") <= 72, "Senha excede 72 bytes"),
}).strict();

function failure(error: unknown) {
  if (error instanceof TenantAccessError) return NextResponse.json({ error: error.message }, { status: error.status });
  if (error instanceof z.ZodError || error instanceof SyntaxError) return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return NextResponse.json({ error: "Email já cadastrado" }, { status: 409 });
  }
  console.error("Falha na gestão de membros", error);
  return NextResponse.json({ error: "Não foi possível gerenciar membros" }, { status: 500 });
}
export async function GET() {
  try {
    const context = await requireFamilyAdmin();
    return NextResponse.json(await centralPrisma.user.findMany({
      where: { familyId: context.familyId },
      select: { id: true, name: true, email: true, familyRole: true, status: true },
      orderBy: { createdAt: "asc" },
    }));
  } catch (error) { return failure(error); }
}
export async function POST(request: NextRequest) {
  try {
    const context = await requireFamilyAdmin();
    const input = memberSchema.parse(await request.json());
    const password = await bcrypt.hash(input.password, 12);
    const member = await centralPrisma.$transaction(async tx => {
      // Recheck authorization within the write transaction.
      const admin = await tx.user.findUnique({ where: { id: context.userId }, include: { family: true } });
      if (!admin || admin.status !== "active" || admin.familyId !== context.familyId || admin.familyRole !== "ADMIN" || !admin.family) {
        throw new TenantAccessError("Permissão revogada");
      }
      assertFamilyAccess(admin.family);
      const user = await tx.user.create({ data: { name: input.name, email: input.email,
        password, role: "user", familyRole: "MEMBER", familyId: context.familyId,
        status: "active", licenseStatus: "active" },
        select: { id: true, name: true, email: true, familyId: true, familyRole: true } });
      await tx.family_members.create({ data: { id: randomUUID(), familyId: context.familyId,
        userId: user.id, role: "member", updatedAt: new Date() } });
      return user;
    });
    return NextResponse.json(member, { status: 201 });
  } catch (error) { return failure(error); }
}

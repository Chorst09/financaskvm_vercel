import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { centralPrisma } from '@/lib/prisma';
import { managementError, newMemberSchema, requireMaster } from '@/lib/tenancy/management';
import { provisionFamily } from '@/lib/tenancy/provision';

export const runtime = 'nodejs';
export async function GET(request: NextRequest) {
  try {
    await requireMaster();
    const query = request.nextUrl.searchParams;
    const page = z.coerce.number().int().min(1).max(100000).parse(query.get('page') || 1);
    const search = (query.get('search') || '').trim().slice(0, 100);
    const where = search ? { OR: [
      { name: { contains: search, mode: 'insensitive' as const } },
      { tenantUsers: { some: { email: { contains: search, mode: 'insensitive' as const } } } },
    ] } : {};
    const [families, total] = await Promise.all([
      centralPrisma.families.findMany({ where, select: {
        id: true, name: true, planStatus: true, planExpiresAt: true, provisioningStatus: true,
        _count: { select: { tenantUsers: true } },
        tenantUsers: { where: { familyRole: 'ADMIN' }, select: { name: true, email: true } },
      }, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], skip: (page - 1) * 20, take: 20 }),
      centralPrisma.families.count({ where }),
    ]);
    return NextResponse.json({ families, total, page, pages: Math.ceil(total / 20) });
  } catch (error) { return managementError(error); }
}

export async function POST(request: NextRequest) {
  try {
    await requireMaster();
    const input = newMemberSchema.extend({ familyName: z.string().trim().min(2).max(100) }).parse(await request.json());
    const result = await provisionFamily({ familyName: input.familyName,
      name: input.name, email: input.email, password: input.password });
    return NextResponse.json({ family: result.family, user: result.user }, { status: 201 });
  } catch (error) { return managementError(error); }
}

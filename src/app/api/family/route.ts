import { NextResponse } from 'next/server';
import { centralPrisma } from '@/lib/prisma';
import { getFamilyContext } from '@/lib/tenancy/context';
import { familySelect, managementError } from '@/lib/tenancy/management';

export async function GET() {
  try {
    const context = await getFamilyContext();
    if (!context) return NextResponse.json({ family: null });
    const family = await centralPrisma.families.findUniqueOrThrow({ where: { id: context.familyId }, select: familySelect });
    return NextResponse.json({ family, role: context.role });
  } catch (error) { return managementError(error); }
}

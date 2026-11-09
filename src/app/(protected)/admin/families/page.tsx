import { redirect } from 'next/navigation';
import { requireMaster } from '@/lib/tenancy/management';
import { FamilyManager } from '@/components/family/family-manager';

export default async function AdminFamiliesPage({ searchParams }: { searchParams: Promise<{ family?: string }> }) {
  try { await requireMaster(); } catch { redirect('/dashboard'); }
  const { family } = await searchParams;
  return <FamilyManager master initialFamilyId={typeof family === 'string' ? family : undefined} />;
}

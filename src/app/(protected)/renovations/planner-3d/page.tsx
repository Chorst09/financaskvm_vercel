"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function StandalonePlanner3DHubPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/projetos-3d');
  }, [router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-slate-400 gap-3">
      <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
      <p className="text-sm">Redirecionando para a Central de Projetos 3D...</p>
    </div>
  );
}

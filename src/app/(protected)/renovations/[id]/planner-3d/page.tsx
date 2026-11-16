"use client";

import React, { useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useRenovations } from '@/hooks/useRenovations';
import { useRenovation3DProjects } from '@/hooks/useRenovation3DProjects';
import { PlannerStudio } from '@/components/renovations/planner3d/planner-studio';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function RenovationPlanner3DPage() {
  const params = useParams();
  const router = useRouter();
  const renovationId = params.id as string;

  const { getRenovationById } = useRenovations();
  const { 
    isReady, 
    projects, 
    createProjectFromTemplate, 
    createEmptyProject 
  } = useRenovation3DProjects(renovationId);

  const renovation = getRenovationById(renovationId);
  const [isInitializing, setIsInitializing] = React.useState(false);

  // Auto-create from Studio Template if none exists yet, safely inside useEffect
  React.useEffect(() => {
    if (!isReady || !renovation || isInitializing) return;
    if (projects.length === 0) {
      setIsInitializing(true);
      createProjectFromTemplate(
        renovationId, 
        'template_studio_modern', 
        `Projeto 3D - ${renovation.name || 'Reforma'}`
      );
    }
  }, [isReady, renovation, projects.length, isInitializing, createProjectFromTemplate, renovationId]);

  const activeProject = projects.length > 0 ? projects[0] : null;

  if (!renovation) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <h2 className="text-2xl font-bold mb-4">Reforma não encontrada</h2>
        <Button onClick={() => router.push('/renovations')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para Reformas
        </Button>
      </div>
    );
  }

  if (!isReady || !activeProject) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-slate-400 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
        <p className="text-sm">Carregando Estúdio 3D / 360°...</p>
      </div>
    );
  }

  return (
    <PlannerStudio
      initialProject={activeProject}
      renovationId={renovationId}
      renovationName={renovation.name}
    />
  );
}

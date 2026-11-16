"use client";

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useRenovations } from '@/hooks/useRenovations';
import { useRenovation3DProjects } from '@/hooks/useRenovation3DProjects';
import { PlannerStudio } from '@/components/renovations/planner3d/planner-studio';
import { Loader2 } from 'lucide-react';

function Planner3DContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const renovationId = (params?.id as string) || 'standalone';
  const queryProjectId = searchParams?.get('projectId');

  const { getRenovationById } = useRenovations();
  const { 
    isReady, 
    projects, 
    allProjects,
    createProjectFromTemplate, 
    createEmptyProject 
  } = useRenovation3DProjects(renovationId);

  const renovation = getRenovationById(renovationId);
  const renovationName = renovation?.name || (renovationId === 'standalone' ? 'Projeto 3D Independente' : 'Reforma');

  const [isInitializing, setIsInitializing] = useState(false);

  // Se a rota for acessada como 'standalone', redirecionar para a central de Projetos 3D
  useEffect(() => {
    if (renovationId === 'standalone') {
      router.replace('/projetos-3d');
    }
  }, [renovationId, router]);

  // Find targeted project from query param or fallback to first available
  const activeProject = useMemo(() => {
    if (!isReady) return null;
    if (queryProjectId) {
      const match = allProjects.find(p => p.id === queryProjectId);
      if (match) return match;
    }
    if (projects.length > 0) return projects[0];
    if (allProjects.length > 0) return allProjects[0];
    return null;
  }, [isReady, queryProjectId, projects, allProjects]);

  // If no projects exist anywhere, auto-create initial Studio template safely
  useEffect(() => {
    if (!isReady || isInitializing) return;
    if (projects.length === 0 && allProjects.length === 0) {
      setIsInitializing(true);
      createProjectFromTemplate(
        renovationId,
        'template_studio_modern',
        `Projeto 3D - ${renovationName}`
      );
    }
  }, [isReady, isInitializing, projects.length, allProjects.length, createProjectFromTemplate, renovationId, renovationName]);

  if (!isReady || (!activeProject && !isInitializing)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-slate-400 gap-3 bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
        <p className="text-sm">Carregando Estúdio 3D / 360°...</p>
      </div>
    );
  }

  if (!activeProject) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-slate-400 gap-3 bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
        <p className="text-sm">Criando seu primeiro ambiente 3D...</p>
      </div>
    );
  }

  return (
    <PlannerStudio
      initialProject={activeProject}
      renovationId={renovationId}
      renovationName={renovationName}
    />
  );
}

export default function RenovationPlanner3DPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-[500px] text-slate-400 gap-3 bg-slate-950">
          <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
          <p className="text-sm">Carregando Estúdio 3D...</p>
        </div>
      }
    >
      <Planner3DContent />
    </Suspense>
  );
}

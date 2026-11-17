"use client";

import React, { useState, useEffect, useMemo, Suspense } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useRenovation3DProjects } from '@/hooks/useRenovation3DProjects';
import { useRenovations } from '@/hooks/useRenovations';
import { PlannerStudio } from '@/components/renovations/planner3d/planner-studio';
import { Loader2 } from 'lucide-react';

function Project3DContent() {
  const params = useParams();
  const router = useRouter();
  const projectId = params?.id as string;

  const { isReady, allProjects, getProjectById, createProjectFromTemplate } = useRenovation3DProjects();
  const { getRenovationById } = useRenovations();
  const [isInitializing, setIsInitializing] = useState(false);

  const project = useMemo(() => {
    if (!isReady) return null;
    return getProjectById(projectId) || allProjects.find(p => p.id === projectId) || null;
  }, [isReady, projectId, getProjectById, allProjects]);

  // Se nenhum projeto existir ou for id 'new', inicializar projeto
  useEffect(() => {
    if (!isReady || isInitializing) return;
    if (!project && (projectId === 'new' || allProjects.length === 0)) {
      setIsInitializing(true);
      const created = createProjectFromTemplate(
        undefined,
        'template_sobrado_triplex',
        'Sobrado Triplex dos Fundos (Terreno 15x40m - Planta em L)'
      );
      router.replace(`/projetos-3d/${created.id}`);
    }
  }, [isReady, project, projectId, allProjects.length, isInitializing, createProjectFromTemplate, router]);

  if (!isReady || (!project && isInitializing)) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-screen text-slate-400 gap-3 bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
        <p className="text-sm">Carregando Estúdio 3D...</p>
      </div>
    );
  }

  if (!project) {
    // Se o ID não foi encontrado e temos outros projetos, pegar o primeiro ou criar
    if (allProjects.length > 0) {
      return (
        <PlannerStudio
          initialProject={allProjects[0]}
          renovationId={allProjects[0].renovationId}
          renovationName={allProjects[0].renovationId ? getRenovationById(allProjects[0].renovationId)?.name : undefined}
          backHref="/projetos-3d"
        />
      );
    }

    return (
      <div className="flex flex-col items-center justify-center h-screen w-screen text-slate-400 gap-3 bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
        <p className="text-sm">Criando seu primeiro ambiente 3D...</p>
      </div>
    );
  }

  const renovation = project.renovationId ? getRenovationById(project.renovationId) : undefined;

  return (
    <PlannerStudio
      initialProject={project}
      renovationId={project.renovationId}
      renovationName={renovation?.name}
      backHref="/projetos-3d"
    />
  );
}

export default function Project3DStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center h-screen w-screen text-slate-400 gap-3 bg-slate-950">
          <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
          <p className="text-sm">Carregando Estúdio 3D...</p>
        </div>
      }
    >
      <Project3DContent />
    </Suspense>
  );
}

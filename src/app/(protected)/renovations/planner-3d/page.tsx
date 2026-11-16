"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRenovations } from '@/hooks/useRenovations';
import { useRenovation3DProjects, calculateProjectMetrics } from '@/hooks/useRenovation3DProjects';
import { ROOM_TEMPLATES, RoomTemplate } from '@/lib/room-templates';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Box, 
  Compass, 
  Layers, 
  Plus, 
  Sparkles, 
  Trash2, 
  ExternalLink, 
  Hammer,
  DollarSign
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

export default function StandalonePlanner3DHubPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { renovations } = useRenovations();
  const { 
    isReady, 
    allProjects, 
    createProjectFromTemplate, 
    deleteProject 
  } = useRenovation3DProjects();

  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [selectedRenovationId, setSelectedRenovationId] = useState<string>(
    renovations[0]?.id || ''
  );

  const handleCreateFromTemplate = (template: RoomTemplate) => {
    const targetRenovationId = selectedRenovationId || (renovations[0]?.id || 'standalone');
    const created = createProjectFromTemplate(
      targetRenovationId,
      template.id,
      `${template.name} - ${new Date().toLocaleDateString('pt-BR')}`
    );
    setNewProjectOpen(false);
    toast({
      title: 'Projeto 3D Criado',
      description: 'Redirecionando para o estúdio de modelagem 3D...',
    });
    router.push(`/renovations/${targetRenovationId}/planner-3d`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/renovations')}
              className="h-8 px-2"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Reformas
            </Button>
            <Badge className="bg-sky-500/20 text-sky-400 border-sky-500/30">
              Módulo 3D & 360°
            </Badge>
          </div>
          <h1 className="text-3xl font-bold font-headline">Projetos 3D / 360°</h1>
          <p className="text-muted-foreground text-sm">
            Planejamento de interiores com planta baixa 2D, visualização 3D em tempo real e tour 360°.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => setNewProjectOpen(true)}
            className="bg-sky-600 hover:bg-sky-500 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Novo Projeto 3D
          </Button>
        </div>
      </div>

      {/* Feature Showcase Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-sky-950/60 via-indigo-950/40 to-slate-900 border border-sky-500/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="h-4 w-4" />
            Recursos Inspirados nos Melhores Softwares de Arquitetura
          </div>
          <h3 className="text-xl font-bold text-white">Estúdio de Design de Interiores Completo</h3>
          <p className="text-sm text-slate-300 max-w-xl">
            Crie paredes com medidas milimétricas, insira portas e janelas com vãos automáticos, personalize pisos (porcelanato, vinílico, madeira) e cores de tintas, decore com mais de 30 móveis e exporte o quantitativo direto para o orçamento da sua reforma!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="border-sky-500/40 text-sky-300 py-1.5 px-3 text-xs flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" /> Planta 2D com Cotas
          </Badge>
          <Badge variant="outline" className="border-indigo-500/40 text-indigo-300 py-1.5 px-3 text-xs flex items-center gap-1.5">
            <Box className="h-3.5 w-3.5" /> Render 3D WebGL
          </Badge>
          <Badge variant="outline" className="border-emerald-500/40 text-emerald-300 py-1.5 px-3 text-xs flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5" /> Tour Virtual 360°
          </Badge>
        </div>
      </div>

      {/* Project Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold">Seus Projetos 3D</h2>

        {allProjects.length === 0 ? (
          <Card className="border-dashed border-2 p-12 text-center">
            <div className="mx-auto w-12 h-12 rounded-full bg-sky-500/10 text-sky-400 flex items-center justify-center mb-4">
              <Box className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold mb-1">Nenhum projeto 3D criado ainda</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
              Crie seu primeiro projeto de ambientes 3D a partir de um modelo pronto ou acesse uma reforma existente.
            </p>
            <Button onClick={() => setNewProjectOpen(true)}>
              <Sparkles className="h-4 w-4 mr-2" />
              Explorar Modelos Prontos
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {allProjects.map(proj => {
              const metrics = calculateProjectMetrics(proj);
              const linkedRenovation = renovations.find(r => r.id === proj.renovationId);

              return (
                <Card 
                  key={proj.id} 
                  className="hover:border-sky-500/60 transition group flex flex-col justify-between"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base group-hover:text-sky-400 transition truncate">
                        {proj.name}
                      </CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-slate-400 hover:text-destructive"
                        onClick={() => deleteProject(proj.id)}
                        title="Excluir Projeto"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    {linkedRenovation && (
                      <CardDescription className="flex items-center gap-1 text-xs">
                        <Hammer className="h-3 w-3 text-muted-foreground" />
                        {linkedRenovation.name}
                      </CardDescription>
                    )}
                  </CardHeader>

                  <CardContent className="space-y-4 pt-0">
                    <div className="grid grid-cols-3 gap-2 p-2.5 bg-muted/50 rounded-xl text-center text-xs">
                      <div>
                        <span className="text-[10px] text-muted-foreground block">Paredes</span>
                        <span className="font-bold font-mono">{proj.walls.length}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block">Móveis</span>
                        <span className="font-bold font-mono">{proj.items.length}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block">Área Útil</span>
                        <span className="font-bold font-mono text-sky-400">
                          {metrics.totalFloorAreaM2.toFixed(1)} m²
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1 border-t">
                      <span className="text-muted-foreground">Orçamento Estimado:</span>
                      <span className="font-mono font-bold text-green-500">
                        R$ {metrics.totalEstimatedBudget.toLocaleString('pt-BR')}
                      </span>
                    </div>

                    <Button
                      className="w-full h-9 bg-sky-600 hover:bg-sky-500 text-white text-xs"
                      onClick={() => router.push(`/renovations/${proj.renovationId || renovations[0]?.id || 'standalone'}/planner-3d`)}
                    >
                      <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                      Abrir no Estúdio 3D
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Dialog New Project */}
      <Dialog open={newProjectOpen} onOpenChange={setNewProjectOpen}>
        <DialogContent className="max-w-2xl bg-slate-900 border-slate-800 text-slate-100">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Criar Novo Projeto 3D</DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Vincule a uma reforma e escolha um modelo arquitetônico para iniciar.
            </DialogDescription>
          </DialogHeader>

          {/* Select renovation if multiple exist */}
          {renovations.length > 0 && (
            <div className="space-y-1.5 pt-2">
              <label className="text-xs font-semibold text-slate-300">Vincular à Reforma:</label>
              <select
                value={selectedRenovationId}
                onChange={e => setSelectedRenovationId(e.target.value)}
                className="w-full h-9 bg-slate-800 border border-slate-700 rounded-lg px-3 text-xs text-slate-200"
              >
                {renovations.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Template choices */}
          <div className="space-y-3 pt-3">
            <span className="text-xs font-semibold text-slate-300">Escolha o Ponto de Partida:</span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ROOM_TEMPLATES.map(tpl => (
                <div
                  key={tpl.id}
                  onClick={() => handleCreateFromTemplate(tpl)}
                  className="p-3 bg-slate-800/60 hover:bg-slate-800 border border-slate-700 hover:border-sky-500/70 rounded-xl cursor-pointer transition flex flex-col justify-between gap-2 group"
                >
                  <div>
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-xs group-hover:text-sky-400 transition">
                        {tpl.name}
                      </h4>
                      <span className="text-[10px] text-sky-400 font-mono font-bold">
                        {tpl.totalAreaM2} m²
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">
                      {tpl.description}
                    </p>
                  </div>
                  <Button size="sm" className="h-7 text-xs bg-sky-600 hover:bg-sky-500 text-white w-full">
                    Iniciar com este modelo
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

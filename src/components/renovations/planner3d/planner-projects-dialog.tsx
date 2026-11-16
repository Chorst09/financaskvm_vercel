"use client";

import React, { useState } from 'react';
import type { Renovation3DProject } from '@/lib/types-renovation-3d';
import { calculateProjectMetrics } from '@/hooks/useRenovation3DProjects';
import { ROOM_TEMPLATES } from '@/lib/room-templates';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  FolderOpen,
  Plus,
  Copy,
  Trash2,
  Edit2,
  Check,
  Sparkles,
  Layers,
  Box,
  Compass,
  Square,
  Clock,
  ArrowRight
} from 'lucide-react';

interface PlannerProjectsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: Renovation3DProject[];
  activeProjectId: string;
  onSelectProject: (projectId: string) => void;
  onCreateNewProject: (type: 'blank' | 'template', templateId?: string, name?: string) => void;
  onDuplicateProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onRenameProject: (projectId: string, newName: string) => void;
}

export function PlannerProjectsDialog({
  open,
  onOpenChange,
  projects,
  activeProjectId,
  onSelectProject,
  onCreateNewProject,
  onDuplicateProject,
  onDeleteProject,
  onRenameProject,
}: PlannerProjectsDialogProps) {
  const [tab, setTab] = useState<'list' | 'new'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [newProjectName, setNewProjectName] = useState('');

  const handleStartRename = (proj: Renovation3DProject) => {
    setEditingId(proj.id);
    setEditingName(proj.name);
  };

  const handleSaveRename = (projectId: string) => {
    if (editingName.trim()) {
      onRenameProject(projectId, editingName.trim());
    }
    setEditingId(null);
  };

  const handleCreateBlank = () => {
    const name = newProjectName.trim() || `Novo Projeto ${projects.length + 1}`;
    onCreateNewProject('blank', undefined, name);
    setNewProjectName('');
    setTab('list');
    onOpenChange(false);
  };

  const handleCreateTemplate = (templateId: string, templateName: string) => {
    const name = newProjectName.trim() || `${templateName} - ${new Date().toLocaleDateString('pt-BR')}`;
    onCreateNewProject('template', templateId, name);
    setNewProjectName('');
    setTab('list');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl bg-slate-900 border-slate-800 text-slate-100 max-h-[85vh] flex flex-col p-6">
        <DialogHeader className="pb-3 border-b border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-bold flex items-center gap-2">
                <FolderOpen className="h-5 w-5 text-sky-400" />
                Gerenciar Projetos 3D
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-400 mt-1">
                Crie novos projetos, alterne entre projetos salvos, renomeie ou duplique plantas.
              </DialogDescription>
            </div>

            {/* Sub-nav tabs */}
            <div className="flex items-center bg-slate-800/80 p-1 rounded-lg border border-slate-700">
              <button
                onClick={() => setTab('list')}
                className={`px-3 py-1 rounded text-xs font-semibold transition ${
                  tab === 'list'
                    ? 'bg-sky-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Projetos Salvos ({projects.length})
              </button>
              <button
                onClick={() => setTab('new')}
                className={`flex items-center gap-1 px-3 py-1 rounded text-xs font-semibold transition ${
                  tab === 'new'
                    ? 'bg-sky-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Plus className="h-3 w-3" />
                Novo Projeto
              </button>
            </div>
          </div>
        </DialogHeader>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto py-4 pr-1">
          {tab === 'list' ? (
            <div className="space-y-3">
              {projects.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-slate-800 rounded-xl bg-slate-950/40">
                  <Box className="h-10 w-10 text-slate-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-300">Nenhum projeto salvo encontrado</p>
                  <p className="text-xs text-slate-500 mt-1 mb-4">Crie um projeto do zero ou use um modelo pronto.</p>
                  <Button
                    onClick={() => setTab('new')}
                    className="h-8 bg-sky-600 hover:bg-sky-500 text-xs"
                  >
                    <Plus className="h-3.5 w-3.5 mr-1" />
                    Criar Meu Primeiro Projeto
                  </Button>
                </div>
              ) : (
                projects.map((proj) => {
                  const metrics = calculateProjectMetrics(proj);
                  const isActive = proj.id === activeProjectId;
                  const isEditing = editingId === proj.id;

                  return (
                    <div
                      key={proj.id}
                      className={`p-4 rounded-xl border transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                        isActive
                          ? 'bg-sky-950/30 border-sky-500/80 shadow-md ring-1 ring-sky-500/50'
                          : 'bg-slate-800/40 hover:bg-slate-800/80 border-slate-750'
                      }`}
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          {isEditing ? (
                            <div className="flex items-center gap-2 w-full max-w-sm">
                              <Input
                                value={editingName}
                                onChange={(e) => setEditingName(e.target.value)}
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveRename(proj.id);
                                  if (e.key === 'Escape') setEditingId(null);
                                }}
                                className="h-7 text-xs bg-slate-900 border-slate-700"
                              />
                              <Button
                                size="sm"
                                onClick={() => handleSaveRename(proj.id)}
                                className="h-7 w-7 p-0 bg-green-600 hover:bg-green-500 text-white"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          ) : (
                            <>
                              <h4 className="font-bold text-sm text-slate-100 truncate">
                                {proj.name}
                              </h4>
                              {isActive && (
                                <Badge className="bg-sky-500/20 text-sky-300 border-sky-500/40 text-[10px] py-0 px-1.5">
                                  Ativo
                                </Badge>
                              )}
                              <button
                                onClick={() => handleStartRename(proj)}
                                className="text-slate-400 hover:text-slate-200 transition p-0.5"
                                title="Renomear Projeto"
                              >
                                <Edit2 className="h-3 w-3" />
                              </button>
                            </>
                          )}
                        </div>

                        {/* Metrics Bar */}
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                          <span className="flex items-center gap-1 font-mono">
                            <Layers className="h-3 w-3 text-slate-500" />
                            {proj.walls.length} paredes
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1 font-mono">
                            <Box className="h-3 w-3 text-slate-500" />
                            {proj.items.length} móveis
                          </span>
                          <span>•</span>
                          <span className="text-sky-400 font-mono font-semibold">
                            {metrics.totalFloorAreaM2.toFixed(1)} m² área
                          </span>
                          <span>•</span>
                          <span className="text-green-400 font-mono font-semibold">
                            R$ {metrics.totalEstimatedBudget.toLocaleString('pt-BR')}
                          </span>
                          {proj.updatedAt && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1 text-[10px] text-slate-500">
                                <Clock className="h-2.5 w-2.5" />
                                {new Date(proj.updatedAt).toLocaleDateString('pt-BR')}
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onDuplicateProject(proj.id)}
                          className="h-8 px-2 text-slate-400 hover:text-white hover:bg-slate-700"
                          title="Duplicar Projeto"
                        >
                          <Copy className="h-3.5 w-3.5 mr-1" />
                          <span className="text-xs hidden md:inline">Duplicar</span>
                        </Button>

                        {projects.length > 1 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDeleteProject(proj.id)}
                            className="h-8 px-2 text-slate-400 hover:text-red-400 hover:bg-red-950/20"
                            title="Excluir Projeto"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}

                        {!isActive ? (
                          <Button
                            size="sm"
                            onClick={() => {
                              onSelectProject(proj.id);
                              onOpenChange(false);
                            }}
                            className="h-8 bg-sky-600 hover:bg-sky-500 text-white text-xs px-3 font-semibold"
                          >
                            Abrir Projeto
                            <ArrowRight className="h-3.5 w-3.5 ml-1" />
                          </Button>
                        ) : (
                          <Badge variant="outline" className="border-sky-500/50 text-sky-400 text-xs px-3 py-1">
                            Aberto no Estúdio
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            /* New Project Tab */
            <div className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Nome do Novo Projeto:
                </label>
                <Input
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Ex: Reforma do Apartamento 102, Cozinha Gourmet..."
                  className="bg-slate-800 border-slate-700 text-sm h-9 text-slate-100"
                />
              </div>

              {/* Option 1: Blank Project */}
              <div className="p-4 rounded-xl border border-sky-500/40 bg-gradient-to-r from-sky-950/30 to-slate-900 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Square className="h-4 w-4 text-sky-400" />
                    <h4 className="font-bold text-sm text-white">Começar Projeto em Branco</h4>
                  </div>
                  <p className="text-xs text-slate-300">
                    Comece com uma planta limpa e use as ferramentas para desenhar paredes, cômodos, portas e janelas com medidas personalizadas.
                  </p>
                </div>
                <Button
                  onClick={handleCreateBlank}
                  className="bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs h-9 shrink-0"
                >
                  Criar em Branco
                </Button>
              </div>

              {/* Option 2: Architectural Templates */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  Ou Comece a partir de um Modelo Pronto:
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {ROOM_TEMPLATES.map((tpl) => (
                    <div
                      key={tpl.id}
                      onClick={() => handleCreateTemplate(tpl.id, tpl.name)}
                      className="p-3.5 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/80 hover:border-sky-500 rounded-xl cursor-pointer transition flex flex-col justify-between gap-2 group"
                    >
                      <div>
                        <div className="flex justify-between items-center">
                          <h5 className="font-bold text-xs text-slate-200 group-hover:text-sky-400 transition">
                            {tpl.name}
                          </h5>
                          <Badge variant="outline" className="border-sky-500/40 text-sky-400 text-[10px] py-0">
                            {tpl.totalAreaM2} m²
                          </Badge>
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">
                          {tpl.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-2 border-t border-slate-700/50">
                        <span>{tpl.projectData.walls.length} paredes • {tpl.projectData.items.length} móveis</span>
                        <span className="text-sky-400 font-semibold group-hover:underline flex items-center gap-0.5">
                          Usar Modelo <ArrowRight className="h-2.5 w-2.5" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

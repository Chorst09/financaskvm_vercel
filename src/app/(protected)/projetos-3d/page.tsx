"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useRenovations } from '@/hooks/useRenovations';
import { useRenovation3DProjects, calculateProjectMetrics } from '@/hooks/useRenovation3DProjects';
import { ROOM_TEMPLATES, RoomTemplate } from '@/lib/room-templates';
import type { Renovation3DProject, Project3DType } from '@/lib/types-renovation-3d';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Box, 
  Compass, 
  Layers, 
  Plus, 
  Sparkles, 
  Trash2, 
  Copy,
  Edit2,
  ExternalLink, 
  Hammer,
  Search,
  Check,
  Square,
  Clock,
  Home,
  Building,
  Paintbrush,
  ArrowLeft,
  Maximize2,
  Minimize2,
  LayoutDashboard,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { ZenV2ModuleHeader } from '@/components/v2/zen-v2-module-header';
import { ZenV2KpiCards } from '@/components/v2/zen-v2-kpi-cards';

const PROJECT_TYPE_LABELS: Record<string, { label: string; icon: any; color: string }> = {
  interior_design: { label: 'Design de Interiores', icon: Paintbrush, color: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
  architecture: { label: 'Arquitetura', icon: Layers, color: 'bg-sky-500/20 text-sky-300 border-sky-500/30' },
  construction: { label: 'Construção Nova', icon: Home, color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  commercial: { label: 'Comercial / Escritório', icon: Building, color: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  renovation: { label: 'Reforma', icon: Hammer, color: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
  standalone: { label: 'Projeto Avulso', icon: Box, color: 'bg-slate-500/20 text-slate-300 border-slate-500/30' },
};

export default function Projetos3DHubPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { renovations } = useRenovations();
  const { 
    isReady, 
    allProjects, 
    createProjectFromTemplate, 
    createEmptyProject,
    deleteProject,
    duplicateProject,
    saveProject
  } = useRenovation3DProjects();

  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [projectType, setProjectType] = useState<Project3DType>('interior_design');
  const [selectedRenovationId, setSelectedRenovationId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');

  // Fullscreen Mode State
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  const filteredProjects = allProjects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || (p.projectType || 'standalone') === filterType;
    return matchesSearch && matchesType;
  });

  const handleCreateEmpty = () => {
    const name = newProjectName.trim() || `Novo Projeto 3D ${allProjects.length + 1}`;
    const created = createEmptyProject(
      selectedRenovationId ? selectedRenovationId : undefined,
      name,
      projectType
    );
    setNewProjectOpen(false);
    setNewProjectName('');
    toast({
      title: 'Projeto em Branco Criado',
      description: 'Abrindo o estúdio na Planta 2D para desenhar as paredes...',
    });
    router.push(`/projetos-3d/${created.id}`);
  };

  const handleCreateFromTemplate = (template: RoomTemplate) => {
    const name = newProjectName.trim() || `${template.name} - ${new Date().toLocaleDateString('pt-BR')}`;
    const created = createProjectFromTemplate(
      selectedRenovationId ? selectedRenovationId : undefined,
      template.id,
      name,
      projectType
    );
    setNewProjectOpen(false);
    setNewProjectName('');
    toast({
      title: 'Projeto 3D Criado',
      description: 'Redirecionando para o estúdio de modelagem 3D...',
    });
    router.push(`/projetos-3d/${created.id}`);
  };

  const handleDuplicate = (proj: Renovation3DProject) => {
    const cloned = duplicateProject(proj);
    toast({
      title: 'Projeto Duplicado',
      description: `Cópia "${cloned.name}" criada com sucesso.`,
    });
  };

  const handleSaveRename = (proj: Renovation3DProject) => {
    if (editingName.trim()) {
      saveProject({
        ...proj,
        name: editingName.trim(),
      });
      toast({
        title: 'Projeto Renomeado',
        description: `Novo nome: ${editingName.trim()}`,
      });
    }
    setEditingId(null);
  };

  return (
    <div className="w-full h-full min-h-screen overflow-y-auto bg-slate-950 text-slate-100 flex flex-col custom-scrollbar">
      {/* Top Header Bar */}
      <header className="h-14 border-b border-slate-800 bg-slate-900/90 backdrop-blur px-3 sm:px-6 flex items-center justify-between sticky top-0 z-30 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/dashboard')}
            className="text-slate-300 hover:text-white hover:bg-slate-800 flex items-center gap-1.5 h-8 px-2 text-xs"
            title="Voltar ao Painel Geral da Finanças Zen"
          >
            <LayoutDashboard className="h-4 w-4 text-sky-400" />
            <span className="font-semibold text-xs sm:text-sm">Painel</span>
          </Button>

          <div className="h-5 w-px bg-slate-800" />

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-500/30 flex items-center justify-center">
              <Box className="h-4 w-4 text-sky-400" />
            </div>
            <span className="font-bold text-xs sm:text-sm text-slate-200 hidden xs:inline sm:inline">
              Estúdio 3D & 360°
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleFullscreen}
            className="h-8 w-8 sm:w-auto p-0 sm:px-2.5 border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs flex items-center justify-center gap-1.5 shadow-sm"
            title={isFullscreen ? "Sair da Tela Cheia Total (Esc)" : "Expandir para Tela Cheia Total (F11)"}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline font-medium">Sair</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5 text-sky-400" />
                <span className="hidden sm:inline font-medium">Tela Cheia</span>
              </>
            )}
          </Button>

          <Button
            onClick={() => setNewProjectOpen(true)}
            className="bg-sky-600 hover:bg-sky-500 text-white h-8 text-xs font-semibold px-2.5 sm:px-3 shadow flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" />
            <span className="hidden xs:inline">Novo Projeto</span>
            <span className="xs:hidden">Novo</span>
          </Button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 sm:p-6 space-y-6">
        {/* Header */}
        <ZenV2ModuleHeader
          title="Projetos 3D / 360°"
          subtitle="Planejamento arquitetônico completo: desenhe paredes com medidas reais, portas, janelas, pisos, móveis e faça tour 360°."
          icon={Box}
          iconColor="cyan"
          badge="Arquitetura 3D"
        >
          <Button
            onClick={() => setNewProjectOpen(true)}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs rounded-xl shadow-md"
          >
            <Plus className="h-4 w-4 mr-1.5 stroke-[3]" />
            Novo Projeto 3D
          </Button>
        </ZenV2ModuleHeader>

        <ZenV2KpiCards
          cards={[
            {
              title: "Projetos 3D Criados",
              value: (allProjects || []).length.toString(),
              delta: "Plantas e ambientes",
              foot: "Projetos salvos no sistema",
              icon: Box,
              variant: "cyan",
            },
            {
              title: "Reformas Vinculadas",
              value: (allProjects || []).filter(p => !!p.renovationId).length.toString(),
              delta: "Obras em planejamento",
              foot: "Integrados a cronogramas",
              icon: Hammer,
              variant: "purple",
            },
            {
              title: "Tour 360° e Imersão",
              value: "Disponível",
              delta: "Visualizador virtual 1ª pessoa",
              foot: "Renderização Sweet Home 3D",
              icon: Sparkles,
              variant: "emerald",
            },
            {
              title: "Catálogo de Móveis",
              value: "Completo",
              delta: "Portas, janelas e mobília",
              foot: "Biblioteca de objetos arquitetônicos",
              icon: Layers,
              variant: "amber",
            },
          ]}
        />

      {/* Feature Showcase Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-sky-950/60 via-indigo-950/40 to-slate-900 border border-sky-500/30 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sky-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="h-4 w-4 text-amber-300" />
            Estúdio Arquitetônico & Realismo 3D
          </div>
          <h3 className="text-xl font-bold text-white">Projetos para Qualquer Finalidade</h3>
          <p className="text-sm text-slate-300 max-w-xl">
            Crie plantas para novas construções, design de interiores, escritórios comerciais, decorações ou reformas. Desenhe paredes com cotas em tempo real, insira portas e janelas com vãos automáticos e posicione móveis realistas.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="outline" className="border-sky-500/40 text-sky-300 py-1.5 px-3 text-xs flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5" /> Planta 2D com Medidas
          </Badge>
          <Badge variant="outline" className="border-indigo-500/40 text-indigo-300 py-1.5 px-3 text-xs flex items-center gap-1.5">
            <Box className="h-3.5 w-3.5" /> Render 3D WebGL
          </Badge>
          <Badge variant="outline" className="border-emerald-500/40 text-emerald-300 py-1.5 px-3 text-xs flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5" /> Tour Virtual 360°
          </Badge>
        </div>
      </div>

      {/* Search, Filter & Project Grid Header */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <span>Seus Projetos 3D Salvos</span>
            <Badge variant="secondary" className="text-xs">
              {allProjects.length}
            </Badge>
          </h2>

          <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
            {/* Filter by Category */}
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="h-8 bg-slate-900 border border-slate-800 rounded-lg px-2 text-xs text-slate-300 w-full sm:w-auto"
            >
              <option value="all">Todas as Categorias</option>
              <option value="interior_design">Design de Interiores</option>
              <option value="construction">Construção Nova</option>
              <option value="commercial">Comercial / Escritório</option>
              <option value="architecture">Arquitetura</option>
              <option value="renovation">Reforma</option>
              <option value="standalone">Avulso</option>
            </select>

            {allProjects.length > 0 && (
              <div className="relative w-full sm:w-56">
                <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Buscar projeto..."
                  className="pl-8 h-8 text-xs bg-slate-900 border-slate-800"
                />
              </div>
            )}
          </div>
        </div>

        {allProjects.length === 0 ? (
          <Card className="border-dashed border-2 p-12 text-center bg-slate-950/40">
            <div className="mx-auto w-12 h-12 rounded-full bg-sky-500/10 text-sky-400 flex items-center justify-center mb-4">
              <Box className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold mb-1">Nenhum projeto 3D criado ainda</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
              Crie seu primeiro projeto 3D em branco para desenhar paredes e cômodos, ou comece com um de nossos modelos arquitetônicos prontos.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Button onClick={() => setNewProjectOpen(true)} className="bg-sky-600 hover:bg-sky-500 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Criar Novo Projeto 3D
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredProjects.map(proj => {
              const metrics = calculateProjectMetrics(proj);
              const isEditing = editingId === proj.id;
              const typeConfig = PROJECT_TYPE_LABELS[proj.projectType || 'standalone'] || PROJECT_TYPE_LABELS.standalone;
              const TypeIcon = typeConfig.icon;
              const linkedRenovation = proj.renovationId ? renovations.find(r => r.id === proj.renovationId) : undefined;

              return (
                <Card 
                  key={proj.id} 
                  className="hover:border-sky-500/60 transition group flex flex-col justify-between bg-slate-900/80 border-slate-800"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      {isEditing ? (
                        <div className="flex items-center gap-1.5 flex-1">
                          <Input
                            value={editingName}
                            onChange={e => setEditingName(e.target.value)}
                            autoFocus
                            onKeyDown={e => {
                              if (e.key === 'Enter') handleSaveRename(proj);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            className="h-7 text-xs bg-slate-950 border-slate-700"
                          />
                          <Button
                            size="sm"
                            onClick={() => handleSaveRename(proj)}
                            className="h-7 w-7 p-0 bg-green-600 hover:bg-green-500 text-white"
                          >
                            <Check className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 flex-1 min-w-0">
                          <CardTitle className="text-base group-hover:text-sky-400 transition truncate">
                            {proj.name}
                          </CardTitle>
                          <button
                            onClick={() => {
                              setEditingId(proj.id);
                              setEditingName(proj.name);
                            }}
                            className="text-slate-400 hover:text-slate-200 transition p-0.5"
                            title="Renomear Projeto"
                          >
                            <Edit2 className="h-3 w-3" />
                          </button>
                        </div>
                      )}

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-slate-400 hover:text-white"
                          onClick={() => handleDuplicate(proj)}
                          title="Duplicar Projeto"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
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
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                      <Badge className={`text-[10px] py-0 px-1.5 flex items-center gap-1 ${typeConfig.color}`}>
                        <TypeIcon className="h-2.5 w-2.5" />
                        {typeConfig.label}
                      </Badge>

                      {linkedRenovation && (
                        <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                          • <Hammer className="h-2.5 w-2.5" /> {linkedRenovation.name}
                        </span>
                      )}

                      {proj.updatedAt && (
                        <span className="text-[10px] text-slate-500 flex items-center gap-1">
                          • <Clock className="h-2.5 w-2.5" />
                          {new Date(proj.updatedAt).toLocaleDateString('pt-BR')}
                        </span>
                      )}
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4 pt-0">
                    <div className="grid grid-cols-3 gap-2 p-2.5 bg-slate-950/60 rounded-xl text-center text-xs border border-slate-800/80">
                      <div>
                        <span className="text-[10px] text-muted-foreground block">Paredes</span>
                        <span className="font-bold font-mono text-slate-200">{proj.walls.length}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block">Móveis</span>
                        <span className="font-bold font-mono text-slate-200">{proj.items.length}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-muted-foreground block">Área Útil</span>
                        <span className="font-bold font-mono text-sky-400">
                          {metrics.totalFloorAreaM2.toFixed(1)} m²
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800">
                      <span className="text-muted-foreground">Orçamento Estimado:</span>
                      <span className="font-mono font-bold text-green-400">
                        R$ {metrics.totalEstimatedBudget.toLocaleString('pt-BR')}
                      </span>
                    </div>

                    <Button
                      className="w-full h-9 bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow"
                      onClick={() => router.push(`/projetos-3d/${proj.id}`)}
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
            <DialogTitle className="text-lg font-bold flex items-center gap-2">
              <Plus className="h-5 w-5 text-sky-400" />
              Criar Novo Projeto 3D
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              Escolha a categoria e comece com uma planta em branco para desenhar paredes ou use um modelo arquitetônico pronto.
            </DialogDescription>
          </DialogHeader>

          {/* Project Name */}
          <div className="space-y-1.5 pt-2">
            <label className="text-xs font-semibold text-slate-300">Nome do Projeto:</label>
            <Input
              value={newProjectName}
              onChange={e => setNewProjectName(e.target.value)}
              placeholder="Ex: Sala de Estar Contemporânea, Residência Alphaville, Novo Escritório..."
              className="bg-slate-800 border-slate-700 text-xs h-9 text-slate-100"
            />
          </div>

          {/* Project Category */}
          <div className="space-y-1.5 pt-1">
            <label className="text-xs font-semibold text-slate-300">Finalidade / Categoria:</label>
            <select
              value={projectType}
              onChange={e => setProjectType(e.target.value as Project3DType)}
              className="w-full h-9 bg-slate-800 border border-slate-700 rounded-lg px-3 text-xs text-slate-200"
            >
              <option value="interior_design">🛋️ Design de Interiores / Decoração</option>
              <option value="construction">🏗️ Construção Nova / Casa</option>
              <option value="commercial">🏢 Comercial / Escritório / Loja</option>
              <option value="architecture">📐 Projeto Arquitetônico</option>
              <option value="renovation">🔨 Reforma / Retrofit</option>
              <option value="standalone">✨ Projeto Avulso</option>
            </select>
          </div>

          {/* Select renovation if multiple exist (optional) */}
          {renovations.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <label className="text-xs font-semibold text-slate-300">Vincular a uma Reforma existente (Opcional):</label>
              <select
                value={selectedRenovationId}
                onChange={e => setSelectedRenovationId(e.target.value)}
                className="w-full h-9 bg-slate-800 border border-slate-700 rounded-lg px-3 text-xs text-slate-200"
              >
                <option value="">Nenhuma (Projeto Independente)</option>
                {renovations.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Option 1: Start Blank */}
          <div className="p-3.5 rounded-xl border border-sky-500/40 bg-gradient-to-r from-sky-950/40 to-slate-900 flex items-center justify-between gap-4 mt-2">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Square className="h-4 w-4 text-sky-400" />
                <h4 className="font-bold text-xs text-white">Começar em Branco (Desenhar Paredes)</h4>
              </div>
              <p className="text-[11px] text-slate-300">
                Abre a planta baixa com grid arquitetônico para você traçar paredes com medidas reais, portas e janelas.
              </p>
            </div>
            <Button
              onClick={handleCreateEmpty}
              className="bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs h-8 shrink-0"
            >
              Criar em Branco
            </Button>
          </div>

          {/* Option 2: Architectural Templates */}
          <div className="space-y-2.5 pt-2">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Ou Escolha um Ponto de Partida Pronto:
            </span>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[260px] overflow-y-auto pr-1">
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
      </main>
    </div>
  );
}

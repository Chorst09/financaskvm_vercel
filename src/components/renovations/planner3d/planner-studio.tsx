"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { 
  Renovation3DProject, 
  ViewMode, 
  ToolMode, 
  PlacedFurnitureItem,
  FurnitureCatalogItem,
  FloorLevel,
  Wall,
  RoomZone,
} from '@/lib/types-renovation-3d';
import { getProjectFloors, recalculateFloorElevations } from '@/lib/types-renovation-3d';
import { v4 as uuidv4 } from 'uuid';
import { useRenovation3DProjects } from '@/hooks/useRenovation3DProjects';
import { Planner2DCanvas } from './planner-2d-canvas';
import { Planner3DCanvas } from './planner-3d-canvas';
import { Planner360Viewer } from './planner-360-viewer';
import { PlannerPropertiesPanel } from './planner-properties-panel';
import { PlannerCatalogPanel } from './planner-catalog-panel';
import { PlannerFinishesPanel } from './planner-finishes-panel';
import { PlannerBudgetPanel } from './planner-budget-panel';
import { PlannerPlacedItemsPanel } from './planner-placed-items-panel';
import { PlannerTemplatesDialog } from './planner-templates-dialog';
import { PlannerImportDrawingDialog } from './planner-import-drawing-dialog';
import { PlannerProjectsDialog } from './planner-projects-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Layers, 
  Box, 
  Compass, 
  MousePointer, 
  Square, 
  DoorOpen, 
  AppWindow, 
  Sofa, 
  Paintbrush, 
  DollarSign, 
  Sparkles, 
  Save, 
  Undo2, 
  Redo2, 
  Check, 
  FolderOpen,
  Plus,
  Upload,
  X,
  Building,
  Building2,
  Copy,
  Eye,
  EyeOff,
  ArrowUpRight,
  Trash2,
  Hand,
  UtensilsCrossed,
  SeparatorHorizontal,
  Columns,
  Maximize2,
  Minimize2,
  LayoutDashboard,
  Package,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PlannerStudioProps {
  initialProject: Renovation3DProject;
  renovationId?: string;
  renovationName?: string;
  backHref?: string;
}

export function PlannerStudio({
  initialProject,
  renovationId,
  renovationName,
  backHref = '/projetos-3d',
}: PlannerStudioProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { 
    projects,
    allProjects,
    saveProject, 
    exportProjectToRenovationMaterials,
    createProjectFromTemplate,
    createEmptyProject,
    deleteProject,
    duplicateProject,
  } = useRenovation3DProjects(renovationId);

  // Studio State - Start in 2D so user immediately sees architectural tools, walls and measurements
  const [project, setProject] = useState<Renovation3DProject>(initialProject);
  const [viewMode, setViewMode] = useState<ViewMode>('2d');
  const [toolMode, setToolMode] = useState<ToolMode>('select');

  // Left Drawer (catalog, finishes, budget, placed_items)
  const [activeDrawer, setActiveDrawer] = useState<'catalog' | 'finishes' | 'budget' | 'placed_items' | null>(null);
  const [catalogCategory, setCatalogCategory] = useState<string>('all');

  // Selection
  const [selectedType, setSelectedType] = useState<'wall' | 'furniture' | 'room' | 'opening' | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Active item from catalog waiting to be placed
  const [activeItemToPlace, setActiveItemToPlace] = useState<PlacedFurnitureItem | null>(null);

  // Dialogs
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [importDrawingOpen, setImportDrawingOpen] = useState(false);
  const [projectsDialogOpen, setProjectsDialogOpen] = useState(false);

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

  // Undo / Redo history
  const [history, setHistory] = useState<Renovation3DProject[]>([initialProject]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(true);

  // If initialProject changes from outside, sync it
  useEffect(() => {
    if (initialProject && initialProject.id !== project.id) {
      setProject(initialProject);
      setHistory([initialProject]);
      setHistoryIndex(0);
      setIsSaved(true);
    }
  }, [initialProject?.id]);

  // Update project with undo history
  const handleUpdateProject = useCallback((updated: Renovation3DProject) => {
    setProject(updated);
    setIsSaved(false);

    setHistory(prev => {
      const next = prev.slice(0, historyIndex + 1);
      return [...next, updated];
    });
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  // ================= GESTÃO DE PAVIMENTOS DO SOBRADO (2 ANDARES, 3 ANDARES) =================
  const floors = recalculateFloorElevations(getProjectFloors(project));
  const activeFloor = project.activeFloorIndex || 0;

  const handleSelectFloor = (floorIdx: number) => {
    setSelectedType(null);
    setSelectedId(null);
    const updated = {
      ...project,
      activeFloorIndex: floorIdx,
    };
    handleUpdateProject(updated);
  };

  const handleAddFloor = () => {
    const currentFloors = getProjectFloors(project);
    const nextIndex = currentFloors.length;
    if (nextIndex >= 5) {
      toast({
        title: 'Limite de Pavimentos',
        description: 'O projeto suporta até 5 pavimentos simultâneos.',
        variant: 'destructive',
      });
      return;
    }
    const names = [
      'Térreo (Piso 1)',
      '1º Andar (Superior)',
      '2º Andar (Cobertura / Terraço)',
      '3º Andar (Ático / Mirante)',
      '4º Andar (Rooftop)',
    ];
    const newFloor: FloorLevel = {
      id: `floor-${nextIndex}`,
      index: nextIndex,
      name: names[nextIndex] || `${nextIndex}º Andar`,
      height: project.settings?.wallDefaultHeight || 2.80,
      slabThickness: 0.15,
    };
    const newFloors = recalculateFloorElevations([...currentFloors, newFloor]);
    const updated: Renovation3DProject = {
      ...project,
      floors: newFloors,
      activeFloorIndex: nextIndex,
    };
    handleUpdateProject(updated);
    toast({
      title: `Novo Pavimento: ${newFloor.name}`,
      description: `Pavimento adicionado ao sobrado com cota de ${(newFloors[nextIndex].elevation || 0).toFixed(2)}m. Você pode desenhar paredes ou copiar o perímetro inferior.`,
    });
  };

  const handleDeleteFloor = (floorIdx: number) => {
    if (floorIdx === 0) {
      toast({
        title: 'Ação não permitida',
        description: 'Não é possível remover o pavimento térreo.',
        variant: 'destructive',
      });
      return;
    }
    const currentFloors = getProjectFloors(project);
    const remainingFloors = currentFloors.filter(f => f.index !== floorIdx);
    const recalculated = recalculateFloorElevations(remainingFloors);
    const updatedWalls = project.walls.filter(w => (w.floorIndex ?? 0) !== floorIdx);
    const updatedRooms = project.rooms.filter(r => (r.floorIndex ?? 0) !== floorIdx);
    const updatedOpenings = project.openings.filter(op => (op.floorIndex ?? 0) !== floorIdx);
    const updatedItems = project.items.filter(it => (it.floorIndex ?? 0) !== floorIdx);

    const newActive = Math.max(0, floorIdx - 1);
    const updated: Renovation3DProject = {
      ...project,
      floors: recalculated,
      activeFloorIndex: newActive,
      walls: updatedWalls,
      rooms: updatedRooms,
      openings: updatedOpenings,
      items: updatedItems,
    };
    handleUpdateProject(updated);
    setSelectedType(null);
    setSelectedId(null);
    toast({
      title: 'Pavimento Removido',
      description: 'O pavimento superior e seus elementos foram excluídos.',
    });
  };

  const handleCopyLowerFloorWalls = () => {
    if (activeFloor <= 0) return;
    const lowerFloorIdx = activeFloor - 1;
    const lowerWalls = project.walls.filter(w => (w.floorIndex ?? 0) === lowerFloorIdx);

    if (lowerWalls.length === 0) {
      toast({
        title: 'Sem paredes no pavimento inferior',
        description: 'Não há paredes no pavimento inferior para copiar.',
        variant: 'destructive',
      });
      return;
    }

    const clonedWalls: Wall[] = lowerWalls.map(w => ({
      ...w,
      id: uuidv4(),
      floorIndex: activeFloor,
    }));

    const thisFloorRooms = project.rooms.filter(r => (r.floorIndex ?? 0) === activeFloor);
    let clonedRooms: RoomZone[] = [];
    if (thisFloorRooms.length === 0) {
      const lowerRooms = project.rooms.filter(r => (r.floorIndex ?? 0) === lowerFloorIdx);
      clonedRooms = lowerRooms.map(r => ({
        ...r,
        id: uuidv4(),
        name: `${r.name} (${activeFloor}º Pav)`,
        floorIndex: activeFloor,
      }));
    }

    const updated: Renovation3DProject = {
      ...project,
      walls: [...project.walls, ...clonedWalls],
      rooms: [...project.rooms, ...clonedRooms],
    };
    handleUpdateProject(updated);
    toast({
      title: 'Paredes Copiadas com Sucesso!',
      description: `${clonedWalls.length} paredes do pavimento inferior foram copiadas para o andar atual com perfeito alinhamento estrutural.`,
    });
  };

  const handleToggleViewFloorMode = () => {
    const currentMode = project.settings?.viewFloorMode || 'all';
    const nextMode = currentMode === 'all' ? 'active' : 'all';
    const updated: Renovation3DProject = {
      ...project,
      settings: {
        ...project.settings,
        viewFloorMode: nextMode,
      },
    };
    handleUpdateProject(updated);
    toast({
      title: nextMode === 'all' ? 'Modo Sobrado Completo' : 'Modo Andar Isolado',
      description: nextMode === 'all' 
        ? 'Todos os andares estão montados e empilhados em 3D com lajes intermediárias.' 
        : 'Visualizando exclusivamente o pavimento selecionado no nível 0.',
    });
  };

  const handleToggleGhostLowerFloor = () => {
    const currentGhost = project.settings?.ghostLowerFloor !== false;
    const updated: Renovation3DProject = {
      ...project,
      settings: {
        ...project.settings,
        ghostLowerFloor: !currentGhost,
      },
    };
    handleUpdateProject(updated);
  };

  // Undo
  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevProject = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      setProject(prevProject);
      setIsSaved(false);
    }
  };

  // Redo
  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextProject = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      setProject(nextProject);
      setIsSaved(false);
    }
  };

  // Save Project
  const handleSave = () => {
    saveProject(project);
    setIsSaved(true);
    toast({
      title: 'Projeto 3D Salvo',
      description: `Projeto "${project.name}" foi salvo com sucesso.`,
    });
  };

  // Switch to tool and ensure we are in 2D or Split for drawing
  const handleActivateTool = (tool: ToolMode) => {
    if (viewMode !== '2d' && viewMode !== 'split') {
      setViewMode('2d');
    }
    setToolMode(tool);
    setActiveDrawer(null);
  };

  // Switch active project from Projects Dialog
  const handleSelectProjectFromDialog = (projectId: string) => {
    const found = allProjects.find(p => p.id === projectId) || projects.find(p => p.id === projectId);
    if (found) {
      setProject(found);
      setHistory([found]);
      setHistoryIndex(0);
      setIsSaved(true);
      setSelectedType(null);
      setSelectedId(null);
      toast({
        title: `Projeto Carregado: ${found.name}`,
        description: 'Plantas, paredes e móveis foram carregados no estúdio.',
      });
    }
  };

  // Create new project
  const handleCreateNewProject = (type: 'blank' | 'template', templateId?: string, name?: string) => {
    let created: Renovation3DProject;
    if (type === 'blank') {
      created = createEmptyProject(renovationId, name || 'Novo Projeto 3D');
    } else {
      created = createProjectFromTemplate(renovationId, templateId || 'template_studio_modern', name);
    }
    setProject(created);
    setHistory([created]);
    setHistoryIndex(0);
    setIsSaved(true);
    setViewMode('2d');
    setToolMode('select');
    setSelectedType(null);
    setSelectedId(null);
    toast({
      title: `Novo Projeto Criado: ${created.name}`,
      description: 'Você pode começar a desenhar as paredes ou mobiliar.',
    });
  };

  // Duplicate project
  const handleDuplicateProject = (projectId: string) => {
    const target = allProjects.find(p => p.id === projectId) || (project.id === projectId ? project : undefined);
    if (target) {
      const cloned = duplicateProject(target);
      setProject(cloned);
      setHistory([cloned]);
      setHistoryIndex(0);
      setIsSaved(true);
      toast({
        title: 'Projeto Duplicado',
        description: `Cópia "${cloned.name}" aberta no estúdio.`,
      });
    }
  };

  // Delete project
  const handleDeleteProject = (projectId: string) => {
    deleteProject(projectId);
    toast({
      title: 'Projeto Removido',
      description: 'O projeto foi excluído com sucesso.',
    });
    const remaining = allProjects.filter(p => p.id !== projectId);
    if (remaining.length > 0) {
      setProject(remaining[0]);
      setHistory([remaining[0]]);
      setHistoryIndex(0);
    }
  };

  // Rename project
  const handleRenameProject = (projectId: string, newName: string) => {
    if (project.id === projectId) {
      const updated = { ...project, name: newName };
      handleUpdateProject(updated);
      saveProject(updated);
    } else {
      const target = allProjects.find(p => p.id === projectId);
      if (target) {
        saveProject({ ...target, name: newName });
      }
    }
    toast({
      title: 'Projeto Renomeado',
      description: `Nome alterado para "${newName}".`,
    });
  };

  // Selection callback
  const handleSelect = (type: 'wall' | 'furniture' | 'room' | 'opening' | null, id: string | null) => {
    setSelectedType(type);
    setSelectedId(id);
  };

  // Inserção direta no projeto (posiciona inteligentemente no centro do cômodo/projeto ativo)
  const handleInsertItemDirectly = (catItem: FurnitureCatalogItem) => {
    const activeFloor = project.activeFloorIndex || 0;
    const floorRooms = project.rooms.filter(r => (r.floorIndex ?? 0) === activeFloor);
    const floorWalls = project.walls.filter(w => (w.floorIndex ?? 0) === activeFloor);

    // Determina o centro de posicionamento inteligente
    let targetX = 3.5;
    let targetY = 2.5;

    // Se houver cômodo selecionado, usa o centro dele; senão usa o primeiro cômodo deste pavimento
    const selectedRoom = selectedType === 'room' && selectedId ? floorRooms.find(r => r.id === selectedId) : null;
    const targetRoom = selectedRoom || floorRooms[0];

    if (targetRoom && targetRoom.polygon && targetRoom.polygon.length > 0) {
      let sumX = 0;
      let sumY = 0;
      targetRoom.polygon.forEach(p => {
        sumX += p.x;
        sumY += p.y;
      });
      targetX = Number((sumX / targetRoom.polygon.length).toFixed(2));
      targetY = Number((sumY / targetRoom.polygon.length).toFixed(2));
    } else if (floorWalls.length > 0) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      floorWalls.forEach(w => {
        minX = Math.min(minX, w.start.x, w.end.x);
        maxX = Math.max(maxX, w.start.x, w.end.x);
        minY = Math.min(minY, w.start.y, w.end.y);
        maxY = Math.max(maxY, w.start.y, w.end.y);
      });
      if (minX !== Infinity) {
        targetX = Number(((minX + maxX) / 2).toFixed(2));
        targetY = Number(((minY + maxY) / 2).toFixed(2));
      }
    }

    // Se já existirem móveis nesse ponto, aplica um deslocamento para não encavalar
    const existingItems = project.items.filter(it => (it.floorIndex ?? 0) === activeFloor);
    let finalX = targetX;
    let finalY = targetY;
    const occupiedCount = existingItems.filter(it => Math.hypot(it.position.x - targetX, it.position.y - targetY) < 1.0).length;
    if (occupiedCount > 0) {
      finalX += (occupiedCount % 3) * 0.5 - 0.5;
      finalY += Math.floor(occupiedCount / 3) * 0.5 + 0.3;
    }

    const newItem: PlacedFurnitureItem = {
      id: uuidv4(),
      catalogId: catItem.id,
      name: catItem.name,
      category: catItem.category,
      floorIndex: activeFloor,
      position: { x: Number(finalX.toFixed(2)), y: Number(finalY.toFixed(2)), z: catItem.defaultElevation || 0 },
      rotation: 0,
      dimensions: { ...catItem.defaultDimensions },
      color: catItem.defaultColor,
      material: catItem.material,
      estimatedPrice: catItem.estimatedPrice,
      notes: catItem.description,
    };

    handleUpdateProject({
      ...project,
      items: [...project.items, newItem],
    });

    setSelectedType('furniture');
    setSelectedId(newItem.id);

    toast({
      title: `✓ ${catItem.name} inserido no projeto!`,
      description: `Posicionado no pavimento ativo (${finalX.toFixed(1)}m, ${finalY.toFixed(1)}m). Você pode arrastá-lo e rotacioná-lo livremente.`,
    });
  };

  // Posicionar item no centro quando cancela ou clica no botão rápido
  const handlePlaceAtCenter = (item: PlacedFurnitureItem) => {
    const activeFloor = project.activeFloorIndex || 0;
    const floorRooms = project.rooms.filter(r => (r.floorIndex ?? 0) === activeFloor);
    let targetX = 3.5;
    let targetY = 2.5;

    const targetRoom = floorRooms[0];
    if (targetRoom && targetRoom.polygon && targetRoom.polygon.length > 0) {
      let sumX = 0, sumY = 0;
      targetRoom.polygon.forEach(p => { sumX += p.x; sumY += p.y; });
      targetX = Number((sumX / targetRoom.polygon.length).toFixed(2));
      targetY = Number((sumY / targetRoom.polygon.length).toFixed(2));
    }

    const newItem: PlacedFurnitureItem = {
      ...item,
      id: uuidv4(),
      floorIndex: activeFloor,
      position: { x: targetX, y: targetY, z: item.position?.z || 0 },
    };

    handleUpdateProject({
      ...project,
      items: [...project.items, newItem],
    });

    setSelectedType('furniture');
    setSelectedId(newItem.id);
    setActiveItemToPlace(null);
    setToolMode('select');

    toast({
      title: `✓ ${item.name} posicionado no centro!`,
      description: 'Móvel adicionado com sucesso.',
    });
  };

  // Selecionar item do catálogo para posicionar manualmente com clique na planta
  const handleSelectItemToPlace = (item: PlacedFurnitureItem) => {
    setActiveItemToPlace(item);
    setActiveDrawer(null);
    setViewMode('2d'); // Alterna para 2D para precisão de clique
    setToolMode('furniture');
    toast({
      title: `Posicionar ${item.name}`,
      description: 'Clique na planta baixa no local desejado ou use o botão "Inserir no Centro" acima.',
    });
  };

  // Keyboard shortcuts (Escape, Ctrl+Z, Delete)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.key === 'Escape') {
        setSelectedType(null);
        setSelectedId(null);
        setActiveItemToPlace(null);
        setToolMode('select');
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedType === 'furniture' && selectedId) {
          handleUpdateProject({
            ...project,
            items: project.items.filter(i => i.id !== selectedId),
          });
          setSelectedType(null);
          setSelectedId(null);
        } else if (selectedType === 'wall' && selectedId) {
          handleUpdateProject({
            ...project,
            walls: project.walls.filter(w => w.id !== selectedId),
            openings: project.openings.filter(op => op.wallId !== selectedId),
          });
          setSelectedType(null);
          setSelectedId(null);
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, selectedType, selectedId, historyIndex, history]);

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden select-none">
      {/* 1. TOP HEADER BAR */}
      <header className="h-14 border-b border-slate-800 bg-slate-900/90 backdrop-blur px-2 sm:px-4 flex items-center justify-between z-20 shrink-0 gap-1 sm:gap-2">
        {/* Left: Back & Projects Management */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/dashboard')}
            className="text-slate-300 hover:text-white hover:bg-slate-800 h-8 px-1.5 sm:px-2 flex items-center gap-1 text-xs"
            title="Voltar ao Painel Geral da Finanças Zen"
          >
            <LayoutDashboard className="h-4 w-4 text-sky-400" />
            <span className="hidden lg:inline font-medium">Painel</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(backHref)}
            className="text-slate-300 hover:text-white hover:bg-slate-800 h-8 px-1.5 sm:px-2 flex items-center gap-1 text-xs"
            title="Voltar para a Lista de Projetos 3D"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Hub 3D</span>
          </Button>

          <div className="h-4 w-px bg-slate-800 mx-0.5 hidden sm:block" />

          <Button
            variant="outline"
            size="sm"
            onClick={() => setProjectsDialogOpen(true)}
            className="h-8 border-slate-700 bg-slate-800 hover:bg-slate-700 text-sky-400 font-semibold text-xs flex items-center gap-1 px-2 shadow-sm"
            title="Ver lista de projetos salvos, trocar ou criar novo"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Projetos</span>
            <Badge className="bg-sky-500/20 text-sky-300 border-none text-[10px] px-1 py-0 h-4">
              {allProjects.length || 1}
            </Badge>
          </Button>

          <Button
            size="sm"
            onClick={() => setProjectsDialogOpen(true)}
            className="h-8 bg-sky-600 hover:bg-sky-500 text-white font-semibold text-xs px-2 hidden lg:flex items-center gap-1"
            title="Criar Novo Projeto 3D"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Novo</span>
          </Button>

          {/* Project Name editable */}
          <div className="flex items-center gap-1 ml-0.5 sm:ml-1">
            <Input
              value={project.name}
              onChange={e => {
                setProject({ ...project, name: e.target.value });
                setIsSaved(false);
              }}
              className="h-7 sm:h-8 bg-transparent hover:bg-slate-800/80 focus:bg-slate-800 border-transparent hover:border-slate-700 font-bold text-xs sm:text-sm w-24 xs:w-32 sm:w-44 lg:w-56 text-slate-100 px-1.5"
              title="Clique para renomear este projeto"
            />
            {renovationName && (
              <Badge variant="outline" className="text-[10px] text-slate-400 border-slate-700 hidden xl:inline-flex">
                {renovationName}
              </Badge>
            )}
          </div>
        </div>

        {/* Center: View Mode Switcher (2D / 3D / Split / 360°) */}
        <div className="flex items-center bg-slate-800/90 p-0.5 sm:p-1 rounded-xl border border-slate-700/80 shadow-inner shrink-0">
          <button
            onClick={() => { setViewMode('2d'); setToolMode('select'); }}
            className={`flex items-center gap-1 px-2 sm:px-3 py-1 rounded-lg text-xs font-semibold transition ${
              viewMode === '2d'
                ? 'bg-sky-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Planta </span>2D
          </button>

          <button
            onClick={() => setViewMode('3d')}
            className={`flex items-center gap-1 px-2 sm:px-3 py-1 rounded-lg text-xs font-semibold transition ${
              viewMode === '3d'
                ? 'bg-sky-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Visão </span>3D
          </button>

          <button
            onClick={() => setViewMode('split')}
            className={`flex items-center gap-1 px-2 sm:px-3 py-1 rounded-lg text-xs font-semibold transition ${
              viewMode === 'split'
                ? 'bg-gradient-to-r from-sky-500 to-emerald-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Sweet Home 3D: Visão Simultânea (Planta 2D e Maquete 3D Lado a Lado)"
          >
            <Columns className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">2D+3D </span>Split
          </button>

          <button
            onClick={() => setViewMode('360')}
            className={`flex items-center gap-1 px-2 sm:px-3 py-1 rounded-lg text-xs font-semibold transition ${
              viewMode === '360'
                ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Tour </span>360°
          </button>
        </div>

        {/* Right: History & Save */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="h-7 w-7 sm:h-8 sm:w-8 p-0 text-slate-400 disabled:opacity-30"
            title="Desfazer (Ctrl+Z)"
          >
            <Undo2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className="h-7 w-7 sm:h-8 sm:w-8 p-0 text-slate-400 disabled:opacity-30"
            title="Refazer (Ctrl+Shift+Z)"
          >
            <Redo2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={toggleFullscreen}
            className="h-7 w-7 sm:h-8 sm:w-auto p-0 sm:px-2.5 border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs flex items-center justify-center gap-1.5 shadow-sm"
            title={isFullscreen ? "Sair da Tela Cheia Total (Esc)" : "Expandir para Tela Cheia Total (F11)"}
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden md:inline font-medium">Sair</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5 text-sky-400" />
                <span className="hidden md:inline font-medium">Tela Cheia</span>
              </>
            )}
          </Button>

          <Button
            size="sm"
            onClick={handleSave}
            className={`h-7 sm:h-8 px-2 sm:px-2.5 text-xs font-semibold transition ${
              isSaved
                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                : 'bg-green-600 hover:bg-green-500 text-white shadow'
            }`}
          >
            {isSaved ? <Check className="h-3.5 w-3.5 text-green-400 sm:mr-1" /> : <Save className="h-3.5 w-3.5 sm:mr-1" />}
            <span className="hidden sm:inline">{isSaved ? 'Salvo' : 'Salvar'}</span>
          </Button>
        </div>
      </header>

      {/* 2. SUB-TOOLBAR (Architectural Tools ALWAYS VISIBLE) */}
      <div className="h-11 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur px-2 sm:px-4 flex items-center justify-between text-xs z-10 overflow-x-auto hide-scrollbar gap-1.5 touch-pan-x">
        {/* Left: Architectural Tools (Always Visible!) */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => handleActivateTool('select')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              toolMode === 'select' ? 'bg-sky-500/20 text-sky-400 font-semibold' : 'text-slate-400 hover:text-white'
            }`}
            title="Selecionar e arrastar cômodos, paredes ou móveis"
          >
            <MousePointer className="h-3.5 w-3.5" />
            <span>Selecionar</span>
          </button>

          <button
            onClick={() => handleActivateTool('pan')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              toolMode === 'pan' ? 'bg-sky-500/20 text-sky-400 font-semibold' : 'text-slate-400 hover:text-white'
            }`}
            title="Mover Tela / Rolagem Panorâmica (ou arraste o fundo com botão direito ou do meio)"
          >
            <Hand className="h-3.5 w-3.5" />
            <span>Mover Tela</span>
          </button>

          <button
            onClick={() => handleActivateTool('wall')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              toolMode === 'wall' 
                ? 'bg-sky-600 text-white font-bold shadow-sm' 
                : 'bg-slate-800/90 text-sky-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
            title="Desenhar parede reta com medidas e cotas em tempo real"
          >
            <Layers className="h-3.5 w-3.5 text-sky-400" />
            <span>Desenhar Parede</span>
          </button>

          <button
            onClick={() => handleActivateTool('mureta')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              toolMode === 'mureta' 
                ? 'bg-amber-600 text-white font-bold shadow-sm' 
                : 'bg-slate-800/90 text-amber-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
            title="Desenhar Mureta / Meia-parede com pingadeira de granito (altura 1,00m para vãos abertos, varandas e sacadas)"
          >
            <SeparatorHorizontal className="h-3.5 w-3.5 text-amber-400" />
            <span>Mureta</span>
            <span className="text-[9px] bg-amber-500/30 text-amber-200 px-1 rounded font-semibold">1m</span>
          </button>

          <button
            onClick={() => handleActivateTool('room_rect')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              toolMode === 'room_rect' 
                ? 'bg-sky-600 text-white font-bold shadow-sm' 
                : 'bg-slate-800/90 text-sky-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
            title="Criar 4 paredes e piso de cômodo com 2 cliques"
          >
            <Square className="h-3.5 w-3.5 text-sky-400" />
            <span>Criar Cômodo</span>
          </button>

          <button
            onClick={() => handleActivateTool('door')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              toolMode === 'door' 
                ? 'bg-amber-600 text-white font-bold shadow-sm' 
                : 'bg-slate-800/90 text-amber-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
            title="Inserir porta de giro na parede"
          >
            <DoorOpen className="h-3.5 w-3.5 text-amber-400" />
            <span>Porta</span>
          </button>

          <button
            onClick={() => handleActivateTool('door_glass')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              toolMode === 'door_glass' 
                ? 'bg-cyan-600 text-white font-bold shadow-sm' 
                : 'bg-slate-800/90 text-cyan-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
            title="Inserir porta de vidro de correr com esquadrias e trilhos"
          >
            <AppWindow className="h-3.5 w-3.5 text-cyan-400" />
            <span>Porta Vidro</span>
          </button>

          <button
            onClick={() => handleActivateTool('passage')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              toolMode === 'passage' 
                ? 'bg-purple-600 text-white font-bold shadow-sm' 
                : 'bg-slate-800/90 text-purple-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
            title="Inserir vão livre / passagem aberta sem folha de porta"
          >
            <Square className="h-3.5 w-3.5 text-purple-400" />
            <span>Vão Livre</span>
          </button>

          <button
            onClick={() => handleActivateTool('pass_through')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              toolMode === 'pass_through' 
                ? 'bg-pink-600 text-white font-bold shadow-sm' 
                : 'bg-slate-800/90 text-pink-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
            title="Inserir passa-pratos com bancada de mármore ou granito"
          >
            <UtensilsCrossed className="h-3.5 w-3.5 text-pink-400" />
            <span>Passa-Pratos</span>
          </button>

          <button
            onClick={() => handleActivateTool('window')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
              toolMode === 'window' 
                ? 'bg-emerald-600 text-white font-bold shadow-sm' 
                : 'bg-slate-800/90 text-emerald-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
            title="Inserir janela na parede com esquadria e peitoril"
          >
            <AppWindow className="h-3.5 w-3.5 text-emerald-400" />
            <span>Janela</span>
          </button>

          <div className="h-4 w-px bg-slate-800 mx-1.5" />

          {/* Module Side Panels */}
          <button
            onClick={() => {
              setCatalogCategory('all');
              setActiveDrawer(activeDrawer === 'catalog' && catalogCategory === 'all' ? null : 'catalog');
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border transition ${
              activeDrawer === 'catalog' && catalogCategory === 'all'
                ? 'bg-sky-600 border-sky-500 text-white font-semibold'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Sofa className="h-3.5 w-3.5" />
            <span>Móveis</span>
          </button>

          <button
            onClick={() => setActiveDrawer(activeDrawer === 'placed_items' ? null : 'placed_items')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border transition shadow-sm ${
              activeDrawer === 'placed_items'
                ? 'bg-sky-600 border-sky-500 text-white font-semibold'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
            title="Gerenciar lista de móveis no projeto (editar dimensões, girar, duplicar ou excluir) - Sweet Home 3D"
          >
            <Package className="h-3.5 w-3.5 text-sky-400" />
            <span>Móveis no Projeto</span>
            <Badge className="bg-sky-500/30 text-sky-200 border-none text-[10px] px-1.5 py-0 h-4">
              {project.items.length}
            </Badge>
          </button>

          <button
            onClick={() => {
              setCatalogCategory('stairs');
              setActiveDrawer(activeDrawer === 'catalog' && catalogCategory === 'stairs' ? null : 'catalog');
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border transition shadow-sm ${
              activeDrawer === 'catalog' && catalogCategory === 'stairs'
                ? 'bg-amber-600 border-amber-500 text-white font-semibold'
                : 'border-amber-500/40 bg-amber-950/40 hover:bg-amber-900/50 text-amber-200 hover:text-white'
            }`}
            title="Inserir escada arquitetônica (reta, em L, em U, caracol ou flutuante) para conectar pavimentos do sobrado"
          >
            <ArrowUpRight className="h-3.5 w-3.5 text-amber-400" />
            <span>Escadas</span>
            <span className="text-[9px] uppercase tracking-wider bg-amber-500/30 text-amber-300 px-1 py-0.2 rounded font-semibold">Sobrado</span>
          </button>

          <button
            onClick={() => {
              setCatalogCategory('structural');
              setActiveDrawer(activeDrawer === 'catalog' && catalogCategory === 'structural' ? null : 'catalog');
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border transition shadow-sm ${
              activeDrawer === 'catalog' && catalogCategory === 'structural'
                ? 'bg-sky-600 border-sky-500 text-white font-semibold'
                : 'border-sky-500/40 bg-sky-950/40 hover:bg-sky-900/50 text-sky-200 hover:text-white'
            }`}
            title="Inserir Pilar ou Coluna Estrutural (25x25cm, 30x30cm, 15x30cm ou redonda) para vãos abertos e laterais de muretas"
          >
            <Columns className="h-3.5 w-3.5 text-sky-400" />
            <span>+ Pilar / Coluna</span>
          </button>

          <button
            onClick={() => setImportDrawingOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg border border-purple-500/40 bg-purple-950/40 hover:bg-purple-900/50 text-purple-200 hover:text-white transition shadow-sm"
            title="Importar foto ou desenho de sofá, armário ou objeto e adequar ao ambiente"
          >
            <Upload className="h-3.5 w-3.5 text-purple-400" />
            <span>Importar Desenho</span>
            <span className="text-[9px] uppercase tracking-wider bg-purple-500/30 text-purple-300 px-1 py-0.2 rounded font-semibold">Novo</span>
          </button>

          <button
            onClick={() => setActiveDrawer(activeDrawer === 'finishes' ? null : 'finishes')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border transition ${
              activeDrawer === 'finishes'
                ? 'bg-sky-600 border-sky-500 text-white font-semibold'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Paintbrush className="h-3.5 w-3.5" />
            <span>Pisos e Cores</span>
          </button>

          <button
            onClick={() => setActiveDrawer(activeDrawer === 'budget' ? null : 'budget')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border transition ${
              activeDrawer === 'budget'
                ? 'bg-green-600 border-green-500 text-white font-semibold'
                : 'bg-slate-800/80 border-slate-700 text-green-400 hover:bg-slate-700'
            }`}
          >
            <DollarSign className="h-3.5 w-3.5" />
            <span>Orçamento 3D</span>
          </button>
        </div>

        {/* Right: Templates Button */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setTemplatesOpen(true)}
            className="h-7 text-xs border-slate-700 bg-slate-800/80 text-amber-300 hover:bg-slate-700"
          >
            <Sparkles className="h-3.5 w-3.5 mr-1 text-amber-400" />
            Modelos Prontos
          </Button>
        </div>
      </div>

      {/* 2.5. BARRA DE PAVIMENTOS DO SOBRADO (TÉRREO, 1º ANDAR, 2º ANDAR, 3º ANDAR) */}
      <div className="h-10 bg-slate-950 border-b border-slate-800 px-2 sm:px-4 flex items-center justify-between text-xs overflow-x-auto hide-scrollbar gap-1.5 sm:gap-2 z-10 shrink-0 touch-pan-x">
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 mr-1">
            <Building2 className="h-3.5 w-3.5 text-sky-400" />
            Pavimentos (Sobrado):
          </span>
          {floors.map((fl) => (
            <button
              key={fl.id}
              onClick={() => handleSelectFloor(fl.index)}
              className={`px-3 py-1 rounded-md font-semibold text-xs transition flex items-center gap-1.5 ${
                activeFloor === fl.index
                  ? 'bg-sky-500 text-white shadow ring-1 ring-sky-400'
                  : 'bg-slate-900/90 text-slate-300 hover:bg-slate-800 hover:text-white border border-slate-800'
              }`}
            >
              <span>{fl.name}</span>
              <span className="text-[10px] opacity-75 font-normal">
                ({(fl.elevation || 0).toFixed(2)}m)
              </span>
            </button>
          ))}
          {floors.length < 5 && (
            <button
              onClick={handleAddFloor}
              className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-800/60 flex items-center gap-1 transition shadow-sm"
              title="Adicionar mais um andar ao sobrado (e.g. 1º Andar, 2º Andar / Cobertura)"
            >
              <Plus className="h-3 w-3" />
              <span>+ Pavimento</span>
            </button>
          )}
        </div>

        {/* Ações contextuais de Pavimento */}
        <div className="flex items-center gap-2">
          {activeFloor > 0 && (
            <>
              <button
                onClick={handleCopyLowerFloorWalls}
                className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-900 hover:bg-slate-800 text-sky-300 border border-slate-700 flex items-center gap-1.5 transition"
                title="Copiar paredes do pavimento inferior para alinhar o sobrado"
              >
                <Copy className="h-3 w-3" />
                <span>Copiar Paredes do Andar Inferior</span>
              </button>

              <button
                onClick={handleToggleGhostLowerFloor}
                className={`px-2.5 py-1 rounded-md text-xs font-medium border flex items-center gap-1.5 transition ${
                  project.settings?.ghostLowerFloor !== false
                    ? 'bg-sky-950/50 border-sky-800 text-sky-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
                title="Exibir paredes do andar inferior como linha pontilhada (gabarito)"
              >
                {project.settings?.ghostLowerFloor !== false ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                <span>Gabarito Inferior (2D)</span>
              </button>

              <button
                onClick={() => handleDeleteFloor(activeFloor)}
                className="px-2 py-1 rounded-md text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-950/50 transition border border-transparent hover:border-rose-800"
                title="Excluir este pavimento superior"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </>
          )}

          {(viewMode === '3d' || viewMode === 'split') && (
            <button
              onClick={handleToggleViewFloorMode}
              className="px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-950/70 border border-indigo-700/60 text-indigo-200 hover:bg-indigo-900/60 flex items-center gap-1.5 transition"
              title="Alternar entre ver o sobrado completo com todos os andares e lajes, ou apenas o andar atual"
            >
              <Building className="h-3 w-3 text-indigo-400" />
              <span>{project.settings?.viewFloorMode === 'active' ? 'Ver Sobrado Completo (3D)' : 'Ver Apenas Andar Atual (3D)'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. INTERACTIVE INSTRUCTION BANNER (When a tool is active) */}
      {toolMode !== 'select' && (
        <div className="bg-sky-950/90 border-b border-sky-800 px-4 py-1.5 flex items-center justify-between text-xs text-sky-200 z-10 animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-sky-400 animate-pulse" />
            {toolMode === 'wall' && (
              <span><strong>✏️ Desenhar Parede:</strong> Clique no ponto inicial da parede e depois clique no ponto final. As medidas em metros aparecem em tempo real!</span>
            )}
            {toolMode === 'mureta' && (
              <span><strong>🧱 Desenhar Mureta / Meia-Parede:</strong> Clique no ponto inicial e no final para criar a mureta (1,00m de altura com pingadeira). Ideal para varandas, sacadas e vãos abertos!</span>
            )}
            {toolMode === 'room_rect' && (
              <span><strong>🔲 Criar Cômodo:</strong> Clique no primeiro canto e depois no canto oposto. O sistema gera as 4 paredes e o piso automaticamente!</span>
            )}
            {toolMode === 'door' && (
              <span><strong>🚪 Inserir Porta:</strong> Passe o cursor e clique sobre qualquer parede da planta baixa para posicionar a porta com vão de passagem.</span>
            )}
            {toolMode === 'door_glass' && (
              <span><strong>🚪 Porta de Vidro de Correr:</strong> Passe o cursor e clique sobre qualquer parede para posicionar a porta de correr envidraçada.</span>
            )}
            {toolMode === 'passage' && (
              <span><strong>🔲 Vão Livre / Passagem Aberta:</strong> Passe o cursor e clique sobre a parede para abrir uma passagem livre sem porta.</span>
            )}
            {toolMode === 'pass_through' && (
              <span><strong>🍽️ Passa-Pratos com Bancada:</strong> Passe o cursor e clique sobre a parede para posicionar o passa-pratos com bancada de granito/mármore.</span>
            )}
            {toolMode === 'window' && (
              <span><strong>🪟 Inserir Janela:</strong> Passe o cursor e clique sobre qualquer parede da planta baixa para posicionar a esquadria e vidro.</span>
            )}
            {toolMode === 'furniture' && activeItemToPlace && (
              <div className="flex items-center gap-2">
                <span><strong>🛋️ Posicionando {activeItemToPlace.name}:</strong> Clique na planta baixa no local desejado para soltar o móvel.</span>
                <Button
                  size="sm"
                  onClick={() => handlePlaceAtCenter(activeItemToPlace)}
                  className="h-6 text-[11px] px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-sm"
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Inserir no Centro Agora
                </Button>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setToolMode('select');
              setActiveItemToPlace(null);
            }}
            className="h-6 text-[11px] px-2 text-sky-300 hover:text-white hover:bg-sky-900"
          >
            <X className="h-3 w-3 mr-1" />
            Cancelar (ESC)
          </Button>
        </div>
      )}

      {/* 4. MAIN WORKSPACE AREA */}
      <div className="relative flex-1 flex w-full overflow-hidden">
        {/* Mobile Backdrop for Left Drawers */}
        {activeDrawer && (
          <div
            className="sm:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-20"
            onClick={() => setActiveDrawer(null)}
          />
        )}

        {/* Left Side Drawer */}
        {activeDrawer === 'catalog' && (
          <PlannerCatalogPanel
            initialCategory={catalogCategory}
            onInsertItemDirectly={handleInsertItemDirectly}
            onSelectItemToPlace={handleSelectItemToPlace}
            onOpenImportDrawing={() => setImportDrawingOpen(true)}
            onClose={() => setActiveDrawer(null)}
          />
        )}

        {activeDrawer === 'placed_items' && (
          <PlannerPlacedItemsPanel
            project={project}
            selectedId={selectedId}
            onSelect={(type, id) => {
              setSelectedType(type);
              setSelectedId(id);
            }}
            onUpdateProject={handleUpdateProject}
            onClose={() => setActiveDrawer(null)}
          />
        )}

        {activeDrawer === 'finishes' && (
          <PlannerFinishesPanel
            project={project}
            selectedId={selectedId}
            onSelect={handleSelect}
            onUpdateProject={handleUpdateProject}
            onClose={() => setActiveDrawer(null)}
          />
        )}

        {activeDrawer === 'budget' && (
          <PlannerBudgetPanel
            project={project}
            onExportToMaterials={() => exportProjectToRenovationMaterials(project)}
            onClose={() => setActiveDrawer(null)}
          />
        )}

        {/* Center Canvas */}
        <div className="flex-1 relative h-full w-full overflow-hidden">
          {viewMode === '2d' && (
            <Planner2DCanvas
              project={project}
              toolMode={toolMode}
              selectedId={selectedId}
              onSelect={handleSelect}
              onUpdateProject={handleUpdateProject}
              activeItemToPlace={activeItemToPlace}
              onItemPlaced={() => {
                setActiveItemToPlace(null);
                setToolMode('select');
              }}
            />
          )}

          {viewMode === '3d' && (
            <Planner3DCanvas
              project={project}
              selectedId={selectedId}
              onSelect={handleSelect}
              onUpdateProject={handleUpdateProject}
            />
          )}

          {viewMode === 'split' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 h-full w-full overflow-hidden divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
              <div className="relative h-1/2 lg:h-full w-full overflow-hidden">
                <div className="absolute top-2 left-2 z-10 px-2.5 py-1 rounded-md bg-slate-900/85 backdrop-blur-md border border-slate-700/80 text-[11px] font-semibold text-sky-400 flex items-center gap-1.5 shadow-md pointer-events-none">
                  <Layers className="h-3.5 w-3.5" /> Planta Baixa 2D
                </div>
                <Planner2DCanvas
                  project={project}
                  toolMode={toolMode}
                  selectedId={selectedId}
                  onSelect={handleSelect}
                  onUpdateProject={handleUpdateProject}
                  activeItemToPlace={activeItemToPlace}
                  onItemPlaced={() => {
                    setActiveItemToPlace(null);
                    setToolMode('select');
                  }}
                  isSplitView={true}
                />
              </div>
              <div className="relative h-1/2 lg:h-full w-full overflow-hidden">
                <div className="absolute top-2 left-2 z-10 px-2.5 py-1 rounded-md bg-slate-900/85 backdrop-blur-md border border-slate-700/80 text-[11px] font-semibold text-emerald-400 flex items-center gap-1.5 shadow-md pointer-events-none">
                  <Box className="h-3.5 w-3.5" /> Maquete 3D Simultânea
                </div>
                <Planner3DCanvas
                  project={project}
                  selectedId={selectedId}
                  onSelect={handleSelect}
                  onUpdateProject={handleUpdateProject}
                  isSplitView={true}
                />
              </div>
            </div>
          )}

          {viewMode === '360' && (
            <Planner360Viewer
              project={project}
              onUpdateProject={handleUpdateProject}
            />
          )}
        </div>

        {/* Mobile Backdrop for Right Properties Panel */}
        {selectedType && selectedId && (
          <div
            className="sm:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-20"
            onClick={() => {
              setSelectedType(null);
              setSelectedId(null);
            }}
          />
        )}

        {/* Right Properties Panel */}
        {selectedType && selectedId && (
          <PlannerPropertiesPanel
            project={project}
            selectedType={selectedType}
            selectedId={selectedId}
            onUpdateProject={handleUpdateProject}
            onClose={() => {
              setSelectedType(null);
              setSelectedId(null);
            }}
          />
        )}
      </div>

      {/* Templates Modal */}
      <PlannerTemplatesDialog
        open={templatesOpen}
        onOpenChange={setTemplatesOpen}
        onSelectTemplate={(tpl) => {
          const loaded = createProjectFromTemplate(renovationId, tpl.id, tpl.name);
          setProject(loaded);
          setHistory([loaded]);
          setHistoryIndex(0);
          setIsSaved(true);
          toast({
            title: `Modelo Carregado: ${tpl.name}`,
            description: 'O layout foi gerado com paredes, pisos e móveis.',
          });
        }}
      />

      {/* Import Custom Drawing / Furniture Dialog */}
      <PlannerImportDrawingDialog
        open={importDrawingOpen}
        onOpenChange={setImportDrawingOpen}
        onConfirmPlaceItem={handleSelectItemToPlace}
      />

      {/* Projects Management Dialog (List saved projects, New project, Duplicate, Delete, Rename) */}
      <PlannerProjectsDialog
        open={projectsDialogOpen}
        onOpenChange={setProjectsDialogOpen}
        projects={allProjects.length > 0 ? allProjects : projects}
        activeProjectId={project.id}
        onSelectProject={handleSelectProjectFromDialog}
        onCreateNewProject={handleCreateNewProject}
        onDuplicateProject={handleDuplicateProject}
        onDeleteProject={handleDeleteProject}
        onRenameProject={handleRenameProject}
      />
    </div>
  );
}

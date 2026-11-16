"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { 
  Renovation3DProject, 
  ViewMode, 
  ToolMode, 
  PlacedFurnitureItem 
} from '@/lib/types-renovation-3d';
import { useRenovation3DProjects } from '@/hooks/useRenovation3DProjects';
import { Planner2DCanvas } from './planner-2d-canvas';
import { Planner3DCanvas } from './planner-3d-canvas';
import { Planner360Viewer } from './planner-360-viewer';
import { PlannerPropertiesPanel } from './planner-properties-panel';
import { PlannerCatalogPanel } from './planner-catalog-panel';
import { PlannerFinishesPanel } from './planner-finishes-panel';
import { PlannerBudgetPanel } from './planner-budget-panel';
import { PlannerTemplatesDialog } from './planner-templates-dialog';
import { PlannerImportDrawingDialog } from './planner-import-drawing-dialog';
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
  HelpCircle,
  FolderOpen,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PlannerStudioProps {
  initialProject: Renovation3DProject;
  renovationId: string;
  renovationName?: string;
}

export function PlannerStudio({
  initialProject,
  renovationId,
  renovationName,
}: PlannerStudioProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { 
    saveProject, 
    exportProjectToRenovationMaterials,
    createProjectFromTemplate 
  } = useRenovation3DProjects(renovationId);

  // Studio State
  const [project, setProject] = useState<Renovation3DProject>(initialProject);
  const [viewMode, setViewMode] = useState<ViewMode>('3d'); // Start in 3D for WOW factor
  const [toolMode, setToolMode] = useState<ToolMode>('select');

  // Left Drawer (catalog, finishes, budget)
  const [activeDrawer, setActiveDrawer] = useState<'catalog' | 'finishes' | 'budget' | null>(null);

  // Selection
  const [selectedType, setSelectedType] = useState<'wall' | 'furniture' | 'room' | 'opening' | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Active item from catalog waiting to be placed
  const [activeItemToPlace, setActiveItemToPlace] = useState<PlacedFurnitureItem | null>(null);

  // Templates Dialog
  const [templatesOpen, setTemplatesOpen] = useState(false);

  // Import Custom Drawing / Furniture Dialog
  const [importDrawingOpen, setImportDrawingOpen] = useState(false);

  // Undo / Redo history
  const [history, setHistory] = useState<Renovation3DProject[]>([initialProject]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isSaved, setIsSaved] = useState(true);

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
      description: 'Todas as paredes, medidas, acabamentos e móveis foram salvos.',
    });
  };

  // Selection callback
  const handleSelect = (type: 'wall' | 'furniture' | 'room' | 'opening' | null, id: string | null) => {
    setSelectedType(type);
    setSelectedId(id);
  };

  // Select item from catalog
  const handleSelectItemToPlace = (item: PlacedFurnitureItem) => {
    setActiveItemToPlace(item);
    setActiveDrawer(null);
    setViewMode('2d'); // Switch to 2D for accurate placement
    setToolMode('furniture');
    toast({
      title: `Posicionar ${item.name}`,
      description: 'Clique na planta baixa no local desejado para colocar o móvel.',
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
    <div className="flex flex-col h-[calc(100vh-4rem)] w-full bg-slate-950 text-slate-100 overflow-hidden">
      {/* 1. TOP HEADER BAR */}
      <header className="h-14 border-b border-slate-800 bg-slate-900/90 backdrop-blur px-4 flex items-center justify-between z-20">
        {/* Left: Back & Title */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(`/renovations/${renovationId}`)}
            className="text-slate-400 hover:text-white h-8 px-2"
          >
            <ArrowLeft className="h-4 w-4 mr-1.5" />
            Reforma
          </Button>

          <div className="h-4 w-px bg-slate-800" />

          <div className="flex items-center gap-2">
            <Input
              value={project.name}
              onChange={e => {
                setProject({ ...project, name: e.target.value });
                setIsSaved(false);
              }}
              className="h-8 bg-transparent hover:bg-slate-800/80 focus:bg-slate-800 border-transparent hover:border-slate-700 font-bold text-sm w-56 text-slate-100"
            />
            {renovationName && (
              <Badge variant="outline" className="text-[10px] text-slate-400 border-slate-700">
                {renovationName}
              </Badge>
            )}
          </div>
        </div>

        {/* Center: View Mode Switcher (2D / 3D / 360°) */}
        <div className="flex items-center bg-slate-800/90 p-1 rounded-xl border border-slate-700/80 shadow-inner">
          <button
            onClick={() => { setViewMode('2d'); setToolMode('select'); }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition ${
              viewMode === '2d'
                ? 'bg-sky-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Planta 2D
          </button>

          <button
            onClick={() => setViewMode('3d')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition ${
              viewMode === '3d'
                ? 'bg-sky-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            Visão 3D
          </button>

          <button
            onClick={() => setViewMode('360')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition ${
              viewMode === '360'
                ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            Tour 360°
          </button>
        </div>

        {/* Right: History & Save */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="h-8 w-8 p-0 text-slate-400 disabled:opacity-30"
            title="Desfazer (Ctrl+Z)"
          >
            <Undo2 className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className="h-8 w-8 p-0 text-slate-400 disabled:opacity-30"
            title="Refazer (Ctrl+Shift+Z)"
          >
            <Redo2 className="h-4 w-4" />
          </Button>

          <Button
            size="sm"
            onClick={handleSave}
            className={`h-8 text-xs font-semibold transition ${
              isSaved
                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                : 'bg-green-600 hover:bg-green-500 text-white shadow'
            }`}
          >
            {isSaved ? <Check className="h-3.5 w-3.5 mr-1 text-green-400" /> : <Save className="h-3.5 w-3.5 mr-1" />}
            {isSaved ? 'Salvo' : 'Salvar'}
          </Button>
        </div>
      </header>

      {/* 2. SUB-TOOLBAR (Tools & Panels) */}
      <div className="h-11 border-b border-slate-800/80 bg-slate-900/60 backdrop-blur px-4 flex items-center justify-between text-xs z-10">
        {/* Left: Tools (in 2D mode) */}
        <div className="flex items-center gap-1">
          {viewMode === '2d' && (
            <>
              <button
                onClick={() => setToolMode('select')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
                  toolMode === 'select' ? 'bg-sky-500/20 text-sky-400 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
                title="Selecionar / Mover"
              >
                <MousePointer className="h-3.5 w-3.5" />
                Selecionar
              </button>

              <button
                onClick={() => setToolMode('wall')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
                  toolMode === 'wall' ? 'bg-sky-500/20 text-sky-400 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
                title="Desenhar Parede"
              >
                <Layers className="h-3.5 w-3.5" />
                Parede
              </button>

              <button
                onClick={() => setToolMode('room_rect')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
                  toolMode === 'room_rect' ? 'bg-sky-500/20 text-sky-400 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
                title="Criar Cômodo Retangular"
              >
                <Square className="h-3.5 w-3.5" />
                Criar Cômodo
              </button>

              <button
                onClick={() => setToolMode('door')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
                  toolMode === 'door' ? 'bg-sky-500/20 text-sky-400 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
                title="Inserir Porta na Parede"
              >
                <DoorOpen className="h-3.5 w-3.5" />
                Porta
              </button>

              <button
                onClick={() => setToolMode('window')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md transition ${
                  toolMode === 'window' ? 'bg-sky-500/20 text-sky-400 font-semibold' : 'text-slate-400 hover:text-white'
                }`}
                title="Inserir Janela na Parede"
              >
                <AppWindow className="h-3.5 w-3.5" />
                Janela
              </button>

              <div className="h-4 w-px bg-slate-800 mx-1" />
            </>
          )}

          {/* Module Side Panels */}
          <button
            onClick={() => setActiveDrawer(activeDrawer === 'catalog' ? null : 'catalog')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border transition ${
              activeDrawer === 'catalog'
                ? 'bg-sky-600 border-sky-500 text-white'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Sofa className="h-3.5 w-3.5" />
            Móveis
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
                ? 'bg-sky-600 border-sky-500 text-white'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Paintbrush className="h-3.5 w-3.5" />
            Pisos e Cores
          </button>

          <button
            onClick={() => setActiveDrawer(activeDrawer === 'budget' ? null : 'budget')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border transition ${
              activeDrawer === 'budget'
                ? 'bg-green-600 border-green-500 text-white'
                : 'bg-slate-800/80 border-slate-700 text-green-400 hover:bg-slate-700'
            }`}
          >
            <DollarSign className="h-3.5 w-3.5" />
            Orçamento 3D
          </button>
        </div>

        {/* Right: Templates Button */}
        <div className="flex items-center gap-2">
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

      {/* 3. MAIN WORKSPACE AREA */}
      <div className="relative flex-1 flex w-full overflow-hidden">
        {/* Left Side Drawer */}
        {activeDrawer === 'catalog' && (
          <PlannerCatalogPanel
            onSelectItemToPlace={handleSelectItemToPlace}
            onOpenImportDrawing={() => setImportDrawingOpen(true)}
            onClose={() => setActiveDrawer(null)}
          />
        )}

        {activeDrawer === 'finishes' && (
          <PlannerFinishesPanel
            project={project}
            selectedId={selectedId}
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

          {viewMode === '360' && (
            <Planner360Viewer
              project={project}
              onUpdateProject={handleUpdateProject}
            />
          )}
        </div>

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
    </div>
  );
}

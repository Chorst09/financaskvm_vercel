"use client";

import React, { useState, useEffect } from 'react';
import type { 
  Renovation3DProject, 
  Wall, 
  PlacedFurnitureItem, 
  RoomZone, 
  Opening 
} from '@/lib/types-renovation-3d';
import { 
  FLOOR_FINISHES_CATALOG, 
  WALL_FINISHES_CATALOG, 
  POPULAR_WALL_PALETTES 
} from '@/lib/materials-finishes-catalog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Trash2, 
  Copy, 
  RotateCw, 
  Palette, 
  Layers, 
  Maximize, 
  DollarSign, 
  X,
  Ruler,
  ArrowUpDown,
  CheckCheck,
  Check,
  Sparkles,
  SeparatorHorizontal,
  Columns
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';

interface PlannerPropertiesPanelProps {
  project: Renovation3DProject;
  selectedType: 'wall' | 'furniture' | 'room' | 'opening' | null;
  selectedId: string | null;
  onUpdateProject: (updated: Renovation3DProject) => void;
  onClose: () => void;
}

export function PlannerPropertiesPanel({
  project,
  selectedType,
  selectedId,
  onUpdateProject,
  onClose,
}: PlannerPropertiesPanelProps) {
  const { toast } = useToast();
  const [anchorMode, setAnchorMode] = useState<'end' | 'start' | 'center'>('end');
  const [maintainJoints, setMaintainJoints] = useState<boolean>(true);
  const [wallLengthInput, setWallLengthInput] = useState<string>('');
  const [wallHeightInput, setWallHeightInput] = useState<string>('');

  // Sincronizar inputs quando uma parede é selecionada
  useEffect(() => {
    if (selectedType === 'wall' && selectedId) {
      const w = project.walls.find(item => item.id === selectedId);
      if (w) {
        const len = Math.hypot(w.end.x - w.start.x, w.end.y - w.start.y);
        setWallLengthInput(len.toFixed(2));
        setWallHeightInput(String(w.height || project.settings?.wallDefaultHeight || 2.80));
      }
    }
  }, [selectedId, selectedType, project.walls, project.settings?.wallDefaultHeight]);

  if (!selectedType || !selectedId) return null;

  // 1. PROPRIEDADES DE MÓVEL
  if (selectedType === 'furniture') {
    const item = project.items.find(i => i.id === selectedId);
    if (!item) return null;

    const updateItem = (partial: Partial<PlacedFurnitureItem>) => {
      onUpdateProject({
        ...project,
        items: project.items.map(it => it.id === selectedId ? { ...it, ...partial } : it),
      });
    };

    const handleDuplicate = () => {
      const cloned: PlacedFurnitureItem = {
        ...item,
        id: uuidv4(),
        position: {
          x: item.position.x + 0.3,
          y: item.position.y + 0.3,
          z: item.position.z,
        },
      };
      onUpdateProject({
        ...project,
        items: [...project.items, cloned],
      });
    };

    const handleDelete = () => {
      onUpdateProject({
        ...project,
        items: project.items.filter(it => it.id !== selectedId),
      });
      onClose();
    };

    const isColumn = item.category === 'structural' || item.catalogId?.startsWith('col_') || item.name.toLowerCase().includes('pilar') || item.name.toLowerCase().includes('coluna');
    const isStair = item.category === 'stairs' || item.catalogId?.startsWith('stair_') || item.name.toLowerCase().includes('escada');

    return (
      <div className="w-full sm:w-80 md:w-84 max-w-full absolute sm:relative right-0 inset-y-0 z-30 bg-slate-900/95 backdrop-blur border-l border-slate-800 p-4 flex flex-col gap-4 text-slate-100 overflow-y-auto max-h-full shadow-2xl">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
              {isColumn ? 'Estrutura & Arquitetura' : isStair ? 'Acesso & Circulação' : 'Mobiliário'}
            </span>
            <h3 className="font-bold text-sm truncate">{item.name}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Informações do Modelo 3D Real (Meshy.ai ou Blender) */}
        {item.modelUrl && (
          <div className="p-3 bg-gradient-to-r from-purple-950/40 to-sky-950/40 rounded-xl border border-purple-500/30 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="text-xl">{item.modelSource === 'meshy_ai' ? '✨' : '🧊'}</span>
              <div>
                <span className="text-xs font-bold text-white block">
                  {item.modelSource === 'meshy_ai' ? 'Modelo 3D Meshy.ai' : 'Modelo 3D Blender'}
                </span>
                <span className="text-[10px] text-purple-300">Malha 3D com Texturas PBR</span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-900/60 text-purple-300 border border-purple-500/40 uppercase">
              {item.modelFormat || 'GLB'}
            </span>
          </div>
        )}

        {/* Tipo de Modelagem 3D (para itens importados ou com desenho) */}
        {!item.modelUrl && item.customImageUrl && (
          <div className="space-y-2 p-2.5 bg-slate-800/80 rounded-xl border border-sky-500/30">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-sky-400">Modelagem 3D do Desenho</span>
              <img src={item.customImageUrl} alt="Thumb" className="w-8 h-8 rounded object-contain bg-slate-950 border border-slate-700" />
            </div>
            <Select
              value={item.customDrawingType || 'sofa'}
              onValueChange={(val: any) => updateItem({ customDrawingType: val })}
            >
              <SelectTrigger className="h-8 bg-slate-900 border-slate-700 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-800 text-slate-100">
                <SelectItem value="sofa">🛋️ Sofá Modular Confort</SelectItem>
                <SelectItem value="chair">🪑 Poltrona / Cadeira</SelectItem>
                <SelectItem value="table">🪑 Mesa de Jantar / Centro</SelectItem>
                <SelectItem value="cabinet">🚪 Armário / Marcenaria</SelectItem>
                <SelectItem value="bed">🛏️ Cama Queen / Cabeceira</SelectItem>
                <SelectItem value="artwork">🖼️ Quadro Decorativo</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Dimensões */}
        <div className="space-y-3">
          <Label className="text-xs font-semibold text-slate-300">Dimensões (Largura x Prof. x Altura)</Label>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <span className="text-[10px] text-slate-400">Largura (m)</span>
              <Input
                type="number"
                step="0.05"
                min="0.1"
                className="h-8 bg-slate-800 border-slate-700 text-xs"
                value={item.dimensions.width}
                onChange={e => updateItem({
                  dimensions: { ...item.dimensions, width: parseFloat(e.target.value) || 0.1 }
                })}
              />
            </div>
            <div>
              <span className="text-[10px] text-slate-400">Profundidade (m)</span>
              <Input
                type="number"
                step="0.05"
                min="0.1"
                className="h-8 bg-slate-800 border-slate-700 text-xs"
                value={item.dimensions.depth}
                onChange={e => updateItem({
                  dimensions: { ...item.dimensions, depth: parseFloat(e.target.value) || 0.1 }
                })}
              />
            </div>
            <div>
              <span className="text-[10px] text-slate-400">Altura (m)</span>
              <Input
                type="number"
                step="0.05"
                min="0.1"
                className="h-8 bg-slate-800 border-slate-700 text-xs"
                value={item.dimensions.height}
                onChange={e => updateItem({
                  dimensions: { ...item.dimensions, height: parseFloat(e.target.value) || 0.1 }
                })}
              />
            </div>
          </div>
          {isColumn && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const defaultH = project.settings?.wallDefaultHeight || 2.80;
                updateItem({
                  dimensions: { ...item.dimensions, height: defaultH },
                  position: { ...item.position, z: 0 },
                });
              }}
              className="w-full h-7 text-[10px] mt-2 border-sky-600/40 bg-sky-950/30 text-sky-300 hover:bg-sky-900/40"
            >
              <ArrowUpDown className="h-3 w-3 mr-1" />
              Ajustar Altura ao Pé-direito ({project.settings?.wallDefaultHeight || 2.80}m)
            </Button>
          )}
        </div>

        {/* Elevação do chão (Z) */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-300 font-medium">Elevação do Chão</span>
            <span className="text-sky-400 font-mono">{(item.position.z || 0).toFixed(2)} m</span>
          </div>
          <Slider
            min={0}
            max={2.6}
            step={0.05}
            value={[item.position.z || 0]}
            onValueChange={([val]) => updateItem({
              position: { ...item.position, z: val }
            })}
          />
        </div>

        {/* Rotação */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-300 font-medium">Rotação</span>
            <span className="text-sky-400 font-mono">{Math.round(item.rotation)}°</span>
          </div>
          <Slider
            min={0}
            max={360}
            step={5}
            value={[item.rotation]}
            onValueChange={([val]) => updateItem({ rotation: val })}
          />
          <div className="flex gap-1 pt-1">
            {[0, 90, 180, 270].map(deg => (
              <Button
                key={deg}
                variant="outline"
                size="sm"
                className="flex-1 h-7 text-[10px] bg-slate-800 border-slate-700 hover:bg-slate-700"
                onClick={() => updateItem({ rotation: deg })}
              >
                {deg}°
              </Button>
            ))}
          </div>
        </div>

        {/* Cor / Acabamento */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-slate-300">Cor de Acabamento</Label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={item.color || '#475569'}
              onChange={e => updateItem({ color: e.target.value })}
              className="h-8 w-10 bg-transparent cursor-pointer rounded border border-slate-700"
            />
            <span className="text-xs font-mono text-slate-300">{item.color}</span>
          </div>
          {/* Paleta rápida */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {['#F8FAFC', '#94A3B8', '#475569', '#1E293B', '#854D0E', '#D97706', '#15803D', '#1E3A5F', '#C25E42'].map(c => (
              <button
                key={c}
                onClick={() => updateItem({ color: c })}
                className="w-6 h-6 rounded-full border border-slate-600 hover:scale-110 transition"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>

        {/* Preço Estimado */}
        <div className="space-y-1.5 pt-2 border-t border-slate-800">
          <Label className="text-xs font-semibold text-slate-300 flex items-center gap-1">
            <DollarSign className="h-3.5 w-3.5 text-green-400" />
            Custo Estimado (R$)
          </Label>
          <Input
            type="number"
            step="10"
            className="h-8 bg-slate-800 border-slate-700 text-xs text-green-400 font-semibold"
            value={item.estimatedPrice}
            onChange={e => updateItem({ estimatedPrice: parseFloat(e.target.value) || 0 })}
          />
        </div>

        {/* Ações */}
        <div className="flex gap-2 pt-4 border-t border-slate-800 mt-auto">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 h-8 text-xs border-slate-700 bg-slate-800 hover:bg-slate-700"
            onClick={handleDuplicate}
          >
            <Copy className="h-3.5 w-3.5 mr-1" />
            Duplicar
          </Button>

          <Button
            variant="destructive"
            size="sm"
            className="h-8 text-xs px-3"
            onClick={handleDelete}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    );
  }

  // 2. PROPRIEDADES DE PAREDE
  if (selectedType === 'wall') {
    const wall = project.walls.find(w => w.id === selectedId);
    if (!wall) return null;

    const dx = wall.end.x - wall.start.x;
    const dy = wall.end.y - wall.start.y;
    const lengthM = Math.hypot(dx, dy);

    const updateWall = (partial: Partial<Wall>) => {
      onUpdateProject({
        ...project,
        walls: project.walls.map(w => w.id === selectedId ? { ...w, ...partial } : w),
      });
    };

    const handleUpdateWallLength = (newLengthM: number, overrideAnchor?: 'end' | 'start' | 'center') => {
      if (lengthM < 0.001) return;
      const validLen = Math.max(0.20, Math.min(newLengthM, 60));
      setWallLengthInput(validLen.toFixed(2));

      const ux = dx / lengthM;
      const uy = dy / lengthM;
      const effectiveAnchor = overrideAnchor || anchorMode;

      let newStart = { ...wall.start };
      let newEnd = { ...wall.end };
      const oldStart = { ...wall.start };
      const oldEnd = { ...wall.end };

      if (effectiveAnchor === 'end') {
        newEnd = {
          x: Number((wall.start.x + ux * validLen).toFixed(3)),
          y: Number((wall.start.y + uy * validLen).toFixed(3)),
        };
      } else if (effectiveAnchor === 'start') {
        newStart = {
          x: Number((wall.end.x - ux * validLen).toFixed(3)),
          y: Number((wall.end.y - uy * validLen).toFixed(3)),
        };
      } else {
        const midX = (wall.start.x + wall.end.x) / 2;
        const midY = (wall.start.y + wall.end.y) / 2;
        const half = validLen / 2;
        newStart = {
          x: Number((midX - ux * half).toFixed(3)),
          y: Number((midY - uy * half).toFixed(3)),
        };
        newEnd = {
          x: Number((midX + ux * half).toFixed(3)),
          y: Number((midY + uy * half).toFixed(3)),
        };
      }

      const snapThreshold = 0.08;
      const updatedWalls = project.walls.map(w => {
        if (w.id === wall.id) {
          return { ...w, start: newStart, end: newEnd };
        }
        if (!maintainJoints) return w;

        let wStart = { ...w.start };
        let wEnd = { ...w.end };

        if (effectiveAnchor === 'end' || effectiveAnchor === 'center') {
          if (Math.hypot(w.start.x - oldEnd.x, w.start.y - oldEnd.y) < snapThreshold) {
            wStart = { ...newEnd };
          }
          if (Math.hypot(w.end.x - oldEnd.x, w.end.y - oldEnd.y) < snapThreshold) {
            wEnd = { ...newEnd };
          }
        }
        if (effectiveAnchor === 'start' || effectiveAnchor === 'center') {
          if (Math.hypot(w.start.x - oldStart.x, w.start.y - oldStart.y) < snapThreshold) {
            wStart = { ...newStart };
          }
          if (Math.hypot(w.end.x - oldStart.x, w.end.y - oldStart.y) < snapThreshold) {
            wEnd = { ...newStart };
          }
        }
        return { ...w, start: wStart, end: wEnd };
      });

      const updatedOpenings = project.openings.map(op => {
        if (op.wallId !== wall.id) return op;
        if (op.position > validLen - 0.20) {
          return { ...op, position: Math.max(0.30, validLen - 0.40) };
        }
        return op;
      });

      let updatedRooms = project.rooms;
      if (maintainJoints) {
        updatedRooms = project.rooms.map(room => ({
          ...room,
          polygon: room.polygon.map(pt => {
            if (effectiveAnchor === 'end' || effectiveAnchor === 'center') {
              if (Math.hypot(pt.x - oldEnd.x, pt.y - oldEnd.y) < snapThreshold) return { ...newEnd };
            }
            if (effectiveAnchor === 'start' || effectiveAnchor === 'center') {
              if (Math.hypot(pt.x - oldStart.x, pt.y - oldStart.y) < snapThreshold) return { ...newStart };
            }
            return pt;
          }),
        }));
      }

      onUpdateProject({
        ...project,
        walls: updatedWalls,
        openings: updatedOpenings,
        rooms: updatedRooms,
      });
    };

    const handleUpdateHeight = (h: number) => {
      const validH = Math.max(0.5, Math.min(h, 12));
      setWallHeightInput(validH.toFixed(2));
      updateWall({ height: validH });
    };

    const handleApplyHeightToAll = (h: number) => {
      const validH = Math.max(0.5, Math.min(h, 12));
      onUpdateProject({
        ...project,
        settings: {
          ...project.settings,
          wallDefaultHeight: validH,
        },
        walls: project.walls.map(w => ({ ...w, height: validH })),
      });
      toast({
        title: 'Pé-direito Atualizado',
        description: `Altura de ${validH.toFixed(2)} m aplicada a todas as ${project.walls.length} paredes do projeto.`,
      });
    };

    const handleDeleteWall = () => {
      onUpdateProject({
        ...project,
        walls: project.walls.filter(w => w.id !== selectedId),
        openings: project.openings.filter(op => op.wallId !== selectedId),
      });
      onClose();
    };

    const isMureta = wall.isHalfWall || (wall.height !== undefined && wall.height <= 1.40);
    const currentWallHeight = wall.height || (isMureta ? 1.00 : (project.settings?.wallDefaultHeight || 2.80));

    return (
      <div className="w-full sm:w-80 md:w-84 max-w-full absolute sm:relative right-0 inset-y-0 z-30 bg-slate-900/95 backdrop-blur border-l border-slate-800 p-4 flex flex-col gap-4 text-slate-100 overflow-y-auto max-h-full shadow-2xl">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">Arquitetura</span>
            <h3 className="font-bold text-sm">{isMureta ? 'Mureta / Meia-Parede' : 'Parede'}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 0. TIPO ARQUITETÔNICO: COMPLETA vs MURETA */}
        <div className="space-y-1.5 p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/80">
          <span className="text-[11px] font-semibold text-slate-300 block">Tipo Arquitetônico</span>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                const defaultH = project.settings?.wallDefaultHeight || 2.80;
                const newH = wall.height && wall.height <= 1.40 ? defaultH : (wall.height || defaultH);
                updateWall({
                  isHalfWall: false,
                  height: newH,
                });
                setWallHeightInput(newH.toFixed(2));
              }}
              className={`py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border transition ${
                !isMureta
                  ? 'bg-sky-600 border-sky-500 text-white shadow-sm'
                  : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Parede Completa</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const newH = wall.height && wall.height > 1.40 ? 1.00 : (wall.height || 1.00);
                updateWall({
                  isHalfWall: true,
                  height: newH,
                  capFinishId: wall.capFinishId || 'granite_black',
                  capColor: wall.capColor || '#1E293B',
                  capThickness: wall.capThickness || 0.035,
                });
                setWallHeightInput(newH.toFixed(2));
              }}
              className={`py-1.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border transition ${
                isMureta
                  ? 'bg-amber-600 border-amber-500 text-white shadow-sm'
                  : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              <SeparatorHorizontal className="h-3.5 w-3.5" />
              <span>Mureta / Meia-Parede</span>
            </button>
          </div>
          {isMureta && (
            <p className="text-[10px] text-amber-300/90 pt-0.5 leading-tight">
              Ideal para vãos abertos, varandas, sacadas ou divisórias. O vão superior fica aberto até o teto.
            </p>
          )}
        </div>

        {/* 1. COMPRIMENTO DA PAREDE EDITÁVEL */}
        <div className="space-y-2 p-3 bg-slate-800/60 rounded-xl border border-slate-700/60">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
              <Ruler className="h-3.5 w-3.5 text-sky-400" />
              <span>Comprimento da Parede</span>
            </div>
            <span className="text-sky-400 font-bold font-mono text-xs">{lengthM.toFixed(2)} m</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Input
                type="number"
                step="0.05"
                min="0.2"
                max="50"
                className="h-8 bg-slate-900 border-slate-700 text-xs font-mono font-bold text-white pr-7"
                value={wallLengthInput}
                onChange={e => {
                  setWallLengthInput(e.target.value);
                  const parsed = parseFloat(e.target.value);
                  if (!isNaN(parsed) && parsed >= 0.2) {
                    handleUpdateWallLength(parsed);
                  }
                }}
              />
              <span className="absolute right-2 top-2 text-[10px] text-slate-400 font-mono">m</span>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2 text-[11px] bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300"
                onClick={() => handleUpdateWallLength(Math.max(0.2, lengthM - 0.10))}
                title="Reduzir 10 cm"
              >
                -0.1
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2 text-[11px] bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300"
                onClick={() => handleUpdateWallLength(lengthM + 0.10)}
                title="Aumentar 10 cm"
              >
                +0.1
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2 text-[11px] bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300"
                onClick={() => handleUpdateWallLength(lengthM + 0.50)}
                title="Aumentar 50 cm"
              >
                +0.5
              </Button>
            </div>
          </div>

          {/* Atalhos rápidos de comprimento */}
          <div className="flex items-center gap-1.5 pt-1">
            {[2.5, 3.0, 4.0, 5.0, 6.0].map(preset => (
              <button
                key={preset}
                onClick={() => handleUpdateWallLength(preset)}
                className={`flex-1 py-1 rounded text-[10px] font-mono border transition ${
                  Math.abs(lengthM - preset) < 0.05
                    ? 'bg-sky-600 text-white border-sky-500 font-bold'
                    : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                {preset.toFixed(1)}m
              </button>
            ))}
          </div>

          {/* Configuração de Ponto de Ajuste e Junções */}
          <div className="pt-2 border-t border-slate-700/60 space-y-1.5 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 text-[10px]">Extremidade a mover:</span>
              <div className="flex gap-1">
                <button
                  onClick={() => setAnchorMode('end')}
                  className={`px-1.5 py-0.5 rounded text-[10px] border ${
                    anchorMode === 'end'
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                  title="Ponta A fica fixa, ponta B se estende"
                >
                  Ponta B
                </button>
                <button
                  onClick={() => setAnchorMode('start')}
                  className={`px-1.5 py-0.5 rounded text-[10px] border ${
                    anchorMode === 'start'
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                  title="Ponta B fica fixa, ponta A se estende"
                >
                  Ponta A
                </button>
                <button
                  onClick={() => setAnchorMode('center')}
                  className={`px-1.5 py-0.5 rounded text-[10px] border ${
                    anchorMode === 'center'
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500 font-bold'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                  title="Expande proporcionalmente para os dois lados"
                >
                  Centro
                </button>
              </div>
            </div>

            <label className="flex items-center gap-1.5 text-slate-400 cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={maintainJoints}
                onChange={e => setMaintainJoints(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-sky-500 focus:ring-0 w-3 h-3"
              />
              <span className="text-[10px]">Manter cantos conectados unidos</span>
            </label>
          </div>
        </div>

        {/* 2. PÉ-DIREITO / ALTURA DA PAREDE OU MURETA */}
        <div className="space-y-2 p-3 bg-slate-800/60 rounded-xl border border-slate-700/60">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <ArrowUpDown className="h-3.5 w-3.5 text-emerald-400" />
              <span>{isMureta ? 'Altura da Mureta' : 'Pé-direito / Altura da Parede'}</span>
            </div>
            <span className="text-emerald-400 font-bold font-mono text-xs">{currentWallHeight.toFixed(2)} m</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Input
                type="number"
                step="0.05"
                min="0.4"
                max="12"
                className="h-8 bg-slate-900 border-slate-700 text-xs font-mono font-bold text-white pr-7"
                value={wallHeightInput}
                onChange={e => {
                  setWallHeightInput(e.target.value);
                  const parsed = parseFloat(e.target.value);
                  if (!isNaN(parsed) && parsed >= 0.4) {
                    handleUpdateHeight(parsed);
                  }
                }}
              />
              <span className="absolute right-2 top-2 text-[10px] text-slate-400 font-mono">m</span>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2 text-[11px] bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300"
                onClick={() => handleUpdateHeight(Math.max(0.4, currentWallHeight - (isMureta ? 0.05 : 0.20)))}
                title={isMureta ? "Reduzir 5 cm" : "Reduzir 20 cm"}
              >
                {isMureta ? '-0.05' : '-0.2'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2 text-[11px] bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300"
                onClick={() => handleUpdateHeight(currentWallHeight + (isMureta ? 0.05 : 0.20))}
                title={isMureta ? "Aumentar 5 cm" : "Aumentar 20 cm"}
              >
                {isMureta ? '+0.05' : '+0.2'}
              </Button>
            </div>
          </div>

          {/* Atalhos arquitetônicos de altura */}
          <div className="grid grid-cols-4 gap-1 pt-1">
            {(isMureta ? [0.80, 0.90, 1.00, 1.10] : [2.60, 2.80, 3.00, 3.20]).map(preset => (
              <button
                key={preset}
                onClick={() => handleUpdateHeight(preset)}
                className={`py-1 px-1 rounded text-[10px] font-mono border text-center transition ${
                  Math.abs(currentWallHeight - preset) < 0.03
                    ? 'bg-emerald-600 text-white border-emerald-500 font-bold'
                    : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
                }`}
                title={
                  isMureta 
                    ? (preset === 0.80 ? 'Peitoril baixo' : preset === 0.90 ? 'Guarda-corpo NBR' : preset === 1.00 ? 'Mureta varanda/sacada' : 'Balcão divisor')
                    : (preset === 2.60 ? 'Apartamento' : preset === 2.80 ? 'Residencial padrão' : preset === 3.00 ? 'Pé-direito confortável' : 'Pé-direito alto')
                }
              >
                {preset.toFixed(2)}m
              </button>
            ))}
          </div>

          {!isMureta && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleApplyHeightToAll(currentWallHeight)}
              className="w-full h-7 text-[11px] border-emerald-600/40 bg-emerald-950/30 hover:bg-emerald-900/40 text-emerald-300 font-semibold mt-1"
            >
              <CheckCheck className="h-3 w-3 mr-1" />
              Aplicar esta altura a todas as paredes
            </Button>
          )}
        </div>

        {/* PINGADEIRA / CHAPIM DO TOPO DA MURETA */}
        {isMureta && (
          <div className="space-y-2.5 p-3 bg-slate-800/60 rounded-xl border border-amber-500/30">
            <div className="flex justify-between items-center">
              <span className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                <SeparatorHorizontal className="h-3.5 w-3.5 text-amber-400" />
                <span>Pingadeira / Chapim do Topo</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">{((wall.capThickness || 0.035) * 100).toFixed(1)}cm</span>
            </div>

            <div className="space-y-1">
              <Label className="text-[11px] text-slate-300">Material do Acabamento</Label>
              <Select
                value={wall.capFinishId || 'granite_black'}
                onValueChange={(val) => {
                  let color = '#1E293B';
                  if (val === 'marble_white') color = '#FAF9F6';
                  else if (val === 'granite_black') color = '#1E293B';
                  else if (val === 'wood_freijo') color = '#9A6B3C';
                  else if (val === 'concrete') color = '#64748B';
                  else if (val === 'same_as_wall') color = wall.color || '#CBD5E1';
                  updateWall({ capFinishId: val, capColor: color });
                }}
              >
                <SelectTrigger className="h-8 bg-slate-900 border-slate-700 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800 text-slate-200">
                  <SelectItem value="granite_black">Granito Preto São Gabriel</SelectItem>
                  <SelectItem value="marble_white">Mármore Branco Carrara / Paraná</SelectItem>
                  <SelectItem value="wood_freijo">Madeira Nobre Maciça (Freijó)</SelectItem>
                  <SelectItem value="concrete">Concreto Aparente Polido</SelectItem>
                  <SelectItem value="same_as_wall">Mesma Cor da Parede</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between pt-1">
              <Label className="text-[11px] text-slate-300">Cor do Topo</Label>
              <div className="flex items-center gap-1.5">
                {['#1E293B', '#FAF9F6', '#9A6B3C', '#64748B', '#F1F5F9'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => updateWall({ capColor: c })}
                    className={`w-5 h-5 rounded-full border transition ${
                      wall.capColor === c ? 'border-sky-400 scale-110 ring-2 ring-sky-400/40' : 'border-slate-700 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. ESPESSURA */}
        <div className="space-y-1">
          <Label className="text-xs font-semibold text-slate-300">Espessura (m)</Label>
          <Select 
            value={String(wall.thickness || 0.15)} 
            onValueChange={val => updateWall({ thickness: parseFloat(val) })}
          >
            <SelectTrigger className="h-8 bg-slate-800 border-slate-700 text-xs mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-800 text-slate-200">
              <SelectItem value="0.10">10 cm (Drywall / Divisória leve)</SelectItem>
              <SelectItem value="0.15">15 cm (Alvenaria padrão)</SelectItem>
              <SelectItem value="0.20">20 cm (Parede estrutural)</SelectItem>
              <SelectItem value="0.25">25 cm (Alvenaria dupla)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 4. REVESTIMENTO */}
        <div className="space-y-1 pt-1 border-t border-slate-800">
          <Label className="text-xs font-semibold text-slate-300">Tipo de Revestimento</Label>
          <Select 
            value={wall.finishId || 'paint_white'} 
            onValueChange={val => updateWall({ finishId: val })}
          >
            <SelectTrigger className="h-8 bg-slate-800 border-slate-700 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-800 text-slate-200">
              {WALL_FINISHES_CATALOG.map(f => (
                <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 5. COR DA PAREDE */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-slate-300">Cor de Pintura</Label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={wall.color || '#F1F5F9'}
              onChange={e => updateWall({ color: e.target.value })}
              className="h-8 w-10 bg-transparent cursor-pointer rounded border border-slate-700"
            />
            <span className="text-xs font-mono text-slate-300">{wall.color || '#F1F5F9'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {POPULAR_WALL_PALETTES.map(p => (
              <button
                key={p.name}
                title={p.name}
                onClick={() => updateWall({ color: p.hex })}
                className="w-6 h-6 rounded-full border border-slate-600 hover:scale-110 transition"
                style={{ backgroundColor: p.hex }}
              />
            ))}
          </div>
        </div>

        <Button
          variant="destructive"
          size="sm"
          className="h-8 text-xs mt-auto"
          onClick={handleDeleteWall}
        >
          <Trash2 className="h-3.5 w-3.5 mr-1" />
          Excluir Parede
        </Button>
      </div>
    );
  }

  // 3. PROPRIEDADES DE CÔMODO
  if (selectedType === 'room') {
    const room = project.rooms.find(r => r.id === selectedId);
    if (!room) return null;

    const updateRoom = (partial: Partial<RoomZone>) => {
      onUpdateProject({
        ...project,
        rooms: project.rooms.map(r => r.id === selectedId ? { ...r, ...partial } : r),
      });
    };

    return (
      <div className="w-full sm:w-80 md:w-84 max-w-full absolute sm:relative right-0 inset-y-0 z-30 bg-slate-900/95 backdrop-blur border-l border-slate-800 p-4 flex flex-col gap-4 text-slate-100 overflow-y-auto max-h-full shadow-2xl">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">Ambiente</span>
            <h3 className="font-bold text-sm">{room.name}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div>
          <Label className="text-xs font-semibold text-slate-300">Nome do Cômodo</Label>
          <Input
            className="h-8 bg-slate-800 border-slate-700 text-xs mt-1"
            value={room.name}
            onChange={e => updateRoom({ name: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 p-2 bg-slate-800/60 rounded-lg text-center">
          <div>
            <span className="text-[10px] text-slate-400 block">Área Útil</span>
            <span className="text-sm font-bold text-sky-400 font-mono">{(room.areaM2 || 0).toFixed(1)} m²</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block">Perímetro</span>
            <span className="text-sm font-bold text-slate-200 font-mono">{(room.perimeterM || 0).toFixed(1)} m</span>
          </div>
        </div>

        {/* Tipo de Piso */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-slate-300">Revestimento de Piso</Label>
          <Select 
            value={room.floorFinishId || 'floor_porcelain_white'} 
            onValueChange={val => {
              const finish = FLOOR_FINISHES_CATALOG.find(f => f.id === val);
              updateRoom({ 
                floorFinishId: val,
                floorColor: finish?.color || room.floorColor 
              });
            }}
          >
            <SelectTrigger className="h-8 bg-slate-800 border-slate-700 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-800 text-slate-200">
              {FLOOR_FINISHES_CATALOG.map(f => (
                <SelectItem key={f.id} value={f.id}>
                  {f.name} (R$ {f.estimatedCostPerM2}/m²)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Cor Personalizada do Piso */}
        <div className="space-y-2 p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
          <Label className="text-xs font-semibold text-slate-300">Cor / Tonalidade do Piso</Label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={room.floorColor || '#FAF9F6'}
              onChange={e => updateRoom({ floorColor: e.target.value })}
              className="h-8 w-10 bg-transparent cursor-pointer rounded border border-slate-700"
            />
            <span className="text-xs font-mono text-slate-300">{room.floorColor || '#FAF9F6'}</span>
          </div>
          {/* Paleta rápida de pisos */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {[
              { hex: '#FAF9F6', label: 'Branco Calacatta' },
              { hex: '#E8D8C8', label: 'Travertino Navona' },
              { hex: '#D4A373', label: 'Carvalho Claro' },
              { hex: '#9A6B3C', label: 'Freijó Natural' },
              { hex: '#5C3D2E', label: 'Nogueira Escura' },
              { hex: '#94A3B8', label: 'Cinza Cimento' },
              { hex: '#64748B', label: 'Concreto Urbano' },
              { hex: '#111827', label: 'Mármore Nero' },
              { hex: '#2E7D32', label: 'Grama / Jardim' },
            ].map(p => (
              <button
                key={p.hex}
                title={p.label}
                onClick={() => updateRoom({ floorColor: p.hex })}
                className="w-5 h-5 rounded-full border border-slate-600 hover:scale-110 transition"
                style={{ backgroundColor: p.hex }}
              />
            ))}
          </div>
        </div>

        {/* Brilho do Piso (Sweet Home 3D) */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-300">Brilho do Revestimento</Label>
          <div className="grid grid-cols-3 gap-1">
            {[
              { id: 'polished', label: 'Polido (Brilho)' },
              { id: 'satin', label: 'Acetinado' },
              { id: 'matte', label: 'Fosco' },
            ].map(gloss => (
              <button
                key={gloss.id}
                type="button"
                onClick={() => updateRoom({ floorGloss: gloss.id as any })}
                className={`py-1 px-1 rounded text-[11px] font-medium border text-center transition ${
                  (room.floorGloss || 'polished') === gloss.id
                    ? 'bg-sky-600 border-sky-500 text-white font-bold'
                    : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                {gloss.label}
              </button>
            ))}
          </div>
        </div>

        {/* Teto / Forro de Gesso (Sweet Home 3D) */}
        <div className="space-y-2 p-2.5 bg-slate-800/60 rounded-xl border border-slate-700/60">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold text-slate-300">Forro de Gesso / Teto</Label>
            <input
              type="checkbox"
              id="toggle-ceiling"
              checked={room.showCeiling || false}
              onChange={e => updateRoom({ showCeiling: e.target.checked })}
              className="h-4 w-4 rounded accent-sky-500 cursor-pointer"
            />
          </div>
          {room.showCeiling && (
            <div className="flex items-center gap-2 pt-1">
              <span className="text-[11px] text-slate-400">Cor do Teto:</span>
              <input
                type="color"
                value={room.ceilingColor || '#FFFFFF'}
                onChange={e => updateRoom({ ceilingColor: e.target.value })}
                className="h-7 w-8 bg-transparent cursor-pointer rounded border border-slate-700"
              />
              <span className="text-[11px] font-mono text-slate-300">{room.ceilingColor || '#FFFFFF'}</span>
            </div>
          )}
        </div>

        {/* Botão para aplicar piso em todos os cômodos */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const updated = project.rooms.map(r => ({
              ...r,
              floorFinishId: room.floorFinishId,
              floorColor: room.floorColor,
              floorGloss: room.floorGloss,
            }));
            onUpdateProject({ ...project, rooms: updated });
            toast({
              title: 'Piso Padronizado',
              description: `O piso de ${room.name} foi aplicado a todos os ${project.rooms.length} cômodos.`,
            });
          }}
          className="w-full h-7 text-[11px] border-sky-600/40 bg-sky-950/30 text-sky-300 hover:bg-sky-900/40"
        >
          <CheckCheck className="h-3 w-3 mr-1" />
          Aplicar este piso a todos os cômodos
        </Button>

        {/* Acabamento das Paredes deste cômodo */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-slate-300">Pintura / Acabamento das Paredes</Label>
          <Select 
            value={room.wallFinishId || 'paint_white'} 
            onValueChange={val => updateRoom({ wallFinishId: val })}
          >
            <SelectTrigger className="h-8 bg-slate-800 border-slate-700 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-800 text-slate-200">
              {WALL_FINISHES_CATALOG.map(w => (
                <SelectItem key={w.id} value={w.id}>
                  {w.name} (R$ {w.estimatedCostPerM2}/m²)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="destructive"
          size="sm"
          className="h-8 text-xs mt-auto"
          onClick={() => {
            onUpdateProject({
              ...project,
              rooms: project.rooms.filter(r => r.id !== selectedId),
            });
            onClose();
          }}
        >
          <Trash2 className="h-3.5 w-3.5 mr-1" />
          Excluir Cômodo
        </Button>
      </div>
    );
  }

  // 4. PROPRIEDADES DE ABERTURA (PORTA / VIDRO / VÃO LIVRE / PASSA-PRATOS / JANELA)
  if (selectedType === 'opening') {
    const opening = project.openings.find(op => op.id === selectedId);
    if (!opening) return null;

    const updateOpening = (partial: Partial<Opening>) => {
      onUpdateProject({
        ...project,
        openings: project.openings.map(op => op.id === selectedId ? { ...op, ...partial } : op),
      });
    };

    const STONE_PRESETS = [
      { name: 'Granito Preto São Gabriel', material: 'granite', color: '#1E293B' },
      { name: 'Granito Branco Ceará', material: 'granite', color: '#E2E8F0' },
      { name: 'Granito Cinza Corumbá', material: 'granite', color: '#64748B' },
      { name: 'Granito Verde Ubatuba', material: 'granite', color: '#14532D' },
      { name: 'Mármore Branco Carrara', material: 'marble', color: '#F8FAFC' },
      { name: 'Mármore Travertino Romano', material: 'marble', color: '#FEF3C7' },
      { name: 'Mármore Nero Marquina', material: 'marble', color: '#0F172A' },
      { name: 'Mármore Bege Bahia', material: 'marble', color: '#EED9C4' },
    ];

    const FRAME_PRESETS = [
      { name: 'Preto Fosco', color: '#1E293B' },
      { name: 'Branco Neve', color: '#F8FAFC' },
      { name: 'Alumínio Anodizado', color: '#94A3B8' },
      { name: 'Dourado / Champagne', color: '#D97706' },
    ];

    const GLASS_PRESETS = [
      { name: 'Incolor Cristal', color: '#BAE6FD', opacity: 0.35 },
      { name: 'Fumê Escuro', color: '#334155', opacity: 0.50 },
      { name: 'Verde Esmeralda', color: '#A7F3D0', opacity: 0.35 },
      { name: 'Bronze Refletivo', color: '#B45309', opacity: 0.40 },
    ];

    const getOpeningTitle = () => {
      switch (opening.type) {
        case 'pass_through': return 'Passa-Pratos com Bancada';
        case 'door_glass_sliding': return 'Porta de Vidro de Correr';
        case 'opening_passage': return 'Vão Livre / Passagem Sem Porta';
        case 'window_standard': return 'Janela Padrão';
        case 'window_large': return 'Janela Ampla';
        case 'window_bathroom': return 'Janela Maxim-ar (Banheiro)';
        case 'door_double': return 'Porta Dupla';
        case 'door_sliding': return 'Porta de Correr Embutida';
        default: return 'Porta de Giro';
      }
    };

    return (
      <div className="w-full sm:w-80 md:w-84 max-w-full absolute sm:relative right-0 inset-y-0 z-30 bg-slate-900/95 backdrop-blur border-l border-slate-800 p-4 flex flex-col gap-4 text-slate-100 overflow-y-auto max-h-full shadow-2xl">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">Arquitetura</span>
            <h3 className="font-bold text-sm text-slate-100">{getOpeningTitle()}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tipo de Abertura */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-slate-300">Tipo de Abertura</Label>
          <Select 
            value={opening.type} 
            onValueChange={(val: any) => {
              if (val === 'pass_through') {
                updateOpening({
                  type: val,
                  width: opening.width || 1.20,
                  height: opening.height || 1.00,
                  elevation: 0.95,
                  countertopMaterial: opening.countertopMaterial || 'granite',
                  countertopColor: opening.countertopColor || '#1E293B',
                  countertopFinishName: opening.countertopFinishName || 'Granito Preto São Gabriel',
                  countertopDepth: opening.countertopDepth || 0.38,
                });
              } else if (val === 'door_glass_sliding') {
                updateOpening({
                  type: val,
                  width: opening.width || 1.80,
                  height: opening.height || 2.10,
                  elevation: 0,
                  frameColor: opening.frameColor || '#1E293B',
                  glassColor: opening.glassColor || '#BAE6FD',
                  glassOpacity: opening.glassOpacity || 0.35,
                });
              } else if (val === 'opening_passage') {
                updateOpening({
                  type: val,
                  width: opening.width || 0.90,
                  height: opening.height || 2.10,
                  elevation: 0,
                });
              } else if (val.startsWith('window')) {
                updateOpening({
                  type: val,
                  width: val === 'window_large' ? 2.00 : val === 'window_bathroom' ? 0.60 : 1.40,
                  height: val === 'window_bathroom' ? 0.60 : 1.20,
                  elevation: val === 'window_bathroom' ? 1.60 : 1.00,
                });
              } else {
                updateOpening({
                  type: val,
                  elevation: 0,
                });
              }
            }}
          >
            <SelectTrigger className="h-8 bg-slate-800 border-slate-700 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 border-slate-700 text-slate-100 text-xs">
              <SelectItem value="door_single">🚪 Porta de Giro (1 Folha)</SelectItem>
              <SelectItem value="door_glass_sliding">🪟 Porta de Vidro de Correr</SelectItem>
              <SelectItem value="opening_passage">🚪 Vão Livre (Sem Porta / Passagem)</SelectItem>
              <SelectItem value="pass_through">🍽️ Passa-Pratos com Bancada</SelectItem>
              <SelectItem value="door_double">🚪 Porta Dupla</SelectItem>
              <SelectItem value="door_sliding">🚪 Porta de Correr Embutida</SelectItem>
              <SelectItem value="window_standard">🪟 Janela Padrão (1.40x1.20m)</SelectItem>
              <SelectItem value="window_large">🪟 Janela Ampla (2.00x1.20m)</SelectItem>
              <SelectItem value="window_bathroom">🪟 Janela Maxim-ar / Banheiro</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Dimensões */}
        <div className="space-y-3 bg-slate-800/40 p-3 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">Medidas Arquitetônicas</span>
            <span className="text-[10px] text-sky-400 font-mono">
              {opening.width.toFixed(2)} × {opening.height.toFixed(2)}m
            </span>
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>{opening.type === 'pass_through' ? 'Comprimento do Vão' : (opening.type === 'opening_passage' ? 'Comprimento do Vão Livre' : 'Largura')}</span>
              <span className="text-white font-mono">{opening.width.toFixed(2)} m</span>
            </div>
            <Input
              type="number"
              step="0.05"
              min="0.40"
              max="20.00"
              className="h-8 bg-slate-800 border-slate-700 text-xs font-mono"
              value={opening.width}
              onChange={e => {
                const val = parseFloat(e.target.value) || 0.6;
                updateOpening({
                  width: val,
                  ...(opening.type === 'pass_through' ? { countertopLength: val } : {}),
                });
              }}
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Altura</span>
              <span className="text-white font-mono">{opening.height.toFixed(2)} m</span>
            </div>
            <Input
              type="number"
              step="0.05"
              min="0.40"
              max="3.50"
              className="h-8 bg-slate-800 border-slate-700 text-xs font-mono"
              value={opening.height}
              onChange={e => updateOpening({ height: parseFloat(e.target.value) || 1.0 })}
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Altura do Peitoril (do chão)</span>
              <span className="text-white font-mono">{opening.elevation.toFixed(2)} m</span>
            </div>
            <Input
              type="number"
              step="0.05"
              min="0.00"
              max="2.50"
              className="h-8 bg-slate-800 border-slate-700 text-xs font-mono"
              value={opening.elevation}
              onChange={e => updateOpening({ elevation: parseFloat(e.target.value) || 0 })}
            />
          </div>
        </div>

        {/* CONFIGURAÇÃO EXCLUSIVA: VÃO LIVRE / PASSAGEM ABERTA */}
        {opening.type === 'opening_passage' && (
          <div className="space-y-3 bg-gradient-to-b from-purple-950/30 to-slate-800/40 p-3 rounded-lg border border-purple-800/50">
            <div className="flex items-center justify-between text-xs font-bold text-purple-300">
              <span className="flex items-center gap-1.5">
                <Ruler className="h-3.5 w-3.5 text-purple-400" />
                <span>Comprimento do Vão Livre</span>
              </span>
              <span className="text-white font-mono font-bold">{opening.width.toFixed(2)} m</span>
            </div>

            <div className="bg-slate-900/80 p-2.5 rounded-md border border-purple-700/60 shadow-inner space-y-2">
              <span className="text-[11px] text-slate-300 font-semibold block">Ajuste Fino de Comprimento</span>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Input
                    type="number"
                    step="0.05"
                    min="0.40"
                    max="20.00"
                    className="h-8 bg-slate-800 border-purple-600/70 text-xs text-slate-100 font-bold focus:border-purple-400 pr-7 font-mono"
                    value={opening.width}
                    onChange={e => {
                      const val = parseFloat(e.target.value) || 0.40;
                      updateOpening({ width: val });
                    }}
                  />
                  <span className="absolute right-2 top-2 text-[10px] text-slate-400 font-mono">m</span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-2 text-[11px] bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300"
                    onClick={() => updateOpening({ width: Math.max(0.40, Number((opening.width - 0.10).toFixed(2))) })}
                    title="Diminuir 10 cm"
                  >
                    -0.1
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-2 text-[11px] bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300"
                    onClick={() => updateOpening({ width: Number((opening.width + 0.10).toFixed(2)) })}
                    title="Aumentar 10 cm"
                  >
                    +0.1
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-2 text-[11px] bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300"
                    onClick={() => updateOpening({ width: Number((opening.width + 0.50).toFixed(2)) })}
                    title="Aumentar 50 cm"
                  >
                    +0.5
                  </Button>
                </div>
              </div>

              {/* Atalhos rápidos de comprimento de vão livre */}
              <div className="pt-1">
                <span className="text-[10px] text-slate-400 block mb-1">Medidas Padrão de Projeto:</span>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { label: '0.80m', val: 0.80, desc: 'Porta padrão' },
                    { label: '0.90m', val: 0.90, desc: 'Acessível' },
                    { label: '1.20m', val: 1.20, desc: 'Corredor largo' },
                    { label: '1.50m', val: 1.50, desc: 'Vão duplo' },
                    { label: '2.00m', val: 2.00, desc: 'Vão amplo' },
                    { label: '2.50m', val: 2.50, desc: 'Ambiente integrado' },
                    { label: '3.00m', val: 3.00, desc: 'Salão / Varanda' },
                    { label: '4.00m', val: 4.00, desc: 'Vão livre total' },
                  ].map(preset => (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => updateOpening({ width: preset.val })}
                      className={`py-1 px-1 rounded text-[10px] font-mono border text-center transition ${
                        Math.abs(opening.width - preset.val) < 0.04
                          ? 'bg-purple-600 border-purple-400 text-white font-bold'
                          : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white'
                      }`}
                      title={preset.desc}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Altura do Vão */}
            <div className="p-2.5 bg-slate-900/80 rounded-md border border-purple-700/60 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-semibold">Altura do Vão</span>
                <span className="text-white font-mono font-bold">{opening.height.toFixed(2)} m</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => updateOpening({ height: 2.10, elevation: 0 })}
                  className={`h-7 text-[11px] ${
                    Math.abs(opening.height - 2.10) < 0.05
                      ? 'bg-purple-600 text-white border-purple-400 font-bold'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  Padrão (2.10m com verga)
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const wall = project.walls.find(w => w.id === opening.wallId);
                    const ceilingH = wall?.height || project.settings?.wallDefaultHeight || 2.80;
                    updateOpening({ height: ceilingH, elevation: 0 });
                  }}
                  className={`h-7 text-[11px] ${
                    opening.height > 2.40
                      ? 'bg-purple-600 text-white border-purple-400 font-bold'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                  title="Abre o vão até o teto completo, sem verga de alvenaria no topo"
                >
                  Até o Teto ({project.settings?.wallDefaultHeight || 2.80}m)
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* CONFIGURAÇÃO EXCLUSIVA: PASSA-PRATOS COM BANCADA DE MÁRMORE OU GRANITO */}
        {opening.type === 'pass_through' && (
          <div className="space-y-3 bg-gradient-to-b from-sky-950/30 to-slate-800/40 p-3 rounded-lg border border-sky-800/50">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Bancada de Pedra (Passa-Pratos)</span>
            </div>

            {/* Campo dedicado: Comprimento da Bancada */}
            <div className="bg-slate-900/80 p-2.5 rounded-md border border-sky-700/60 shadow-inner">
              <div className="flex justify-between text-xs text-slate-200 font-semibold mb-1">
                <span className="flex items-center gap-1.5 text-sky-400 font-bold">
                  <Ruler className="h-3.5 w-3.5" />
                  <span>Comprimento da Bancada</span>
                </span>
                <span className="text-white font-mono font-bold">
                  {(opening.countertopLength || opening.width || 1.20).toFixed(2)} m
                </span>
              </div>
              <Input
                type="number"
                step="0.05"
                min="0.40"
                max="6.00"
                className="h-8 bg-slate-800 border-sky-600/70 text-xs text-slate-100 font-medium focus:border-sky-400"
                placeholder="Ex: 1.20 m"
                value={opening.countertopLength || opening.width || 1.20}
                onChange={e => {
                  const val = parseFloat(e.target.value) || 0.6;
                  updateOpening({
                    countertopLength: val,
                    width: val,
                  });
                }}
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Extensão longitudinal da bancada de mármore/granito.
              </span>
            </div>

            {/* Material da Bancada */}
            <div>
              <Label className="text-xs text-slate-300">Material da Bancada</Label>
              <Select
                value={opening.countertopMaterial || 'granite'}
                onValueChange={(val: any) => {
                  const defaultColor = val === 'marble' ? '#F8FAFC' : val === 'wood' ? '#854D0E' : '#1E293B';
                  const defaultName = val === 'marble' ? 'Mármore Branco Carrara' : val === 'wood' ? 'Madeira Nobre' : 'Granito Preto São Gabriel';
                  updateOpening({
                    countertopMaterial: val,
                    countertopColor: defaultColor,
                    countertopFinishName: defaultName,
                  });
                }}
              >
                <SelectTrigger className="h-8 bg-slate-800 border-slate-700 text-xs mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-700 text-slate-100 text-xs">
                  <SelectItem value="granite">🪨 Granito Natural Polido</SelectItem>
                  <SelectItem value="marble">🏛️ Mármore Nobre Polido</SelectItem>
                  <SelectItem value="wood">🪵 Madeira Maciça Tratada</SelectItem>
                  <SelectItem value="concrete">🧱 Concreto Aparente / Cimento Queimado</SelectItem>
                  <SelectItem value="none">🚫 Sem Bancada (Vão Apenas)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Catálogo de Mármores e Granitos */}
            {opening.countertopMaterial !== 'none' && (
              <div className="space-y-2">
                <Label className="text-xs text-slate-300">Tipos Populares de Mármores e Granitos</Label>
                <div className="grid grid-cols-2 gap-1.5">
                  {STONE_PRESETS.map(preset => {
                    const isSelected = opening.countertopColor === preset.color || opening.countertopFinishName === preset.name;
                    return (
                      <button
                        key={preset.name}
                        onClick={() => updateOpening({
                          countertopMaterial: preset.material as any,
                          countertopColor: preset.color,
                          countertopFinishName: preset.name,
                        })}
                        className={`flex items-center gap-2 p-1.5 rounded text-[11px] text-left transition border ${
                          isSelected 
                            ? 'bg-sky-950/80 border-sky-400 text-white font-semibold' 
                            : 'bg-slate-800/80 border-slate-700 hover:border-slate-500 text-slate-300'
                        }`}
                      >
                        <span 
                          className="h-4 w-4 rounded-full shrink-0 border border-white/20 shadow-sm" 
                          style={{ backgroundColor: preset.color }} 
                        />
                        <span className="truncate">{preset.name.replace('Granito ', '').replace('Mármore ', '')}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Profundidade e Espessura da Bancada */}
            {opening.countertopMaterial !== 'none' && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Profundidade</span>
                    <span className="text-white font-mono">{(opening.countertopDepth || 0.38).toFixed(2)}m</span>
                  </div>
                  <Input
                    type="number"
                    step="0.02"
                    min="0.20"
                    max="0.80"
                    className="h-8 bg-slate-800 border-slate-700 text-xs"
                    value={opening.countertopDepth || 0.38}
                    onChange={e => updateOpening({ countertopDepth: parseFloat(e.target.value) || 0.38 })}
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                    <span>Espessura</span>
                    <span className="text-white font-mono">{Math.round((opening.countertopThickness || 0.04) * 100)}cm</span>
                  </div>
                  <Select
                    value={String(opening.countertopThickness || 0.04)}
                    onValueChange={(val) => updateOpening({ countertopThickness: parseFloat(val) })}
                  >
                    <SelectTrigger className="h-8 bg-slate-800 border-slate-700 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-900 border-slate-700 text-slate-100 text-xs">
                      <SelectItem value="0.02">2 cm</SelectItem>
                      <SelectItem value="0.03">3 cm</SelectItem>
                      <SelectItem value="0.04">4 cm (Saia)</SelectItem>
                      <SelectItem value="0.06">6 cm (Meia Esq)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Cor Personalizada da Bancada */}
            {opening.countertopMaterial !== 'none' && (
              <div>
                <Label className="text-xs text-slate-300">Cor Personalizada da Pedra</Label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="color"
                    value={opening.countertopColor || '#1E293B'}
                    onChange={e => updateOpening({ countertopColor: e.target.value })}
                    className="h-8 w-10 rounded border border-slate-700 bg-transparent cursor-pointer p-0.5"
                  />
                  <Input
                    type="text"
                    value={opening.countertopColor || '#1E293B'}
                    onChange={e => updateOpening({ countertopColor: e.target.value })}
                    className="h-8 bg-slate-800 border-slate-700 text-xs font-mono"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* CONFIGURAÇÃO EXCLUSIVA: PORTA DE VIDRO DE CORRER */}
        {opening.type === 'door_glass_sliding' && (
          <div className="space-y-3 bg-gradient-to-b from-sky-950/30 to-slate-800/40 p-3 rounded-lg border border-sky-800/50">
            <div className="flex items-center gap-1.5 text-xs font-bold text-sky-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Esquadria & Vidro (Porta de Correr)</span>
            </div>

            {/* Cor da Esquadria / Trilhos */}
            <div>
              <Label className="text-xs text-slate-300">Cor dos Trilhos e Esquadria</Label>
              <div className="grid grid-cols-2 gap-1.5 mt-1">
                {FRAME_PRESETS.map(preset => {
                  const isSelected = (opening.frameColor || '#1E293B') === preset.color;
                  return (
                    <button
                      key={preset.name}
                      onClick={() => updateOpening({ frameColor: preset.color })}
                      className={`flex items-center gap-2 p-1.5 rounded text-[11px] text-left transition border ${
                        isSelected 
                          ? 'bg-sky-950/80 border-sky-400 text-white font-semibold' 
                          : 'bg-slate-800/80 border-slate-700 hover:border-slate-500 text-slate-300'
                      }`}
                    >
                      <span 
                        className="h-3.5 w-3.5 rounded-full shrink-0 border border-white/20 shadow-sm" 
                        style={{ backgroundColor: preset.color }} 
                      />
                      <span className="truncate">{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tom do Vidro */}
            <div>
              <Label className="text-xs text-slate-300">Tom / Cor do Vidro</Label>
              <div className="grid grid-cols-2 gap-1.5 mt-1">
                {GLASS_PRESETS.map(preset => {
                  const isSelected = (opening.glassColor || '#BAE6FD') === preset.color;
                  return (
                    <button
                      key={preset.name}
                      onClick={() => updateOpening({ glassColor: preset.color, glassOpacity: preset.opacity })}
                      className={`flex items-center gap-2 p-1.5 rounded text-[11px] text-left transition border ${
                        isSelected 
                          ? 'bg-sky-950/80 border-sky-400 text-white font-semibold' 
                          : 'bg-slate-800/80 border-slate-700 hover:border-slate-500 text-slate-300'
                      }`}
                    >
                      <span 
                        className="h-3.5 w-3.5 rounded-full shrink-0 border border-white/20 shadow-sm opacity-80" 
                        style={{ backgroundColor: preset.color }} 
                      />
                      <span className="truncate">{preset.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <Button
          variant="destructive"
          size="sm"
          className="h-8 text-xs mt-auto"
          onClick={() => {
            onUpdateProject({
              ...project,
              openings: project.openings.filter(op => op.id !== selectedId),
            });
            onClose();
          }}
        >
          <Trash2 className="h-3.5 w-3.5 mr-1" />
          Excluir Abertura
        </Button>
      </div>
    );
  }

  return null;
}

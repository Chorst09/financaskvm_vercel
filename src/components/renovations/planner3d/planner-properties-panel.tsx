"use client";

import React from 'react';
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
  X 
} from 'lucide-react';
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

    return (
      <div className="w-80 bg-slate-900/95 backdrop-blur border-l border-slate-800 p-4 flex flex-col gap-4 text-slate-100 overflow-y-auto max-h-full shadow-2xl">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">Mobiliário</span>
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
    const lengthM = Math.sqrt(dx * dx + dy * dy);

    const updateWall = (partial: Partial<Wall>) => {
      onUpdateProject({
        ...project,
        walls: project.walls.map(w => w.id === selectedId ? { ...w, ...partial } : w),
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

    return (
      <div className="w-80 bg-slate-900/95 backdrop-blur border-l border-slate-800 p-4 flex flex-col gap-4 text-slate-100 overflow-y-auto max-h-full shadow-2xl">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">Arquitetura</span>
            <h3 className="font-bold text-sm">Parede</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Medidas da Parede */}
        <div className="space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Comprimento:</span>
            <span className="text-sky-400 font-bold font-mono text-sm">{lengthM.toFixed(2)} m</span>
          </div>

          <div>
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

          <div>
            <Label className="text-xs font-semibold text-slate-300">Pé-direito / Altura (m)</Label>
            <Input
              type="number"
              step="0.10"
              className="h-8 bg-slate-800 border-slate-700 text-xs mt-1"
              value={wall.height || 2.80}
              onChange={e => updateWall({ height: parseFloat(e.target.value) || 2.80 })}
            />
          </div>
        </div>

        {/* Acabamento da Parede */}
        <div className="space-y-2 pt-2 border-t border-slate-800">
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

        {/* Cor da Parede */}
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
      <div className="w-80 bg-slate-900/95 backdrop-blur border-l border-slate-800 p-4 flex flex-col gap-4 text-slate-100 overflow-y-auto max-h-full shadow-2xl">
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
            onValueChange={val => updateRoom({ floorFinishId: val })}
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

  // 4. PROPRIEDADES DE ABERTURA (PORTA / JANELA)
  if (selectedType === 'opening') {
    const opening = project.openings.find(op => op.id === selectedId);
    if (!opening) return null;

    const updateOpening = (partial: Partial<Opening>) => {
      onUpdateProject({
        ...project,
        openings: project.openings.map(op => op.id === selectedId ? { ...op, ...partial } : op),
      });
    };

    return (
      <div className="w-80 bg-slate-900/95 backdrop-blur border-l border-slate-800 p-4 flex flex-col gap-4 text-slate-100 overflow-y-auto max-h-full shadow-2xl">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">Abertura</span>
            <h3 className="font-bold text-sm">{opening.type.startsWith('window') ? 'Janela' : 'Porta'}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <Label className="text-xs font-semibold text-slate-300">Largura (m)</Label>
            <Input
              type="number"
              step="0.05"
              className="h-8 bg-slate-800 border-slate-700 text-xs mt-1"
              value={opening.width}
              onChange={e => updateOpening({ width: parseFloat(e.target.value) || 0.6 })}
            />
          </div>

          <div>
            <Label className="text-xs font-semibold text-slate-300">Altura (m)</Label>
            <Input
              type="number"
              step="0.05"
              className="h-8 bg-slate-800 border-slate-700 text-xs mt-1"
              value={opening.height}
              onChange={e => updateOpening({ height: parseFloat(e.target.value) || 1.0 })}
            />
          </div>

          <div>
            <Label className="text-xs font-semibold text-slate-300">Altura do Peitoril (m)</Label>
            <Input
              type="number"
              step="0.05"
              className="h-8 bg-slate-800 border-slate-700 text-xs mt-1"
              value={opening.elevation}
              onChange={e => updateOpening({ elevation: parseFloat(e.target.value) || 0 })}
            />
          </div>
        </div>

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

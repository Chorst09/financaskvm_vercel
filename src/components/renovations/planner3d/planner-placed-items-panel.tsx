"use client";

import React, { useState } from 'react';
import type { Renovation3DProject, PlacedFurnitureItem } from '@/lib/types-renovation-3d';
import { CATEGORY_LABELS } from '@/lib/furniture-catalog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Search, 
  Trash2, 
  Copy, 
  RotateCw, 
  X, 
  Layers, 
  DollarSign, 
  Sliders, 
  Check, 
  Edit3,
  Sofa,
  Utensils,
  Bed,
  Bath,
  Briefcase,
  Columns,
  ArrowUpRight,
  Tv,
  Lightbulb,
  Flower2,
  Sun,
  Package
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  living: Sofa,
  dining: Utensils,
  bedroom: Bed,
  kitchen: Utensils,
  bathroom: Bath,
  office: Briefcase,
  stairs: ArrowUpRight,
  structural: Columns,
  appliances: Tv,
  lighting: Lightbulb,
  decor: Flower2,
  outdoor: Sun,
};

interface PlannerPlacedItemsPanelProps {
  project: Renovation3DProject;
  selectedId: string | null;
  onSelect: (type: 'wall' | 'furniture' | 'room' | 'opening' | null, id: string | null) => void;
  onUpdateProject: (updated: Renovation3DProject) => void;
  onClose: () => void;
}

export function PlannerPlacedItemsPanel({
  project,
  selectedId,
  onSelect,
  onUpdateProject,
  onClose,
}: PlannerPlacedItemsPanelProps) {
  const [search, setSearch] = useState('');
  const [filterFloor, setFilterFloor] = useState<number | 'all'>('all');

  const activeFloor = project.activeFloorIndex || 0;

  const filteredItems = project.items.filter(item => {
    const matchesFloor = filterFloor === 'all' || (item.floorIndex ?? 0) === filterFloor;
    const matchesSearch = !search || 
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      (item.category && CATEGORY_LABELS[item.category]?.toLowerCase().includes(search.toLowerCase()));
    return matchesFloor && matchesSearch;
  });

  const totalCost = filteredItems.reduce((acc, it) => acc + (it.estimatedPrice || 0), 0);

  const handleDuplicate = (item: PlacedFurnitureItem) => {
    const cloned: PlacedFurnitureItem = {
      ...item,
      id: uuidv4(),
      position: {
        x: item.position.x + 0.35,
        y: item.position.y + 0.35,
        z: item.position.z,
      },
    };
    onUpdateProject({
      ...project,
      items: [...project.items, cloned],
    });
    onSelect('furniture', cloned.id);
  };

  const handleRotate = (item: PlacedFurnitureItem) => {
    const newRot = (item.rotation + 90) % 360;
    onUpdateProject({
      ...project,
      items: project.items.map(it => it.id === item.id ? { ...it, rotation: newRot } : it),
    });
  };

  const handleDelete = (itemId: string) => {
    onUpdateProject({
      ...project,
      items: project.items.filter(it => it.id !== itemId),
    });
    if (selectedId === itemId) {
      onSelect(null, null);
    }
  };

  return (
    <div className="w-full sm:w-88 md:w-96 max-w-full absolute sm:relative inset-y-0 left-0 bg-slate-900/95 backdrop-blur border-r border-slate-800 flex flex-col h-full text-slate-100 shadow-2xl z-30">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
            <Package className="h-3.5 w-3.5" /> Mobília do Projeto (Sweet Home 3D)
          </span>
          <h2 className="text-sm font-bold flex items-center gap-2">
            <span>Móveis Inseridos</span>
            <span className="text-xs bg-sky-950 text-sky-300 px-2 py-0.5 rounded-full border border-sky-800 font-mono font-bold">
              {project.items.length} {project.items.length === 1 ? 'item' : 'itens'}
            </span>
          </h2>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Summary Banner */}
      <div className="bg-slate-950/60 border-b border-slate-800 px-3.5 py-2 flex items-center justify-between text-xs">
        <span className="text-slate-400 flex items-center gap-1">
          <DollarSign className="h-3.5 w-3.5 text-green-400" />
          Orçamento Mobília:
        </span>
        <span className="font-bold text-green-400 font-mono">
          R$ {totalCost.toLocaleString('pt-BR')}
        </span>
      </div>

      {/* Search & Floor Filter */}
      <div className="p-2.5 border-b border-slate-800 space-y-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <Input
            placeholder="Buscar entre os móveis colocados..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 h-8 text-xs bg-slate-800/80 border-slate-700 text-slate-200"
          />
        </div>

        {/* Floor selector if multi-story sobrado */}
        <div className="flex items-center gap-1 overflow-x-auto hide-scrollbar">
          <button
            onClick={() => setFilterFloor('all')}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition ${
              filterFloor === 'all'
                ? 'bg-sky-500 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Todos os Andares ({project.items.length})
          </button>
          <button
            onClick={() => setFilterFloor(activeFloor)}
            className={`px-2 py-0.5 rounded text-[11px] font-medium transition ${
              filterFloor === activeFloor
                ? 'bg-sky-500 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Andar Atual ({project.items.filter(it => (it.floorIndex ?? 0) === activeFloor).length})
          </button>
        </div>
      </div>

      {/* Items List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {filteredItems.map(item => {
          const isSelected = selectedId === item.id;
          const CatIcon = CATEGORY_ICONS[item.category] || Package;

          return (
            <div
              key={item.id}
              onClick={() => onSelect('furniture', item.id)}
              className={`p-3 rounded-xl border transition flex flex-col gap-2 cursor-pointer shadow-sm ${
                isSelected
                  ? 'bg-sky-950/60 border-sky-500 ring-1 ring-sky-400 shadow-md'
                  : 'bg-slate-800/60 hover:bg-slate-800/90 border-slate-700/60 hover:border-slate-600'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className="w-4 h-4 rounded-full border border-slate-600 shrink-0 shadow-sm"
                    style={{ backgroundColor: item.color || '#475569' }}
                    title={`Cor: ${item.color || '#475569'}`}
                  />
                  <div className="min-w-0">
                    <h4 className={`text-xs font-bold truncate ${isSelected ? 'text-sky-300' : 'text-slate-100'}`}>
                      {item.name}
                    </h4>
                    <span className="text-[10px] text-slate-400">
                      {CATEGORY_LABELS[item.category] || item.category} • {(item.floorIndex ?? 0) === 0 ? 'Térreo' : `${item.floorIndex}º Andar`}
                    </span>
                  </div>
                </div>

                <span className="text-[10px] font-mono font-bold text-green-400 bg-green-950/50 px-1.5 py-0.5 rounded border border-green-800/40 shrink-0">
                  R$ {(item.estimatedPrice || 0).toLocaleString('pt-BR')}
                </span>
              </div>

              {/* Parametric Dimension badges (Largura x Profundidade x Altura e Elevação Z) */}
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-300 pt-1 border-t border-slate-700/40">
                <span className="bg-slate-900/80 px-1.5 py-0.5 rounded border border-slate-700/60">
                  L: {item.dimensions.width.toFixed(2)}m
                </span>
                <span className="bg-slate-900/80 px-1.5 py-0.5 rounded border border-slate-700/60">
                  P: {item.dimensions.depth.toFixed(2)}m
                </span>
                <span className="bg-slate-900/80 px-1.5 py-0.5 rounded border border-slate-700/60">
                  A: {item.dimensions.height.toFixed(2)}m
                </span>
                <span className="bg-slate-900/80 px-1.5 py-0.5 rounded border border-slate-700/60 text-sky-300">
                  Z: {(item.position.z || 0).toFixed(2)}m
                </span>
                <span className="bg-slate-900/80 px-1.5 py-0.5 rounded border border-slate-700/60 text-amber-300">
                  {Math.round(item.rotation)}°
                </span>
              </div>

              {/* Quick Actions (Editar, Girar 90°, Duplicar, Excluir) */}
              <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-slate-700/40">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelect('furniture', item.id);
                  }}
                  className={`h-6 text-[10px] px-2 border-slate-700 ${
                    isSelected ? 'bg-sky-600 text-white border-sky-500' : 'bg-slate-900/80 text-sky-400 hover:text-white'
                  }`}
                  title="Abrir painel de propriedades para editar medidas, cor e rotação"
                >
                  <Edit3 className="h-3 w-3 mr-1" />
                  Editar
                </Button>

                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRotate(item);
                    }}
                    className="h-6 w-6 p-0 text-slate-400 hover:text-sky-300 hover:bg-slate-800"
                    title="Girar 90 graus no sentido horário"
                  >
                    <RotateCw className="h-3 w-3" />
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDuplicate(item);
                    }}
                    className="h-6 w-6 p-0 text-slate-400 hover:text-emerald-300 hover:bg-slate-800"
                    title="Duplicar este móvel"
                  >
                    <Copy className="h-3 w-3" />
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(item.id);
                    }}
                    className="h-6 w-6 p-0 text-slate-400 hover:text-rose-400 hover:bg-rose-950/40"
                    title="Excluir móvel do projeto"
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredItems.length === 0 && (
          <div className="text-center py-12 text-slate-400 space-y-2">
            <Package className="h-8 w-8 mx-auto text-slate-600" />
            <p className="text-xs">
              {project.items.length === 0 
                ? 'Nenhum móvel inserido no projeto ainda. Use o Catálogo no topo para adicionar.' 
                : 'Nenhum móvel encontrado com esse filtro.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useState } from 'react';
import { FURNITURE_CATALOG, CATEGORY_LABELS } from '@/lib/furniture-catalog';
import type { FurnitureCatalogItem, PlacedFurnitureItem, FurnitureCategory } from '@/lib/types-renovation-3d';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Plus, Sparkles, X, Upload } from 'lucide-react';

interface PlannerCatalogPanelProps {
  onSelectItemToPlace: (item: PlacedFurnitureItem) => void;
  onOpenImportDrawing?: () => void;
  onClose: () => void;
  initialCategory?: string;
}

export function PlannerCatalogPanel({ 
  onSelectItemToPlace, 
  onOpenImportDrawing, 
  onClose,
  initialCategory,
}: PlannerCatalogPanelProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');

  React.useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
    }
  }, [initialCategory]);

  const categories = Object.keys(CATEGORY_LABELS);

  const filteredItems = FURNITURE_CATALOG.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
                          item.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAdd = (catItem: FurnitureCatalogItem) => {
    const placedItem: PlacedFurnitureItem = {
      id: '', // Will be assigned on placement
      catalogId: catItem.id,
      name: catItem.name,
      category: catItem.category,
      position: { x: 3.0, y: 2.0, z: catItem.defaultElevation || 0 },
      rotation: 0,
      dimensions: { ...catItem.defaultDimensions },
      color: catItem.defaultColor,
      material: catItem.material,
      estimatedPrice: catItem.estimatedPrice,
      notes: catItem.description,
    };
    onSelectItemToPlace(placedItem);
  };

  return (
    <div className="w-84 bg-slate-900/95 backdrop-blur border-r border-slate-800 flex flex-col h-full text-slate-100 shadow-2xl">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">Biblioteca 3D</span>
          <h2 className="text-sm font-bold">Catálogo de Móveis</h2>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Import Custom Drawing Button */}
      {onOpenImportDrawing && (
        <div className="p-3 border-b border-slate-800">
          <Button
            onClick={onOpenImportDrawing}
            className="w-full h-9 bg-gradient-to-r from-sky-600 via-indigo-600 to-sky-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg flex items-center justify-center gap-2"
          >
            <Sparkles className="h-4 w-4 text-amber-300" />
            Importar Desenho de Móvel
          </Button>
        </div>
      )}

      {/* Search Input */}
      <div className="p-3 border-b border-slate-800">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <Input
            placeholder="Buscar sofá, cama, geladeira..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 h-8 text-xs bg-slate-800/80 border-slate-700 text-slate-200"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="p-2 border-b border-slate-800 flex gap-1.5 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition ${
            selectedCategory === 'all'
              ? 'bg-sky-500 text-white'
              : 'bg-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          Todos
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition ${
              selectedCategory === cat
                ? 'bg-sky-500 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Item List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {filteredItems.map(item => (
          <div
            key={item.id}
            className="p-3 bg-slate-800/60 hover:bg-slate-800/90 border border-slate-700/60 rounded-xl transition flex flex-col justify-between gap-2 group"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-xs font-bold text-slate-100 group-hover:text-sky-400 transition">
                  {item.name}
                </h4>
                <span className="text-[10px] font-mono font-bold text-green-400 whitespace-nowrap">
                  R$ {item.estimatedPrice.toLocaleString('pt-BR')}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                {item.description}
              </p>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-slate-700/40">
              <span className="text-[10px] text-slate-400 font-mono">
                {item.defaultDimensions.width.toFixed(2)}x{item.defaultDimensions.depth.toFixed(2)}x{item.defaultDimensions.height.toFixed(2)}m
              </span>

              <Button
                size="sm"
                className="h-7 text-xs bg-sky-600 hover:bg-sky-500 text-white px-2.5"
                onClick={() => handleAdd(item)}
              >
                <Plus className="h-3 w-3 mr-1" />
                Adicionar
              </Button>
            </div>
          </div>
        ))}

        {filteredItems.length === 0 && (
          <div className="text-center py-8 text-xs text-slate-400">
            Nenhum móvel encontrado com esse nome.
          </div>
        )}
      </div>
    </div>
  );
}

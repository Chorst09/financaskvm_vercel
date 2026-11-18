"use client";

import React, { useState, useEffect } from 'react';
import { FURNITURE_CATALOG, CATEGORY_LABELS } from '@/lib/furniture-catalog';
import type { FurnitureCatalogItem, PlacedFurnitureItem } from '@/lib/types-renovation-3d';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { 
  Search, 
  Plus, 
  Sparkles, 
  X, 
  Check, 
  Crosshair, 
  Move,
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  LayoutGrid,
  ListTree,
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
  Layers
} from 'lucide-react';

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

interface PlannerCatalogPanelProps {
  onInsertItemDirectly?: (item: FurnitureCatalogItem) => void;
  onSelectItemToPlace: (item: PlacedFurnitureItem) => void;
  onOpenImportDrawing?: () => void;
  onClose: () => void;
  initialCategory?: string;
}

export function PlannerCatalogPanel({ 
  onInsertItemDirectly,
  onSelectItemToPlace, 
  onOpenImportDrawing, 
  onClose,
  initialCategory,
}: PlannerCatalogPanelProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [viewLayout, setViewLayout] = useState<'tree' | 'flat'>('tree');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({
    living: true,
    kitchen: true,
    bedroom: true,
  });
  const [recentlyInsertedId, setRecentlyInsertedId] = useState<string | null>(null);

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategory(initialCategory);
      setExpandedCategories(prev => ({ ...prev, [initialCategory]: true }));
    }
  }, [initialCategory]);

  const categories = Object.keys(CATEGORY_LABELS);

  // Auto-expand all categories when searching
  useEffect(() => {
    if (search.trim()) {
      const allOpen: Record<string, boolean> = {};
      categories.forEach(cat => {
        allOpen[cat] = true;
      });
      setExpandedCategories(allOpen);
    }
  }, [search]);

  const toggleCategory = (cat: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [cat]: !prev[cat],
    }));
  };

  const handleInsertDirectly = (catItem: FurnitureCatalogItem) => {
    if (onInsertItemDirectly) {
      onInsertItemDirectly(catItem);
      setRecentlyInsertedId(catItem.id);
      setTimeout(() => {
        setRecentlyInsertedId(null);
      }, 2000);
    } else {
      handleAdd(catItem);
    }
  };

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

  const filteredItems = FURNITURE_CATALOG.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
                          item.description.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="w-full sm:w-88 md:w-96 max-w-full absolute sm:relative inset-y-0 left-0 bg-slate-900/95 backdrop-blur border-r border-slate-800 flex flex-col h-full text-slate-100 shadow-2xl z-30">
      {/* Header */}
      <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
            <Layers className="h-3 w-3" /> Biblioteca Sweet Home 3D
          </span>
          <h2 className="text-sm font-bold">Catálogo de Móveis</h2>
        </div>

        <div className="flex items-center gap-1">
          {/* Toggle Tree vs Flat */}
          <div className="bg-slate-800/80 p-0.5 rounded-lg border border-slate-700/80 flex items-center">
            <button
              onClick={() => setViewLayout('tree')}
              className={`p-1 rounded text-xs transition ${
                viewLayout === 'tree' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Árvore de Categorias (Sweet Home 3D)"
            >
              <ListTree className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewLayout('flat')}
              className={`p-1 rounded text-xs transition ${
                viewLayout === 'flat' ? 'bg-sky-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Lista Rápida com Filtro"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 ml-1">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Guide Banner */}
      <div className="bg-gradient-to-r from-sky-950/60 to-indigo-950/60 border-b border-slate-800 px-3.5 py-1.5 flex items-center gap-2">
        <Sparkles className="h-3.5 w-3.5 text-sky-400 flex-shrink-0" />
        <span className="text-[11px] text-sky-200 leading-tight">
          Clique em <strong>+ Inserir</strong> ou <strong>arraste</strong> o móvel até a planta.
        </span>
      </div>

      {/* Import Custom Drawing Button */}
      {onOpenImportDrawing && (
        <div className="p-2.5 border-b border-slate-800">
          <Button
            onClick={onOpenImportDrawing}
            className="w-full h-8 bg-gradient-to-r from-sky-600 via-indigo-600 to-sky-600 hover:from-sky-500 hover:to-indigo-500 text-white font-semibold text-xs shadow flex items-center justify-center gap-2"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            Importar Desenho de Móvel
          </Button>
        </div>
      )}

      {/* Search Input */}
      <div className="p-2.5 border-b border-slate-800">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
          <Input
            placeholder="Buscar sofá, cama, geladeira, mesa..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 h-8 text-xs bg-slate-800/80 border-slate-700 text-slate-200"
          />
        </div>
      </div>

      {/* Flat View Filter Pills */}
      {viewLayout === 'flat' && (
        <div className="p-2 border-b border-slate-800 flex gap-1.5 overflow-x-auto hide-scrollbar touch-pan-x">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition ${
              selectedCategory === 'all'
                ? 'bg-sky-500 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Todos ({FURNITURE_CATALOG.length})
          </button>
          {categories.map(cat => {
            const count = FURNITURE_CATALOG.filter(it => it.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-sky-500 text-white'
                    : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {CATEGORY_LABELS[cat]} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Items Container */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* Sweet Home 3D Tree Mode (Expandable Accordions) */}
        {viewLayout === 'tree' ? (
          <div className="space-y-2">
            {categories.map(cat => {
              const catItems = FURNITURE_CATALOG.filter(item => {
                const matchesSearch = !search || 
                  item.name.toLowerCase().includes(search.toLowerCase()) ||
                  item.description.toLowerCase().includes(search.toLowerCase());
                return item.category === cat && matchesSearch;
              });

              if (catItems.length === 0 && search) return null;

              const isExpanded = !!expandedCategories[cat];
              const CatIcon = CATEGORY_ICONS[cat] || Folder;

              return (
                <div key={cat} className="border border-slate-800 rounded-xl overflow-hidden bg-slate-900/60">
                  {/* Category Header */}
                  <button
                    onClick={() => toggleCategory(cat)}
                    className="w-full px-3 py-2 bg-slate-800/60 hover:bg-slate-800 flex items-center justify-between text-left transition"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CatIcon className="h-4 w-4 text-sky-400 shrink-0" />
                      <span className="text-xs font-bold text-slate-200 truncate">
                        {CATEGORY_LABELS[cat]}
                      </span>
                      <span className="text-[10px] bg-slate-700/80 text-slate-300 px-1.5 py-0.2 rounded font-mono">
                        {catItems.length}
                      </span>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                  </button>

                  {/* Expanded Items */}
                  {isExpanded && (
                    <div className="p-2 space-y-2 bg-slate-950/40 border-t border-slate-800">
                      {catItems.map(item => (
                        <FurnitureCard
                          key={item.id}
                          item={item}
                          recentlyInsertedId={recentlyInsertedId}
                          onAdd={handleAdd}
                          onInsertDirectly={handleInsertDirectly}
                        />
                      ))}
                      {catItems.length === 0 && (
                        <div className="text-[11px] text-slate-500 text-center py-2 italic">
                          Nenhum móvel nesta categoria
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Flat Grid Mode */
          <div className="space-y-2.5">
            {filteredItems.map(item => (
              <FurnitureCard
                key={item.id}
                item={item}
                recentlyInsertedId={recentlyInsertedId}
                onAdd={handleAdd}
                onInsertDirectly={handleInsertDirectly}
              />
            ))}
            {filteredItems.length === 0 && (
              <div className="text-center py-8 text-xs text-slate-400">
                Nenhum móvel encontrado com esse nome.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Subcomponent: Furniture Item Card with drag & drop and dimensions
function FurnitureCard({
  item,
  recentlyInsertedId,
  onAdd,
  onInsertDirectly,
}: {
  item: FurnitureCatalogItem;
  recentlyInsertedId: string | null;
  onAdd: (item: FurnitureCatalogItem) => void;
  onInsertDirectly: (item: FurnitureCatalogItem) => void;
}) {
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('application/json', JSON.stringify(item));
        e.dataTransfer.effectAllowed = 'copy';
      }}
      className="p-2.5 bg-slate-800/70 hover:bg-slate-800/95 border border-slate-700/60 hover:border-sky-500/50 rounded-xl transition flex flex-col justify-between gap-2 group cursor-grab active:cursor-grabbing shadow-sm"
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <Move className="h-3 w-3 text-slate-500 group-hover:text-sky-400 shrink-0" />
            <h4 className="text-xs font-bold text-slate-100 group-hover:text-sky-400 transition truncate">
              {item.name}
            </h4>
          </div>
          <span className="text-[10px] font-mono font-bold text-green-400 whitespace-nowrap bg-green-950/40 px-1.5 py-0.5 rounded border border-green-800/40">
            R$ {item.estimatedPrice.toLocaleString('pt-BR')}
          </span>
        </div>
        <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">
          {item.description}
        </p>
      </div>

      <div className="flex items-center justify-between gap-1 pt-2 border-t border-slate-700/40">
        <span className="text-[10px] text-slate-400 font-mono">
          {item.defaultDimensions.width.toFixed(2)}x{item.defaultDimensions.depth.toFixed(2)}x{item.defaultDimensions.height.toFixed(2)}m
        </span>

        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="outline"
            title="Posicionar clicando no ponto exato da planta baixa"
            className="h-6 text-[10px] border-slate-700 hover:border-sky-500 text-slate-300 hover:text-white px-2 bg-slate-900/60"
            onClick={() => onAdd(item)}
          >
            <Crosshair className="h-3 w-3 mr-1 text-sky-400" />
            Na Planta
          </Button>

          <Button
            size="sm"
            title="Inserir agora no centro do cômodo/projeto"
            className={`h-6 text-[10px] font-bold px-2.5 transition shadow-sm ${
              recentlyInsertedId === item.id
                ? 'bg-emerald-500 text-white shadow-emerald-500/30 shadow-md'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
            onClick={() => onInsertDirectly(item)}
          >
            {recentlyInsertedId === item.id ? (
              <>
                <Check className="h-3 w-3 mr-1" />
                Inserido!
              </>
            ) : (
              <>
                <Plus className="h-3 w-3 mr-1" />
                + Inserir
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

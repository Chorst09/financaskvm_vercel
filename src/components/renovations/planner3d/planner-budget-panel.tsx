"use client";

import React, { useState } from 'react';
import type { Renovation3DProject } from '@/lib/types-renovation-3d';
import { calculateProjectMetrics } from '@/hooks/useRenovation3DProjects';
import { Button } from '@/components/ui/button';
import { 
  DollarSign, 
  Layers, 
  Paintbrush, 
  Sofa, 
  Download, 
  CheckCircle, 
  X, 
  ExternalLink 
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface PlannerBudgetPanelProps {
  project: Renovation3DProject;
  onExportToMaterials: () => { exportedCount: number };
  onClose: () => void;
}

export function PlannerBudgetPanel({
  project,
  onExportToMaterials,
  onClose,
}: PlannerBudgetPanelProps) {
  const metrics = calculateProjectMetrics(project);
  const { toast } = useToast();
  const [exported, setExported] = useState(false);

  const handleExport = () => {
    const res = onExportToMaterials();
    setExported(true);
    toast({
      title: 'Itens Exportados com Sucesso!',
      description: `${res.exportedCount} itens (pisos, tintas e móveis) foram adicionados à lista oficial de materiais da reforma.`,
    });
  };

  return (
    <div className="w-full sm:w-88 md:w-96 max-w-full absolute sm:relative inset-y-0 left-0 bg-slate-900/95 backdrop-blur border-r border-slate-800 flex flex-col h-full text-slate-100 shadow-2xl z-30">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-green-400">Orçamento Inteligente</span>
          <h2 className="text-sm font-bold">Levantamento Quantitativo</h2>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Budget Cards */}
      <div className="p-4 space-y-3 flex-1 overflow-y-auto">
        {/* Total Grand Card */}
        <div className="p-4 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/80 rounded-2xl shadow-lg">
          <span className="text-xs text-slate-400 font-medium">Orçamento Estimado do Projeto</span>
          <div className="text-2xl font-black text-green-400 font-mono mt-1">
            R$ {metrics.totalEstimatedBudget.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </div>
          <span className="text-[10px] text-slate-400 block mt-1">
            Baseado em médias reais de mercado da construção e decoração.
          </span>
        </div>

        {/* Breakdown Items */}
        <div className="space-y-2 pt-2">
          {/* 1. Pisos */}
          <div className="p-3 bg-slate-800/60 border border-slate-700/60 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-200 block">Revestimentos de Piso</span>
                <span className="text-[10px] text-slate-400">
                  {metrics.totalFloorAreaM2.toFixed(1)} m² de área
                </span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-slate-100">
              R$ {metrics.flooringTotalCost.toLocaleString('pt-BR')}
            </span>
          </div>

          {/* 2. Paredes e Pintura */}
          <div className="p-3 bg-slate-800/60 border border-slate-700/60 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <Paintbrush className="h-4 w-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-200 block">Tintas e Revestimentos</span>
                <span className="text-[10px] text-slate-400">
                  {metrics.totalWallAreaM2.toFixed(1)} m² de paredes
                </span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-slate-100">
              R$ {metrics.wallFinishTotalCost.toLocaleString('pt-BR')}
            </span>
          </div>

          {/* 3. Mobiliário & Eletros */}
          <div className="p-3 bg-slate-800/60 border border-slate-700/60 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <Sofa className="h-4 w-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-200 block">Mobiliário e Eletros</span>
                <span className="text-[10px] text-slate-400">
                  {metrics.furnitureCount} itens adicionados
                </span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-slate-100">
              R$ {metrics.furnitureTotalCost.toLocaleString('pt-BR')}
            </span>
          </div>
        </div>

        {/* List of items placed */}
        <div className="pt-3 border-t border-slate-800">
          <span className="text-xs font-semibold text-slate-300 block mb-2">Itens Inclusos no Projeto</span>
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {project.items.map(item => (
              <div key={item.id} className="text-xs flex justify-between items-center py-1 border-b border-slate-800/60">
                <span className="text-slate-300 truncate max-w-[200px]">{item.name}</span>
                <span className="text-green-400 font-mono text-[11px]">
                  R$ {item.estimatedPrice.toLocaleString('pt-BR')}
                </span>
              </div>
            ))}
            {project.items.length === 0 && (
              <div className="text-[11px] text-slate-400 text-center py-2">
                Nenhum móvel inserido ainda.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Action: Sync with Reformas Materials */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/60 space-y-2">
        <Button
          className="w-full h-10 bg-green-600 hover:bg-green-500 text-white font-semibold text-xs shadow-lg"
          onClick={handleExport}
        >
          {exported ? (
            <>
              <CheckCircle className="h-4 w-4 mr-2" />
              Sincronizado com Materiais da Reforma
            </>
          ) : (
            <>
              <Download className="h-4 w-4 mr-2" />
              Exportar para Materiais da Reforma
            </>
          )}
        </Button>
        <span className="text-[10px] text-slate-400 text-center block">
          Insere automaticamente pisos, tintas e móveis na aba de Materiais desta Reforma no FinancasZen.
        </span>
      </div>
    </div>
  );
}

"use client";

import React from 'react';
import { ROOM_TEMPLATES, RoomTemplate } from '@/lib/room-templates';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, Home, Maximize, ArrowRight } from 'lucide-react';

interface PlannerTemplatesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTemplate: (template: RoomTemplate) => void;
}

export function PlannerTemplatesDialog({
  open,
  onOpenChange,
  onSelectTemplate,
}: PlannerTemplatesDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl bg-slate-900 border-slate-800 text-slate-100">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold">Modelos Prontos de Ambientes</DialogTitle>
              <DialogDescription className="text-xs text-slate-400">
                Comece rapidamente escolhendo um layout completo de mercado pré-mobiliado ou crie do zero.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
          {ROOM_TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className="p-4 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/70 hover:border-sky-500/60 rounded-2xl transition flex flex-col justify-between gap-3 group"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-bold text-sm text-slate-100 group-hover:text-sky-400 transition">
                    {tpl.name}
                  </h4>
                  <span className="text-xs font-mono font-bold text-sky-400 px-2 py-0.5 bg-sky-500/10 rounded-full whitespace-nowrap">
                    {tpl.totalAreaM2} m²
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  {tpl.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
                <span className="text-[11px] text-slate-400">
                  {tpl.projectData.walls.length} paredes • {tpl.projectData.items.length} móveis
                </span>
                <Button
                  size="sm"
                  className="h-8 text-xs bg-sky-600 hover:bg-sky-500 text-white"
                  onClick={() => {
                    onSelectTemplate(tpl);
                    onOpenChange(false);
                  }}
                >
                  Usar Modelo
                  <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}

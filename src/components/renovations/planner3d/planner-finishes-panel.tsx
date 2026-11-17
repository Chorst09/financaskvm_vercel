"use client";

import React, { useState } from 'react';
import { 
  FLOOR_FINISHES_CATALOG, 
  WALL_FINISHES_CATALOG, 
  POPULAR_WALL_PALETTES 
} from '@/lib/materials-finishes-catalog';
import type { Renovation3DProject, FloorFinish, WallFinish } from '@/lib/types-renovation-3d';
import { Button } from '@/components/ui/button';
import { X, Check, Palette, Paintbrush, Square } from 'lucide-react';

interface PlannerFinishesPanelProps {
  project: Renovation3DProject;
  selectedId: string | null;
  onUpdateProject: (updated: Renovation3DProject) => void;
  onClose: () => void;
}

export function PlannerFinishesPanel({
  project,
  selectedId,
  onUpdateProject,
  onClose,
}: PlannerFinishesPanelProps) {
  const [tab, setTab] = useState<'floors' | 'walls' | 'palette'>('floors');

  // Apply floor finish
  const handleApplyFloor = (finish: FloorFinish) => {
    // If a room is selected, apply to that room, otherwise apply to all rooms
    const updatedRooms = project.rooms.map(room => {
      if (!selectedId || room.id === selectedId) {
        return {
          ...room,
          floorFinishId: finish.id,
        };
      }
      return room;
    });

    onUpdateProject({
      ...project,
      rooms: updatedRooms,
    });
  };

  // Apply wall finish texture
  const handleApplyWallFinish = (finish: WallFinish) => {
    const updatedWalls = project.walls.map(w => {
      if (!selectedId || w.id === selectedId) {
        return {
          ...w,
          finishId: finish.id,
          color: finish.color,
        };
      }
      return w;
    });

    onUpdateProject({
      ...project,
      walls: updatedWalls,
    });
  };

  // Apply wall paint color
  const handleApplyColor = (hex: string) => {
    const updatedWalls = project.walls.map(w => {
      if (!selectedId || w.id === selectedId) {
        return {
          ...w,
          color: hex,
        };
      }
      return w;
    });

    onUpdateProject({
      ...project,
      walls: updatedWalls,
    });
  };

  return (
    <div className="w-full sm:w-80 md:w-88 max-w-full absolute sm:relative inset-y-0 left-0 bg-slate-900/95 backdrop-blur border-r border-slate-800 flex flex-col h-full text-slate-100 shadow-2xl z-30">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">Personalização</span>
          <h2 className="text-sm font-bold">Pisos e Tintas</h2>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 p-2 border-b border-slate-800 gap-1 bg-slate-950/40">
        <button
          onClick={() => setTab('floors')}
          className={`py-1.5 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition ${
            tab === 'floors' ? 'bg-sky-500 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Square className="h-3.5 w-3.5" />
          Pisos
        </button>

        <button
          onClick={() => setTab('walls')}
          className={`py-1.5 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition ${
            tab === 'walls' ? 'bg-sky-500 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Paintbrush className="h-3.5 w-3.5" />
          Paredes
        </button>

        <button
          onClick={() => setTab('palette')}
          className={`py-1.5 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition ${
            tab === 'palette' ? 'bg-sky-500 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Palette className="h-3.5 w-3.5" />
          Cores
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* PISOS */}
        {tab === 'floors' && (
          <div className="space-y-2.5">
            <p className="text-[11px] text-slate-400">
              {selectedId ? 'Aplicando ao cômodo selecionado.' : 'Clique para aplicar a todos os cômodos.'}
            </p>
            {FLOOR_FINISHES_CATALOG.map(floor => (
              <div
                key={floor.id}
                onClick={() => handleApplyFloor(floor)}
                className="p-3 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 rounded-xl cursor-pointer transition flex items-center gap-3 group"
              >
                <div
                  className="w-10 h-10 rounded-lg border border-slate-600 flex-shrink-0 shadow-inner"
                  style={{ backgroundColor: floor.color }}
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-200 group-hover:text-sky-400 transition truncate">
                    {floor.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 line-clamp-1">{floor.description}</p>
                  <span className="text-[11px] font-mono text-green-400 font-semibold">
                    R$ {floor.estimatedCostPerM2.toFixed(2)} / m²
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* REVESTIMENTOS DE PAREDE */}
        {tab === 'walls' && (
          <div className="space-y-2.5">
            <p className="text-[11px] text-slate-400">
              {selectedId ? 'Aplicando à parede selecionada.' : 'Clique para aplicar a todas as paredes.'}
            </p>
            {WALL_FINISHES_CATALOG.map(wall => (
              <div
                key={wall.id}
                onClick={() => handleApplyWallFinish(wall)}
                className="p-3 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 rounded-xl cursor-pointer transition flex items-center gap-3 group"
              >
                <div
                  className="w-10 h-10 rounded-lg border border-slate-600 flex-shrink-0 shadow-inner"
                  style={{ backgroundColor: wall.color }}
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-200 group-hover:text-sky-400 transition truncate">
                    {wall.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 line-clamp-1">{wall.description}</p>
                  <span className="text-[11px] font-mono text-green-400 font-semibold">
                    R$ {wall.estimatedCostPerM2.toFixed(2)} / m²
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PALETA DE TINTAS */}
        {tab === 'palette' && (
          <div className="space-y-4">
            <p className="text-[11px] text-slate-400">
              Cores populares de tintas para interiores:
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              {POPULAR_WALL_PALETTES.map(p => (
                <button
                  key={p.name}
                  onClick={() => handleApplyColor(p.hex)}
                  className="p-2.5 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/60 rounded-xl flex items-center gap-2.5 text-left transition group"
                >
                  <div
                    className="w-7 h-7 rounded-full border border-slate-600 flex-shrink-0"
                    style={{ backgroundColor: p.hex }}
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-200 block group-hover:text-sky-400 transition">
                      {p.name}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{p.hex}</span>
                  </div>
                </button>
              ))}
            </div>

            {/* Custom Color Picker */}
            <div className="pt-3 border-t border-slate-800">
              <span className="text-xs font-semibold text-slate-300 block mb-2">Cor Personalizada</span>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  defaultValue="#F1F5F9"
                  onChange={e => handleApplyColor(e.target.value)}
                  className="w-12 h-10 bg-transparent rounded cursor-pointer border border-slate-700"
                />
                <span className="text-xs text-slate-400">Selecione qualquer tom no círculo cromático</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

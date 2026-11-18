"use client";

import React, { useState } from 'react';
import { 
  FLOOR_FINISHES_CATALOG, 
  WALL_FINISHES_CATALOG, 
  POPULAR_WALL_PALETTES 
} from '@/lib/materials-finishes-catalog';
import type { Renovation3DProject, FloorFinish, WallFinish } from '@/lib/types-renovation-3d';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Check, Palette, Paintbrush, Square, Sliders, Layers } from 'lucide-react';

interface PlannerFinishesPanelProps {
  project: Renovation3DProject;
  selectedId: string | null;
  onSelect?: (type: 'wall' | 'furniture' | 'room' | 'opening' | null, id: string | null) => void;
  onUpdateProject: (updated: Renovation3DProject) => void;
  onClose: () => void;
}

export function PlannerFinishesPanel({
  project,
  selectedId,
  onSelect,
  onUpdateProject,
  onClose,
}: PlannerFinishesPanelProps) {
  const [tab, setTab] = useState<'floors' | 'walls' | 'palette'>('floors');
  const [targetRoomId, setTargetRoomId] = useState<string>(selectedId && project.rooms.some(r => r.id === selectedId) ? selectedId : 'all');
  const [targetWallId, setTargetWallId] = useState<string>(selectedId && project.walls.some(w => w.id === selectedId) ? selectedId : 'all');

  const activeFloor = project.activeFloorIndex || 0;
  const floorRooms = project.rooms.filter(r => (r.floorIndex ?? 0) === activeFloor);
  const floorWalls = project.walls.filter(w => (w.floorIndex ?? 0) === activeFloor);

  // Apply floor finish
  const handleApplyFloor = (finish: FloorFinish) => {
    const effectiveRoomId = targetRoomId === 'all' ? null : targetRoomId;
    const updatedRooms = project.rooms.map(room => {
      if (!effectiveRoomId || room.id === effectiveRoomId) {
        return {
          ...room,
          floorFinishId: finish.id,
          floorColor: finish.color,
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
    const effectiveWallId = targetWallId === 'all' ? null : targetWallId;
    const updatedWalls = project.walls.map(w => {
      if (!effectiveWallId || w.id === effectiveWallId) {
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
    const effectiveWallId = targetWallId === 'all' ? null : targetWallId;
    const updatedWalls = project.walls.map(w => {
      if (!effectiveWallId || w.id === effectiveWallId) {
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

  const selectedRoomObj = project.rooms.find(r => r.id === targetRoomId);
  const selectedWallObj = project.walls.find(w => w.id === targetWallId);

  return (
    <div className="w-full sm:w-80 md:w-88 max-w-full absolute sm:relative inset-y-0 left-0 bg-slate-900/95 backdrop-blur border-r border-slate-800 flex flex-col h-full text-slate-100 shadow-2xl z-30">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-sky-400">Sweet Home 3D</span>
          <h2 className="text-sm font-bold">Pisos, Paredes & Cores</h2>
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
          Pisos ({project.rooms.length})
        </button>

        <button
          onClick={() => setTab('walls')}
          className={`py-1.5 px-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition ${
            tab === 'walls' ? 'bg-sky-500 text-white shadow' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Paintbrush className="h-3.5 w-3.5" />
          Paredes ({project.walls.length})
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

      {/* Target Selector Dropdowns */}
      <div className="p-2.5 bg-slate-950/60 border-b border-slate-800/80">
        {tab === 'floors' && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-300">
              <span>Aplicar revestimento em:</span>
              {selectedRoomObj && onSelect && (
                <button
                  onClick={() => {
                    onSelect('room', selectedRoomObj.id);
                  }}
                  className="text-sky-400 hover:text-sky-300 text-[10px] flex items-center gap-1"
                >
                  <Sliders className="h-3 w-3" />
                  Editar Cômodo
                </button>
              )}
            </div>
            <Select
              value={targetRoomId}
              onValueChange={(val) => {
                setTargetRoomId(val);
                if (val !== 'all' && onSelect) {
                  onSelect('room', val);
                }
              }}
            >
              <SelectTrigger className="h-8 bg-slate-900 border-slate-700 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-800 text-slate-100 max-h-56">
                <SelectItem value="all">🌐 Todos os Cômodos ({floorRooms.length})</SelectItem>
                {floorRooms.map(r => (
                  <SelectItem key={r.id} value={r.id}>
                    📍 {r.name} ({(r.areaM2 || 0).toFixed(1)} m²)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {(tab === 'walls' || tab === 'palette') && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-medium text-slate-300">
              <span>Aplicar em qual parede:</span>
              {selectedWallObj && onSelect && (
                <button
                  onClick={() => {
                    onSelect('wall', selectedWallObj.id);
                  }}
                  className="text-sky-400 hover:text-sky-300 text-[10px] flex items-center gap-1"
                >
                  <Sliders className="h-3 w-3" />
                  Editar Parede
                </button>
              )}
            </div>
            <Select
              value={targetWallId}
              onValueChange={(val) => {
                setTargetWallId(val);
                if (val !== 'all' && onSelect) {
                  onSelect('wall', val);
                }
              }}
            >
              <SelectTrigger className="h-8 bg-slate-900 border-slate-700 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-slate-800 text-slate-100 max-h-56">
                <SelectItem value="all">🌐 Todas as Paredes ({floorWalls.length})</SelectItem>
                {floorWalls.map((w, idx) => {
                  const len = Math.hypot(w.end.x - w.start.x, w.end.y - w.start.y);
                  const isMureta = w.isHalfWall || (w.height !== undefined && w.height <= 1.40);
                  return (
                    <SelectItem key={w.id} value={w.id}>
                      🧱 Parede #{idx + 1} ({len.toFixed(2)}m · {isMureta ? 'Mureta 1m' : `${(w.height || 2.80).toFixed(2)}m`})
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {/* PISOS */}
        {tab === 'floors' && (
          <div className="space-y-2.5">
            <p className="text-[11px] text-slate-400">
              {targetRoomId !== 'all' 
                ? `Aplicando ao cômodo: "${selectedRoomObj?.name || 'Selecionado'}"` 
                : 'Clique para aplicar a todos os cômodos do projeto.'}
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
              {targetWallId !== 'all' 
                ? 'Aplicando à parede selecionada.' 
                : 'Clique para aplicar a todas as paredes do projeto.'}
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

"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import type { 
  Renovation3DProject, 
  ProjectMetrics, 
  Project3DType,
  Wall, 
  Opening, 
  PlacedFurnitureItem,
  RoomZone 
} from '@/lib/types-renovation-3d';
import { FLOOR_FINISHES_CATALOG, WALL_FINISHES_CATALOG } from '@/lib/materials-finishes-catalog';
import { ROOM_TEMPLATES } from '@/lib/room-templates';
import useLocalStorage from './use-local-storage';
import { useMaterials } from './useMaterials';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'financasZenRenovation3DProjects';
const EMPTY_PROJECTS: Renovation3DProject[] = [];

export function calculateProjectMetrics(project: Renovation3DProject): ProjectMetrics {
  // 1. Área e perímetro dos cômodos
  let totalFloorAreaM2 = 0;
  let totalPerimeterM = 0;
  let flooringTotalCost = 0;
  let wallFinishTotalCost = 0;

  project.rooms.forEach(room => {
    totalFloorAreaM2 += room.areaM2 || 0;
    totalPerimeterM += room.perimeterM || 0;

    const floorFinish = FLOOR_FINISHES_CATALOG.find(f => f.id === room.floorFinishId);
    const floorCost = (floorFinish ? floorFinish.estimatedCostPerM2 : 80) * (room.areaM2 || 0);
    flooringTotalCost += floorCost;

    const wallFinish = WALL_FINISHES_CATALOG.find(w => w.id === room.wallFinishId);
    const wallCostM2 = wallFinish ? wallFinish.estimatedCostPerM2 : 18;
    // Aproximação da área de parede do cômodo: perímetro * pé-direito (2.8m)
    const roomWallArea = (room.perimeterM || 0) * (project.settings?.wallDefaultHeight || 2.80);
    wallFinishTotalCost += roomWallArea * wallCostM2;
  });

  // 2. Área total de paredes a partir das paredes cadastradas
  let totalWallAreaM2 = 0;
  project.walls.forEach(wall => {
    const dx = wall.end.x - wall.start.x;
    const dy = wall.end.y - wall.start.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    // Cada parede tem 2 lados (interno/externo)
    totalWallAreaM2 += length * (wall.height || 2.80) * 2;
  });

  // Subtrair vãos de portas e janelas
  project.openings.forEach(op => {
    const area = op.width * op.height * 2; // dos dois lados
    totalWallAreaM2 = Math.max(0, totalWallAreaM2 - area);
  });

  // 3. Custos de móveis e itens
  let furnitureTotalCost = 0;
  project.items.forEach(item => {
    furnitureTotalCost += item.estimatedPrice || 0;
  });

  const totalEstimatedBudget = flooringTotalCost + wallFinishTotalCost + furnitureTotalCost;

  return {
    totalFloorAreaM2: Math.round(totalFloorAreaM2 * 100) / 100,
    totalWallAreaM2: Math.round(totalWallAreaM2 * 100) / 100,
    totalPerimeterM: Math.round(totalPerimeterM * 100) / 100,
    furnitureCount: project.items.length,
    furnitureTotalCost: Math.round(furnitureTotalCost),
    flooringTotalCost: Math.round(flooringTotalCost),
    wallFinishTotalCost: Math.round(wallFinishTotalCost),
    totalEstimatedBudget: Math.round(totalEstimatedBudget),
  };
}

export function getInitialSobradoTriplexFundos(): Renovation3DProject {
  const tpl = ROOM_TEMPLATES.find(t => t.id === 'template_sobrado_triplex') || ROOM_TEMPLATES[0];
  const now = new Date().toISOString();
  return {
    id: 'proj-sobrado-triplex-fundos-15x40',
    renovationId: undefined,
    projectType: 'architecture',
    name: 'Sobrado Triplex dos Fundos (Terreno 15x40m - Planta em L)',
    description: tpl.description,
    walls: JSON.parse(JSON.stringify(tpl.projectData.walls)),
    openings: JSON.parse(JSON.stringify(tpl.projectData.openings)),
    rooms: JSON.parse(JSON.stringify(tpl.projectData.rooms)),
    items: JSON.parse(JSON.stringify(tpl.projectData.items)),
    panoramaPoints: JSON.parse(JSON.stringify(tpl.projectData.panoramaPoints)),
    settings: JSON.parse(JSON.stringify(tpl.projectData.settings)),
    floors: tpl.projectData.floors ? JSON.parse(JSON.stringify(tpl.projectData.floors)) : undefined,
    activeFloorIndex: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function useRenovation3DProjects(renovationId?: string) {
  const [storedProjects, setStoredProjects, isReady] = useLocalStorage<Renovation3DProject[]>(
    STORAGE_KEY,
    EMPTY_PROJECTS
  );

  const { addMaterial } = useMaterials();

  const safeProjects = useMemo(() => {
    const list = Array.isArray(storedProjects) ? storedProjects : [];
    const hasTriplex = list.some(p => p.id === 'proj-sobrado-triplex-fundos-15x40' || p.name.includes('Sobrado Triplex dos Fundos'));
    if (!hasTriplex) {
      return [getInitialSobradoTriplexFundos(), ...list];
    }
    return list;
  }, [storedProjects]);

  const projectsForRenovation = useMemo(() => {
    if (!renovationId) return safeProjects;
    return safeProjects.filter(p => p.renovationId === renovationId);
  }, [safeProjects, renovationId]);

  const getProjectById = useCallback((id: string): Renovation3DProject | undefined => {
    return safeProjects.find(p => p.id === id);
  }, [safeProjects]);

  const saveProject = useCallback((project: Renovation3DProject) => {
    const now = new Date().toISOString();
    const updated = {
      ...project,
      updatedAt: now,
    };

    setStoredProjects(prev => {
      const list = Array.isArray(prev) ? prev : [];
      const exists = list.some(p => p.id === project.id);
      if (exists) {
        return list.map(p => p.id === project.id ? updated : p);
      }
      return [...list, updated];
    });

    return updated;
  }, [setStoredProjects]);

  const createProjectFromTemplate = useCallback((
    targetRenovationId?: string, 
    templateId: string = 'template_studio_modern', 
    customName?: string,
    projectType: Project3DType = 'interior_design'
  ): Renovation3DProject => {
    const template = ROOM_TEMPLATES.find(t => t.id === templateId) || ROOM_TEMPLATES[0];
    const now = new Date().toISOString();
    const newProject: Renovation3DProject = {
      id: uuidv4(),
      renovationId: targetRenovationId || undefined,
      projectType,
      name: customName || template.name,
      description: template.description,
      walls: JSON.parse(JSON.stringify(template.projectData.walls)),
      openings: JSON.parse(JSON.stringify(template.projectData.openings)),
      rooms: JSON.parse(JSON.stringify(template.projectData.rooms)),
      items: JSON.parse(JSON.stringify(template.projectData.items)),
      panoramaPoints: JSON.parse(JSON.stringify(template.projectData.panoramaPoints)),
      settings: JSON.parse(JSON.stringify(template.projectData.settings)),
      floors: template.projectData.floors ? JSON.parse(JSON.stringify(template.projectData.floors)) : undefined,
      activeFloorIndex: template.projectData.activeFloorIndex ?? 0,
      createdAt: now,
      updatedAt: now,
    };

    setStoredProjects(prev => [...prev, newProject]);
    return newProject;
  }, [setStoredProjects]);

  const createEmptyProject = useCallback((
    targetRenovationId?: string, 
    name: string = 'Novo Projeto 3D',
    projectType: Project3DType = 'interior_design'
  ): Renovation3DProject => {
    const now = new Date().toISOString();
    const newProject: Renovation3DProject = {
      id: uuidv4(),
      renovationId: targetRenovationId || undefined,
      projectType,
      name,
      description: 'Projeto arquitetônico de interiores 3D e 360°',
      walls: [
        { id: uuidv4(), start: { x: 0, y: 0 }, end: { x: 6.0, y: 0 }, thickness: 0.15, height: 2.80, color: '#F1F5F9', finishId: 'paint_white' },
        { id: uuidv4(), start: { x: 6.0, y: 0 }, end: { x: 6.0, y: 4.5 }, thickness: 0.15, height: 2.80, color: '#F1F5F9', finishId: 'paint_white' },
        { id: uuidv4(), start: { x: 6.0, y: 4.5 }, end: { x: 0, y: 4.5 }, thickness: 0.15, height: 2.80, color: '#F1F5F9', finishId: 'paint_white' },
        { id: uuidv4(), start: { x: 0, y: 4.5 }, end: { x: 0, y: 0 }, thickness: 0.15, height: 2.80, color: '#F1F5F9', finishId: 'paint_white' },
      ],
      openings: [
        { id: uuidv4(), wallId: 'w1', type: 'door_single', position: 1.0, width: 0.80, height: 2.10, elevation: 0 },
        { id: uuidv4(), wallId: 'w2', type: 'window_standard', position: 2.2, width: 1.60, height: 1.20, elevation: 1.00 },
      ],
      rooms: [
        {
          id: uuidv4(),
          name: 'Ambiente Principal',
          polygon: [{ x: 0, y: 0 }, { x: 6.0, y: 0 }, { x: 6.0, y: 4.5 }, { x: 0, y: 4.5 }],
          floorFinishId: 'floor_porcelain_white',
          wallFinishId: 'paint_white',
          wallColor: '#F8FAFC',
          areaM2: 27.0,
          perimeterM: 21.0,
        },
      ],
      items: [],
      panoramaPoints: [
        { id: uuidv4(), name: 'Centro da Sala', position: { x: 3.0, y: 2.25 }, height: 1.60 },
      ],
      settings: {
        wallDefaultHeight: 2.80,
        wallDefaultThickness: 0.15,
        gridSize: 0.50,
        snapToGrid: true,
        showDimensions: true,
        ceilingCutout: true,
      },
      createdAt: now,
      updatedAt: now,
    };

    setStoredProjects(prev => [...prev, newProject]);
    return newProject;
  }, [setStoredProjects]);

  const deleteProject = useCallback((projectId: string) => {
    setStoredProjects(prev => prev.filter(p => p.id !== projectId));
  }, [setStoredProjects]);

  const duplicateProject = useCallback((project: Renovation3DProject): Renovation3DProject => {
    const now = new Date().toISOString();
    const cloned: Renovation3DProject = {
      ...JSON.parse(JSON.stringify(project)),
      id: uuidv4(),
      name: `${project.name} (Cópia)`,
      createdAt: now,
      updatedAt: now,
    };

    setStoredProjects(prev => [...prev, cloned]);
    return cloned;
  }, [setStoredProjects]);

  const exportProjectToRenovationMaterials = useCallback((project: Renovation3DProject) => {
    const targetRenovationId = project.renovationId;
    if (!targetRenovationId) return { exportedCount: 0 };

    let count = 0;

    // 1. Exportar Pisos dos cômodos
    project.rooms.forEach(room => {
      if (room.areaM2 > 0) {
        const floorFinish = FLOOR_FINISHES_CATALOG.find(f => f.id === room.floorFinishId);
        const name = `Piso: ${floorFinish?.name || 'Revestimento de Piso'} (${room.name})`;
        const unitPrice = floorFinish?.estimatedCostPerM2 || 85;
        // Margem de corte de 10%
        const quantity = Math.ceil(room.areaM2 * 1.10);

        addMaterial({
          renovationId: targetRenovationId,
          name,
          quantity,
          unit: 'm²',
          unitPrice,
          isPurchased: false,
          isAllocated: false,
        });
        count++;
      }
    });

    // 2. Exportar Tintas de Parede
    project.rooms.forEach(room => {
      const wallFinish = WALL_FINISHES_CATALOG.find(w => w.id === room.wallFinishId);
      const wallArea = (room.perimeterM || 0) * (project.settings?.wallDefaultHeight || 2.80);
      if (wallArea > 0) {
        // 1 lata de 18L rende aprox 100m² com 2 demãos
        const cansCount = Math.max(1, Math.ceil(wallArea / 100));
        const unitPrice = 380; // Preço médio lata 18L premium

        addMaterial({
          renovationId: targetRenovationId,
          name: `Tinta: ${wallFinish?.name || 'Pintura'} (${room.name})`,
          quantity: cansCount,
          unit: 'Lata 18L',
          unitPrice,
          isPurchased: false,
          isAllocated: false,
        });
        count++;
      }
    });

    // 3. Exportar Móveis & Eletrodomésticos
    project.items.forEach(item => {
      addMaterial({
        renovationId: targetRenovationId,
        name: `Móvel: ${item.name}`,
        quantity: 1,
        unit: 'un',
        unitPrice: item.estimatedPrice || 0,
        isPurchased: false,
        isAllocated: false,
      });
      count++;
    });

    return { exportedCount: count };
  }, [addMaterial]);

  return {
    isReady,
    projects: projectsForRenovation,
    allProjects: safeProjects,
    getProjectById,
    saveProject,
    createProjectFromTemplate,
    createEmptyProject,
    deleteProject,
    duplicateProject,
    exportProjectToRenovationMaterials,
  };
}

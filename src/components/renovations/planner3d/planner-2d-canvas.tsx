"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { ZoomIn, ZoomOut, Maximize2, Ruler, Compass, Eye } from 'lucide-react';
import type { 
  Renovation3DProject, 
  Wall, 
  PlacedFurnitureItem, 
  Opening, 
  RoomZone, 
  Point2D, 
  ToolMode 
} from '@/lib/types-renovation-3d';
import { v4 as uuidv4 } from 'uuid';

interface Planner2DCanvasProps {
  project: Renovation3DProject;
  toolMode: ToolMode;
  selectedId: string | null;
  onSelect: (type: 'wall' | 'furniture' | 'room' | 'opening' | null, id: string | null) => void;
  onUpdateProject: (updated: Renovation3DProject) => void;
  activeItemToPlace?: PlacedFurnitureItem | null;
  onItemPlaced?: () => void;
  isSplitView?: boolean;
}

export function Planner2DCanvas({
  project,
  toolMode,
  selectedId,
  onSelect,
  onUpdateProject,
  activeItemToPlace,
  onItemPlaced,
  isSplitView = false,
}: Planner2DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Pan and Zoom
  const [zoom, setZoom] = useState<number>(65); // Pixels per meter
  const [offset, setOffset] = useState<Point2D>({ x: 120, y: 120 });
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<Point2D>({ x: 0, y: 0 });

  // Sweet Home 3D: Arrastar Visitante Virtual na planta 2D
  const [isDraggingVisitor, setIsDraggingVisitor] = useState<boolean>(false);

  // Wall drawing state
  const [wallStartPoint, setWallStartPoint] = useState<Point2D | null>(null);
  const [cursorMeters, setCursorMeters] = useState<Point2D>({ x: 0, y: 0 });

  // Rect room drawing state
  const [rectStartPoint, setRectStartPoint] = useState<Point2D | null>(null);

  // Dragging placed item
  const [isDraggingItem, setIsDraggingItem] = useState<boolean>(false);
  const [dragItemOffset, setDragItemOffset] = useState<Point2D>({ x: 0, y: 0 });

  // Dragging wall vertex (ponta A ou B) para redimensionar comprimento interativamente
  const [draggingWallVertex, setDraggingWallVertex] = useState<{ wallId: string; vertex: 'start' | 'end' } | null>(null);

  // Dragging whole room (polygon, perimeter walls and enclosed items)
  const [draggingRoom, setDraggingRoom] = useState<{
    roomId: string;
    startPos: Point2D;
    initialPolygon: Point2D[];
    initialWalls: { id: string; start: Point2D; end: Point2D }[];
    initialItems: { id: string; pos: Point2D }[];
  } | null>(null);

  // Dragging whole wall
  const [draggingWall, setDraggingWall] = useState<{
    wallId: string;
    startPos: Point2D;
    initialStart: Point2D;
    initialEnd: Point2D;
  } | null>(null);

  // Convert screen coordinates to meters
  const screenToMeters = useCallback((screenX: number, screenY: number): Point2D => {
    return {
      x: (screenX - offset.x) / zoom,
      y: (screenY - offset.y) / zoom,
    };
  }, [offset, zoom]);

  // Convert meters to screen coordinates
  const metersToScreen = useCallback((mx: number, my: number): Point2D => {
    return {
      x: mx * zoom + offset.x,
      y: my * zoom + offset.y,
    };
  }, [offset, zoom]);

  // Snap to grid
  const snap = useCallback((val: number, step: number = 0.10): number => {
    if (!project.settings?.snapToGrid) return val;
    return Math.round(val / step) * step;
  }, [project.settings?.snapToGrid]);

  // Centralizar visualização da planta no centro da tela
  const handleCenterView = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.width || 800;
    const height = canvas.height || 600;

    const activeFloor = project.activeFloorIndex || 0;
    const currentWalls = project.walls.filter(w => (w.floorIndex ?? 0) === activeFloor);
    const currentRooms = project.rooms.filter(r => (r.floorIndex ?? 0) === activeFloor);
    const currentItems = project.items.filter(it => (it.floorIndex ?? 0) === activeFloor);

    const allPoints: Point2D[] = [];
    currentWalls.forEach(w => {
      allPoints.push(w.start, w.end);
    });
    currentRooms.forEach(r => {
      if (r.polygon) allPoints.push(...r.polygon);
    });
    currentItems.forEach(it => {
      allPoints.push({ x: it.position.x, y: it.position.y });
    });

    if (allPoints.length === 0) {
      setZoom(65);
      setOffset({ x: width / 2 - 150, y: height / 2 - 150 });
      return;
    }

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    allPoints.forEach(p => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });

    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;
    const spanX = Math.max(maxX - minX, 4);
    const spanY = Math.max(maxY - minY, 4);

    const targetZoom = Math.min((width * 0.70) / spanX, (height * 0.70) / spanY);
    const clampedZoom = Math.max(25, Math.min(targetZoom, 110));

    setZoom(clampedZoom);
    setOffset({
      x: width / 2 - midX * clampedZoom,
      y: height / 2 - midY * clampedZoom,
    });
  }, [project.activeFloorIndex, project.walls, project.rooms, project.items]);

  const handleZoomIn = () => {
    const canvas = canvasRef.current;
    const width = canvas?.width || 800;
    const height = canvas?.height || 600;
    const newZoom = Math.min(zoom * 1.25, 250);
    setOffset({
      x: width / 2 - (width / 2 - offset.x) * (newZoom / zoom),
      y: height / 2 - (height / 2 - offset.y) * (newZoom / zoom),
    });
    setZoom(newZoom);
  };

  const handleZoomOut = () => {
    const canvas = canvasRef.current;
    const width = canvas?.width || 800;
    const height = canvas?.height || 600;
    const newZoom = Math.max(zoom * 0.80, 20);
    setOffset({
      x: width / 2 - (width / 2 - offset.x) * (newZoom / zoom),
      y: height / 2 - (height / 2 - offset.y) * (newZoom / zoom),
    });
    setZoom(newZoom);
  };

  const handleToggleDimensions = () => {
    const current = project.settings?.showDimensions !== false;
    onUpdateProject({
      ...project,
      settings: {
        ...project.settings,
        showDimensions: !current,
      },
    });
  };

  const getCursorClass = () => {
    if (isPanning) return 'cursor-grabbing';
    if (toolMode === 'pan') return 'cursor-grab';
    if (isDraggingVisitor || draggingWallVertex || draggingWall || draggingRoom || isDraggingItem) return 'cursor-move';
    if (
      toolMode === 'wall' || 
      toolMode === 'mureta' || 
      toolMode === 'room_rect' || 
      toolMode === 'door' || 
      toolMode === 'door_glass' || 
      toolMode === 'passage' || 
      toolMode === 'pass_through' || 
      toolMode === 'window'
    ) return 'cursor-crosshair';
    return 'cursor-default';
  };

  // Redraw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Handle high DPI
    const width = canvas.parentElement?.clientWidth || 800;
    const height = canvas.parentElement?.clientHeight || 600;
    canvas.width = width;
    canvas.height = height;

    // Clear background
    ctx.fillStyle = '#0F172A'; // Dark slate background matching FinancasZen
    ctx.fillRect(0, 0, width, height);

    // Contexto de Pavimento Ativo (Sobrado)
    const activeFloor = project.activeFloorIndex || 0;
    const ghostLowerFloor = project.settings?.ghostLowerFloor !== false;

    const currentWalls = project.walls.filter(w => (w.floorIndex ?? 0) === activeFloor);
    const currentRooms = project.rooms.filter(r => (r.floorIndex ?? 0) === activeFloor);
    const currentOpenings = project.openings.filter(op => (op.floorIndex ?? 0) === activeFloor);
    const currentItems = project.items.filter(it => (it.floorIndex ?? 0) === activeFloor);

    // 1. Draw Architectural Grid
    const gridSizeMeters = project.settings?.gridSize || 0.50;
    const gridPixels = gridSizeMeters * zoom;

    ctx.lineWidth = 1;
    // Sub-grid (0.5m)
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.4)';
    const startX = offset.x % gridPixels;
    const startY = offset.y % gridPixels;

    ctx.beginPath();
    for (let x = startX; x < width; x += gridPixels) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = startY; y < height; y += gridPixels) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Major grid (1m)
    const majorGridPixels = 1.0 * zoom;
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.6)';
    ctx.beginPath();
    const startMajorX = offset.x % majorGridPixels;
    const startMajorY = offset.y % majorGridPixels;
    for (let x = startMajorX; x < width; x += majorGridPixels) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = startMajorY; y < height; y += majorGridPixels) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Origin crosshair (0,0)
    const origin = metersToScreen(0, 0);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(origin.x - 12, origin.y);
    ctx.lineTo(origin.x + 12, origin.y);
    ctx.moveTo(origin.x, origin.y - 12);
    ctx.lineTo(origin.x, origin.y + 12);
    ctx.stroke();

    // 1.5. Draw Ghost Lower Floor (Gabarito do Pavimento Inferior / Onion Skin para Sobrado)
    if (activeFloor > 0 && ghostLowerFloor) {
      const lowerFloorIdx = activeFloor - 1;
      const lowerWalls = project.walls.filter(w => (w.floorIndex ?? 0) === lowerFloorIdx);
      const lowerRooms = project.rooms.filter(r => (r.floorIndex ?? 0) === lowerFloorIdx);

      // Silhueta translúcida dos cômodos inferiores
      lowerRooms.forEach(room => {
        if (!room.polygon || room.polygon.length < 3) return;
        ctx.beginPath();
        const first = metersToScreen(room.polygon[0].x, room.polygon[0].y);
        ctx.moveTo(first.x, first.y);
        for (let i = 1; i < room.polygon.length; i++) {
          const p = metersToScreen(room.polygon[i].x, room.polygon[i].y);
          ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.20)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Linhas estruturais pontilhadas das paredes do pavimento inferior
      lowerWalls.forEach(wall => {
        const p1 = metersToScreen(wall.start.x, wall.start.y);
        const p2 = metersToScreen(wall.end.x, wall.end.y);
        const thicknessPx = Math.max(1.5, (wall.thickness || 0.15) * zoom * 0.7);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.lineWidth = thicknessPx;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)'; // Cyan suave
        ctx.setLineDash([6, 6]);
        ctx.lineCap = 'butt';
        ctx.stroke();
        ctx.restore();
      });
    }

    // 2. Draw Rooms (Polygons & Labels) do Pavimento Ativo
    currentRooms.forEach(room => {
      if (!room.polygon || room.polygon.length < 3) return;

      ctx.beginPath();
      const first = metersToScreen(room.polygon[0].x, room.polygon[0].y);
      ctx.moveTo(first.x, first.y);
      for (let i = 1; i < room.polygon.length; i++) {
        const p = metersToScreen(room.polygon[i].x, room.polygon[i].y);
        ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();

      // Floor tint
      if (room.id === selectedId) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.30)';
      } else if (room.floorColor) {
        ctx.fillStyle = `${room.floorColor}33`;
      } else {
        ctx.fillStyle = 'rgba(30, 41, 59, 0.55)';
      }
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Room Center Label & Selo Arquitetônico Sweet Home 3D (Nome, Área m² e Perímetro m)
      let cx = 0;
      let cy = 0;
      room.polygon.forEach(p => { cx += p.x; cy += p.y; });
      cx /= room.polygon.length;
      cy /= room.polygon.length;
      const screenCenter = metersToScreen(cx, cy);

      // Calcular perímetro real em metros
      let perimM = 0;
      for (let i = 0; i < room.polygon.length; i++) {
        const p1 = room.polygon[i];
        const p2 = room.polygon[(i + 1) % room.polygon.length];
        perimM += Math.hypot(p2.x - p1.x, p2.y - p1.y);
      }

      const roomName = room.name || 'Cômodo';
      const areaText = `${(room.areaM2 || 0).toFixed(1)} m²`;
      const perimText = `Perím: ${perimM.toFixed(1)} m`;

      ctx.save();
      ctx.font = 'bold 12px system-ui, sans-serif';
      const nameW = ctx.measureText(roomName).width;
      ctx.font = 'bold 11px system-ui, sans-serif';
      const areaW = ctx.measureText(areaText).width;
      ctx.font = '9px system-ui, sans-serif';
      const perimW = ctx.measureText(perimText).width;
      const badgeW = Math.max(nameW, areaW, perimW, 70) + 18;
      const badgeH = 46;

      const rx = screenCenter.x - badgeW / 2;
      const ry = screenCenter.y - badgeH / 2;

      ctx.fillStyle = room.id === selectedId ? 'rgba(15, 23, 42, 0.95)' : 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(rx, ry, badgeW, badgeH, 6);
      } else {
        ctx.rect(rx, ry, badgeW, badgeH);
      }
      ctx.fill();

      ctx.strokeStyle = room.id === selectedId ? '#38BDF8' : 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = room.id === selectedId ? 1.5 : 1;
      ctx.stroke();

      // Linha 1: Nome do Cômodo
      ctx.fillStyle = room.id === selectedId ? '#38BDF8' : '#F8FAFC';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(roomName, screenCenter.x, ry + 5);

      // Linha 2: Área m²
      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText(areaText, screenCenter.x, ry + 18);

      // Linha 3: Perímetro m
      ctx.fillStyle = '#94A3B8';
      ctx.font = '9px system-ui, sans-serif';
      ctx.fillText(perimText, screenCenter.x, ry + 31);

      ctx.restore();
    });

    // 3. Draw Walls do Pavimento Ativo
    currentWalls.forEach(wall => {
      const p1 = metersToScreen(wall.start.x, wall.start.y);
      const p2 = metersToScreen(wall.end.x, wall.end.y);
      const thicknessPx = (wall.thickness || 0.15) * zoom;
      const isSelected = wall.id === selectedId;
      const isMureta = wall.isHalfWall || (wall.height !== undefined && wall.height <= 1.40);

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineWidth = thicknessPx;
      ctx.lineCap = 'square';
      ctx.strokeStyle = isSelected ? '#38BDF8' : (isMureta ? '#94A3B8' : '#CBD5E1');
      ctx.stroke();

      // Projeção da pingadeira / chapim da mureta
      if (isMureta) {
        const capOverhangPx = 0.02 * zoom; // 2cm de aba de cada lado
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const len = Math.hypot(dx, dy);
        if (len > 0.1) {
          const nx = (-dy / len) * (thicknessPx / 2 + capOverhangPx);
          const ny = (dx / len) * (thicknessPx / 2 + capOverhangPx);

          ctx.save();
          ctx.strokeStyle = isSelected ? '#38BDF8' : '#64748B';
          ctx.lineWidth = 1;
          // Linha externa 1
          ctx.beginPath();
          ctx.moveTo(p1.x + nx, p1.y + ny);
          ctx.lineTo(p2.x + nx, p2.y + ny);
          ctx.stroke();
          // Linha externa 2
          ctx.beginPath();
          ctx.moveTo(p1.x - nx, p1.y - ny);
          ctx.lineTo(p2.x - nx, p2.y - ny);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Sweet Home 3D: Cota Arquitetônica Automática (Linhas auxiliares, cota paralela e ticks a 45°)
      if (project.settings?.showDimensions !== false) {
        const dx = wall.end.x - wall.start.x;
        const dy = wall.end.y - wall.start.y;
        const lengthM = Math.sqrt(dx * dx + dy * dy);

        if (lengthM > 0.35) {
          const midX = (p1.x + p2.x) / 2;
          const midY = (p1.y + p2.y) / 2;
          const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);

          // Vetor normal perpendicular à parede para afastar a linha de cota
          const offsetDistPx = thicknessPx / 2 + 15;
          const nx = -Math.sin(angle);
          const ny = Math.cos(angle);

          // Pontos da linha de cota paralela
          const c1x = p1.x + nx * offsetDistPx;
          const c1y = p1.y + ny * offsetDistPx;
          const c2x = p2.x + nx * offsetDistPx;
          const c2y = p2.y + ny * offsetDistPx;

          ctx.save();
          ctx.strokeStyle = isSelected ? '#38BDF8' : 'rgba(148, 163, 184, 0.65)';
          ctx.lineWidth = 1;

          // 1. Linhas de extensão / testemunha (witness lines)
          ctx.beginPath();
          ctx.moveTo(p1.x + nx * (thicknessPx / 2 + 2), p1.y + ny * (thicknessPx / 2 + 2));
          ctx.lineTo(p1.x + nx * (offsetDistPx + 4), p1.y + ny * (offsetDistPx + 4));
          ctx.moveTo(p2.x + nx * (thicknessPx / 2 + 2), p2.y + ny * (thicknessPx / 2 + 2));
          ctx.lineTo(p2.x + nx * (offsetDistPx + 4), p2.y + ny * (offsetDistPx + 4));
          ctx.stroke();

          // 2. Linha de cota principal
          ctx.beginPath();
          ctx.moveTo(c1x, c1y);
          ctx.lineTo(c2x, c2y);
          ctx.stroke();

          // 3. Ticks arquitetônicos a 45° nas extremidades (estilo clássico Sweet Home 3D / CAD)
          const tickSize = 4.5;
          const tickDx = Math.cos(angle + Math.PI / 4) * tickSize;
          const tickDy = Math.sin(angle + Math.PI / 4) * tickSize;

          ctx.lineWidth = 1.5;
          ctx.strokeStyle = isSelected ? '#38BDF8' : '#94A3B8';
          ctx.beginPath();
          ctx.moveTo(c1x - tickDx, c1y - tickDy);
          ctx.lineTo(c1x + tickDx, c1y + tickDy);
          ctx.moveTo(c2x - tickDx, c2y - tickDy);
          ctx.lineTo(c2x + tickDx, c2y + tickDy);
          ctx.stroke();

          // 4. Selo com medida centralizada
          ctx.translate((c1x + c2x) / 2, (c1y + c2y) / 2);
          const rot = angle > Math.PI / 2 || angle < -Math.PI / 2 ? angle + Math.PI : angle;
          ctx.rotate(rot);

          const label = isMureta 
            ? `${lengthM.toFixed(2)} m (Mureta h: ${(wall.height || 1.00).toFixed(2)}m)` 
            : `${lengthM.toFixed(2)} m`;
          ctx.font = 'bold 11px system-ui, sans-serif';
          const textWidth = ctx.measureText(label).width;

          ctx.fillStyle = isMureta ? 'rgba(30, 41, 59, 0.95)' : 'rgba(15, 23, 42, 0.90)';
          ctx.fillRect(-textWidth / 2 - 4, -8, textWidth + 8, 16);
          ctx.strokeStyle = isSelected ? '#38BDF8' : (isMureta ? 'rgba(245, 158, 11, 0.5)' : 'rgba(148, 163, 184, 0.4)');
          ctx.lineWidth = 1;
          ctx.strokeRect(-textWidth / 2 - 4, -8, textWidth + 8, 16);

          ctx.fillStyle = isSelected ? '#38BDF8' : (isMureta ? '#FDE68A' : '#F8FAFC');
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, 0, 0);

          ctx.restore();
        }
      }

      // Manípulos interativos nas pontas A e B da parede selecionada
      if (isSelected) {
        [
          { p: p1, label: 'A' },
          { p: p2, label: 'B' },
        ].forEach(({ p, label }) => {
          // Halo de destaque
          ctx.beginPath();
          ctx.arc(p.x, p.y, 11, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.30)';
          ctx.fill();

          // Círculo principal do manípulo
          ctx.beginPath();
          ctx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
          ctx.fillStyle = '#0284C7';
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#FFFFFF';
          ctx.stroke();

          // Letra identificadora (A ou B)
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(label, p.x, p.y);
        });
      }
    });

    // 4. Draw Openings (Portas, Janelas, Portas de Vidro de Correr, Passa-Pratos, Vãos Livres) do Pavimento Ativo
    currentOpenings.forEach(op => {
      const wall = currentWalls.find(w => w.id === op.wallId);
      if (!wall) return;

      const dx = wall.end.x - wall.start.x;
      const dy = wall.end.y - wall.start.y;
      const wallLength = Math.sqrt(dx * dx + dy * dy);
      if (wallLength < 0.1) return;

      const t = op.position / wallLength;
      const opCenterX = wall.start.x + dx * t;
      const opCenterY = wall.start.y + dy * t;
      const screenPos = metersToScreen(opCenterX, opCenterY);
      const angle = Math.atan2(dy, dx);
      const widthPx = op.width * zoom;
      const wallThicknessPx = (wall.thickness || 0.15) * zoom;
      const isSelected = op.id === selectedId;

      ctx.save();
      ctx.translate(screenPos.x, screenPos.y);
      ctx.rotate(angle);

      // Limpar o vão da parede para que a abertura fique vazada
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(-widthPx / 2, -wallThicknessPx / 2 - 2, widthPx, wallThicknessPx + 4);

      if (op.type === 'pass_through') {
        // ================= PASSA-PRATOS COM BANCADA DE MÁRMORE OU GRANITO =================
        const cLenM = op.countertopLength || op.width;
        const cLenPx = cLenM * zoom;
        const depthM = op.countertopDepth || 0.38;
        const depthPx = depthM * zoom;
        const stoneColor = op.countertopColor || (op.countertopMaterial === 'marble' ? '#F8FAFC' : '#1E293B');

        // Vão de alvenaria nos cantos
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-widthPx / 2, -wallThicknessPx / 2);
        ctx.lineTo(-widthPx / 2, wallThicknessPx / 2);
        ctx.moveTo(widthPx / 2, -wallThicknessPx / 2);
        ctx.lineTo(widthPx / 2, wallThicknessPx / 2);
        ctx.stroke();

        // Bancada saliente de pedra (Mármore ou Granito)
        ctx.save();
        ctx.fillStyle = stoneColor;
        ctx.strokeStyle = isSelected ? '#38BDF8' : '#CBD5E1';
        ctx.lineWidth = isSelected ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(-cLenPx / 2, -depthPx / 2, cLenPx, depthPx, 4);
        ctx.fill();
        ctx.stroke();

        // Linha de brilho polido chanfrado da pedra
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.40)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-cLenPx / 2, -depthPx / 2 + 3);
        ctx.lineTo(cLenPx / 2, -depthPx / 2 + 3);
        ctx.stroke();

        // Efeito pontilhado sutil de granito
        if (op.countertopMaterial === 'granite') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
          const dots = [-cLenPx / 3, 0, cLenPx / 3];
          dots.forEach(dotX => {
            ctx.beginPath();
            ctx.arc(dotX, 0, 1.5, 0, Math.PI * 2);
            ctx.fill();
          });
        }
        ctx.restore();

      } else if (op.type === 'door_glass_sliding') {
        // ================= PORTA DE VIDRO DE CORRER =================
        const frameCol = op.frameColor || '#1E293B';
        ctx.strokeStyle = frameCol;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-widthPx / 2, -wallThicknessPx / 2);
        ctx.lineTo(widthPx / 2, -wallThicknessPx / 2);
        ctx.moveTo(-widthPx / 2, wallThicknessPx / 2);
        ctx.lineTo(widthPx / 2, wallThicknessPx / 2);
        ctx.stroke();

        // Duas folhas de vidro deslizantes transpassadas
        const halfW = widthPx / 2;
        const panelW = widthPx * 0.54;
        const glassCol = op.glassColor || '#38BDF8';

        // Folha 1 (Esquerda)
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.strokeStyle = isSelected ? '#38BDF8' : glassCol;
        ctx.lineWidth = 2;
        ctx.fillRect(-halfW + 2, -wallThicknessPx / 4 - 3, panelW, 5);
        ctx.strokeRect(-halfW + 2, -wallThicknessPx / 4 - 3, panelW, 5);

        // Folha 2 (Direita)
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.fillRect(halfW - panelW - 2, wallThicknessPx / 4 - 2, panelW, 5);
        ctx.strokeRect(halfW - panelW - 2, wallThicknessPx / 4 - 2, panelW, 5);

        // Indicador gráfico de deslize (setas de correr)
        ctx.fillStyle = '#38BDF8';
        ctx.font = 'bold 9px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⇄', 0, 0);

      } else if (op.type === 'opening_passage') {
        // ================= PASSAGEM ABERTA / VÃO LIVRE (SEM PORTA) =================
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-widthPx / 2, -wallThicknessPx / 2 - 2);
        ctx.lineTo(-widthPx / 2, wallThicknessPx / 2 + 2);
        ctx.moveTo(widthPx / 2, -wallThicknessPx / 2 - 2);
        ctx.lineTo(widthPx / 2, wallThicknessPx / 2 + 2);
        ctx.stroke();

        // Linha pontilhada suave no piso indicando abertura / passagem livre
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(-widthPx / 2, 0);
        ctx.lineTo(widthPx / 2, 0);
        ctx.stroke();
        ctx.setLineDash([]);

      } else if (op.type.startsWith('window')) {
        // ================= JANELA (PADRÃO / AMPLA / BANHEIRO) =================
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(-widthPx / 2, -4, widthPx, 8);
        ctx.strokeStyle = isSelected ? '#38BDF8' : '#38BDF8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-widthPx / 2, -2);
        ctx.lineTo(widthPx / 2, -2);
        ctx.moveTo(-widthPx / 2, 2);
        ctx.lineTo(widthPx / 2, 2);
        ctx.stroke();

        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-widthPx / 2, -wallThicknessPx / 2);
        ctx.lineTo(-widthPx / 2, wallThicknessPx / 2);
        ctx.moveTo(widthPx / 2, -wallThicknessPx / 2);
        ctx.lineTo(widthPx / 2, wallThicknessPx / 2);
        ctx.stroke();

      } else {
        // ================= PORTA DE GIRO / PORTA CONVENCIONAL =================
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(-widthPx / 2, -5, widthPx, 10);

        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-widthPx / 2, -wallThicknessPx / 2);
        ctx.lineTo(-widthPx / 2, wallThicknessPx / 2);
        ctx.moveTo(widthPx / 2, -wallThicknessPx / 2);
        ctx.lineTo(widthPx / 2, wallThicknessPx / 2);
        ctx.stroke();

        ctx.strokeStyle = isSelected ? '#38BDF8' : '#F59E0B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-widthPx / 2, 0);
        ctx.lineTo(-widthPx / 2, -widthPx);
        ctx.stroke();

        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(-widthPx / 2, 0, widthPx, -Math.PI / 2, 0, false);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // ================= COTA / MEDIDAS ARQUITETÔNICAS VISÍVEIS DA ABERTURA =================
      let dimText = '';
      if (op.type === 'pass_through') {
        const mat = op.countertopMaterial === 'marble' ? 'Mármore' : op.countertopMaterial === 'granite' ? 'Granito' : '';
        const cLen = (op.countertopLength || op.width).toFixed(2);
        dimText = `Passa-Pratos Comp: ${cLen}m (Alt: ${op.height.toFixed(2)}m / Peit: ${(op.elevation || 0.95).toFixed(2)}m)${mat ? ` • ${mat}` : ''}`;
      } else if (op.type === 'door_glass_sliding') {
        dimText = `P. Vidro Correr ${op.width.toFixed(2)}x${op.height.toFixed(2)}m`;
      } else if (op.type === 'opening_passage') {
        dimText = `Vão Livre Comp: ${op.width.toFixed(2)}m (Alt: ${op.height.toFixed(2)}m)`;
      } else if (op.type.startsWith('window')) {
        const tag = op.type === 'window_bathroom' ? 'J. Banheiro' : op.type === 'window_large' ? 'J. Ampla' : 'Janela';
        dimText = `${tag} ${op.width.toFixed(2)}x${op.height.toFixed(2)} / p:${(op.elevation || 1.0).toFixed(2)}m`;
      } else if (op.type === 'door_double') {
        dimText = `P. Dupla ${op.width.toFixed(2)}x${op.height.toFixed(2)}m`;
      } else if (op.type === 'door_sliding') {
        dimText = `P. Correr ${op.width.toFixed(2)}x${op.height.toFixed(2)}m`;
      } else {
        dimText = `Porta ${op.width.toFixed(2)}x${op.height.toFixed(2)}m`;
      }

      ctx.font = 'bold 9px system-ui, sans-serif';
      const badgeW = ctx.measureText(dimText).width + 10;
      const badgeY = op.type === 'pass_through' 
        ? ((op.countertopDepth || 0.38) * zoom) / 2 + 13
        : wallThicknessPx / 2 + 13;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fillRect(-badgeW / 2, badgeY - 7, badgeW, 14);
      ctx.strokeStyle = isSelected ? '#38BDF8' : 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-badgeW / 2, badgeY - 7, badgeW, 14);

      ctx.fillStyle = isSelected ? '#38BDF8' : '#F8FAFC';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dimText, 0, badgeY);

      ctx.restore();
    });

    // 5. Draw Furniture Items & Escadas Arquitetônicas (Top-down plan view)
    currentItems.forEach(item => {
      const screenPos = metersToScreen(item.position.x, item.position.y);
      const wPx = item.dimensions.width * zoom;
      const dPx = item.dimensions.depth * zoom;
      const isSelected = item.id === selectedId;

      ctx.save();
      ctx.translate(screenPos.x, screenPos.y);
      ctx.rotate((item.rotation * Math.PI) / 180);

      const isStair = item.category === 'stairs' || item.catalogId.startsWith('stair_') || item.name.toLowerCase().includes('escada');

      if (isStair) {
        // ================= REPRESENTAÇÃO ARQUITETÔNICA DE ESCADA (ABNT NBR 6492) =================
        const isSpiral = item.catalogId === 'stair_spiral' || item.name.toLowerCase().includes('caracol') || item.name.toLowerCase().includes('helicoidal');
        const isLOrU = item.catalogId === 'stair_l_shape' || item.catalogId === 'stair_u_shape' || item.name.toLowerCase().includes(' em l') || item.name.toLowerCase().includes(' em u');

        // Caixa externa / Vão da escada
        ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.30)' : 'rgba(30, 41, 59, 0.85)';
        ctx.strokeStyle = isSelected ? '#38BDF8' : '#94A3B8';
        ctx.lineWidth = isSelected ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 4);
        ctx.fill();
        ctx.stroke();

        if (isSpiral) {
          // --- ESCADA CARACOL HELICOIDAL 2D ---
          const radius = Math.min(wPx, dPx) / 2;

          // Círculo externo do vão
          ctx.beginPath();
          ctx.arc(0, 0, radius * 0.95, 0, Math.PI * 2);
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Coluna central
          ctx.beginPath();
          ctx.arc(0, 0, radius * 0.16, 0, Math.PI * 2);
          ctx.fillStyle = '#38BDF8';
          ctx.fill();
          ctx.stroke();

          // Raios dos degraus (pisadas angulares)
          const numRays = 14;
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.7)';
          ctx.lineWidth = 1;
          for (let r = 0; r < numRays; r++) {
            const ang = (r * Math.PI * 2) / numRays;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ang) * radius * 0.16, Math.sin(ang) * radius * 0.16);
            ctx.lineTo(Math.cos(ang) * radius * 0.94, Math.sin(ang) * radius * 0.94);
            ctx.stroke();
          }

          // Seta curva indicativa de subida
          ctx.beginPath();
          ctx.arc(0, 0, radius * 0.55, -0.3, Math.PI * 1.2);
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#F59E0B';
          ctx.font = 'bold 9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('SOBE ↗', 0, -radius * 0.22);
        } else if (isLOrU) {
          // --- ESCADA EM L / EM U COM PATAMAR 2D ---
          const halfW = wPx / 2;
          const halfD = dPx / 2;
          const landingD = Math.min(dPx * 0.40, 1.10 * zoom);

          // Patamar intermediário destacado
          ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
          ctx.fillRect(-halfW + 2, halfD - landingD, wPx - 4, landingD - 2);
          ctx.strokeStyle = '#38BDF8';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(-halfW + 2, halfD - landingD, wPx - 4, landingD - 2);

          ctx.fillStyle = '#38BDF8';
          ctx.font = 'bold 9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('PATAMAR', 0, halfD - landingD / 2 + 3);

          // Degraus paralelos nos dois lances
          const numStepsHalf = 7;
          const stepDepth = (dPx - landingD) / numStepsHalf;
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.75)';
          ctx.lineWidth = 1;

          for (let s = 1; s < numStepsHalf; s++) {
            const y = -halfD + s * stepDepth;
            // Lance 1 (lado esquerdo)
            ctx.beginPath();
            ctx.moveTo(-halfW + 2, y);
            ctx.lineTo(-2, y);
            ctx.stroke();

            // Lance 2 (lado direito)
            ctx.beginPath();
            ctx.moveTo(2, y);
            ctx.lineTo(halfW - 2, y);
            ctx.stroke();
          }

          // Divisória central entre os lances
          ctx.strokeStyle = '#94A3B8';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, -halfD);
          ctx.lineTo(0, halfD - landingD);
          ctx.stroke();

          // Seta de subida
          ctx.fillStyle = '#F59E0B';
          ctx.font = 'bold 9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('SOBE ↵', -halfW / 2, -halfD + 14);
        } else {
          // --- ESCADA RETA / FLUTUANTE 2D (PADRÃO ABNT) ---
          const numSteps = 14;
          const stepD = dPx / numSteps;

          ctx.strokeStyle = 'rgba(226, 232, 240, 0.75)';
          ctx.lineWidth = 1;
          for (let s = 1; s < numSteps; s++) {
            const y = -dPx / 2 + s * stepD;
            ctx.beginPath();
            ctx.moveTo(-wPx / 2 + 2, y);
            ctx.lineTo(wPx / 2 - 2, y);
            ctx.stroke();
          }

          // Linha de subida com ponto de partida e seta de chegada
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          // Círculo na base da escada (degrau 1)
          ctx.arc(0, dPx / 2 - stepD * 0.8, 3, 0, Math.PI * 2);
          ctx.moveTo(0, dPx / 2 - stepD * 0.8);
          ctx.lineTo(0, -dPx / 2 + 10);
          // Ponta de seta apontando para cima
          ctx.lineTo(-5, -dPx / 2 + 18);
          ctx.moveTo(0, -dPx / 2 + 10);
          ctx.lineTo(5, -dPx / 2 + 18);
          ctx.stroke();

          // Texto SOBE
          ctx.fillStyle = '#F59E0B';
          ctx.font = 'bold 9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('SOBE ↑', 0, 0);
        }

        // Título da escada
        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 9px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.name.slice(0, 20), 0, dPx / 2 - 6);
      } else if (item.category === 'structural' || item.catalogId?.startsWith('col_') || item.name.toLowerCase().includes('pilar') || item.name.toLowerCase().includes('coluna')) {
        // ================= PILAR OU COLUNA ESTRUTURAL (ABNT NBR 6492) =================
        const isRound = item.catalogId === 'col_round_30' || item.name.toLowerCase().includes('redond') || item.name.toLowerCase().includes('cilind');

        if (isRound) {
          const radius = wPx / 2;
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.40)' : '#1E293B';
          ctx.fill();
          ctx.strokeStyle = isSelected ? '#38BDF8' : '#CBD5E1';
          ctx.lineWidth = isSelected ? 2.5 : 1.8;
          ctx.stroke();

          // Mira estrutural central (+)
          ctx.strokeStyle = isSelected ? '#38BDF8' : '#94A3B8';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(-radius * 0.7, 0);
          ctx.lineTo(radius * 0.7, 0);
          ctx.moveTo(0, -radius * 0.7);
          ctx.lineTo(0, radius * 0.7);
          ctx.stroke();

          // Círculo central do núcleo
          ctx.beginPath();
          ctx.arc(0, 0, 3, 0, Math.PI * 2);
          ctx.fillStyle = '#38BDF8';
          ctx.fill();

          // Label
          ctx.fillStyle = '#F8FAFC';
          ctx.font = 'bold 9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Ø${(item.dimensions.width * 100).toFixed(0)}`, 0, radius + 11);
        } else {
          // Pilar Quadrado / Retangular com Hachura Estrutural X (ABNT NBR 6492)
          ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.40)' : '#1E293B';
          ctx.fillRect(-wPx / 2, -dPx / 2, wPx, dPx);

          // Hachura diagonal X representando concreto armado
          ctx.strokeStyle = isSelected ? 'rgba(56, 189, 248, 0.8)' : 'rgba(203, 213, 225, 0.6)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(-wPx / 2, -dPx / 2);
          ctx.lineTo(wPx / 2, dPx / 2);
          ctx.moveTo(-wPx / 2, dPx / 2);
          ctx.lineTo(wPx / 2, -dPx / 2);
          ctx.stroke();

          // Contorno estrutural sólido
          ctx.strokeStyle = isSelected ? '#38BDF8' : '#CBD5E1';
          ctx.lineWidth = isSelected ? 2.5 : 1.8;
          ctx.strokeRect(-wPx / 2, -dPx / 2, wPx, dPx);

          // Label
          const wCm = (item.dimensions.width * 100).toFixed(0);
          const dCm = (item.dimensions.depth * 100).toFixed(0);
          ctx.fillStyle = '#F8FAFC';
          ctx.font = 'bold 9px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Pilar ${wCm}x${dCm}`, 0, dPx / 2 + 11);
        }
      } else {
        const normName = (item.name || '')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');

        const isBed = normName.includes('cama') || normName.includes('colchao') || normName.includes('beliche') || normName.includes('berco');
        const isToilet = normName.includes('sanitario') || normName.includes('bacia') || (normName.includes('vaso') && !normName.includes('planta') && !normName.includes('costela') && !normName.includes('ficus') && !normName.includes('palmeira') && !normName.includes('orquidea') && !normName.includes('espada'));
        const isBath = normName.includes('box') || normName.includes('banheira') || normName.includes('ducha');
        const isSinkOrCounter = (normName.includes('gabinete') && !normName.includes('cozinha')) || normName.includes('pia') || normName.includes('cuba') || normName.includes('tanque') || normName.includes('balcao') || normName.includes('ilha');
        const isCooktop = normName.includes('cooktop') || normName.includes('fogao');
        const isFridge = normName.includes('geladeira') || normName.includes('refrigerador');
        const isWasher = normName.includes('lava e seca') || normName.includes('lavadora') || normName.includes('lava-loucas');
        const isBbq = normName.includes('churrasqueira');
        const isPlant = (normName.includes('planta') || normName.includes('ficus') || normName.includes('costela') || normName.includes('jardim') || normName.includes('palmeira') || normName.includes('orquidea') || normName.includes('espada') || (normName.includes('vaso') && !isToilet)) && !isToilet;
        const isRug = normName.includes('tapete') || item.catalogId?.includes('rug');
        const isSofa = normName.includes('sofa') || normName.includes('poltrona') || normName.includes('chaise') || normName.includes('estofado');
        const isTable = normName.includes('mesa') || normName.includes('aparador');

        const baseFill = isSelected ? 'rgba(56, 189, 248, 0.4)' : (item.color || '#334155');
        const strokeCol = isSelected ? '#38BDF8' : '#94A3B8';
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = isSelected ? 2 : 1.2;

        if (isBed) {
          // ================= 2D CAMA ARQUITETÔNICA =================
          ctx.fillStyle = baseFill;
          ctx.beginPath();
          ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 4);
          ctx.fill();
          ctx.stroke();

          // Cabeceira destacada no topo
          ctx.fillStyle = isSelected ? '#38BDF8' : '#1E293B';
          ctx.fillRect(-wPx / 2, -dPx / 2, wPx, Math.max(6, dPx * 0.12));

          // Colchão
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 1;
          const mattMargin = 3;
          ctx.fillRect(-wPx / 2 + mattMargin, -dPx / 2 + dPx * 0.14, wPx - mattMargin * 2, dPx * 0.82);

          // Travesseiros
          const pillowW = Math.min(wPx * 0.38, 45);
          const pillowH = Math.min(dPx * 0.22, 25);
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#94A3B8';
          if (wPx < 60) {
            // 1 Travesseiro (solteiro/berço)
            ctx.beginPath();
            ctx.roundRect(-pillowW / 2, -dPx / 2 + dPx * 0.16, pillowW, pillowH, 2);
            ctx.fill();
            ctx.stroke();
          } else {
            // 2 Travesseiros (casal/queen/king)
            const pOffset = wPx * 0.24;
            [-pOffset, pOffset].forEach(px => {
              ctx.beginPath();
              ctx.roundRect(px - pillowW / 2, -dPx / 2 + dPx * 0.16, pillowW, pillowH, 2);
              ctx.fill();
              ctx.stroke();
            });
          }

          // Dobra do edredom
          ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
          ctx.beginPath();
          ctx.moveTo(-wPx / 2 + mattMargin, dPx * 0.05);
          ctx.lineTo(wPx / 2 - mattMargin, dPx * 0.05);
          ctx.stroke();

        } else if (isToilet) {
          // ================= 2D VASO SANITÁRIO (ABNT NBR 6492) =================
          // Caixa acoplada (retangular no topo)
          const tankW = wPx * 0.90;
          const tankD = dPx * 0.35;
          ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.6)' : '#E2E8F0';
          ctx.beginPath();
          ctx.roundRect(-tankW / 2, -dPx / 2, tankW, tankD, 3);
          ctx.fill();
          ctx.stroke();

          // Botão flush duplo
          ctx.beginPath();
          ctx.arc(0, -dPx / 2 + tankD / 2, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#94A3B8';
          ctx.fill();

          // Bacia oval frontal
          const bowlRadiusX = wPx * 0.38;
          const bowlRadiusY = dPx * 0.42;
          const bowlCenterY = -dPx / 2 + tankD + bowlRadiusY * 0.75;
          ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.5)' : '#FFFFFF';
          ctx.beginPath();
          ctx.ellipse(0, bowlCenterY, bowlRadiusX, bowlRadiusY, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Anel interno da água
          ctx.strokeStyle = '#94A3B8';
          ctx.beginPath();
          ctx.ellipse(0, bowlCenterY + 2, bowlRadiusX * 0.65, bowlRadiusY * 0.65, 0, 0, Math.PI * 2);
          ctx.stroke();

        } else if (isBath) {
          // ================= 2D BOX DE BANHEIRO OU BANHEIRA =================
          ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.35)' : 'rgba(30, 41, 59, 0.7)';
          ctx.beginPath();
          ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 4);
          ctx.fill();
          ctx.stroke();

          if (normName.includes('banheira')) {
            // Cuba interna da banheira
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.roundRect(-wPx / 2 + 5, -dPx / 2 + 5, wPx - 10, dPx - 10, Math.min(wPx, dPx) * 0.3);
            ctx.fill();
            ctx.stroke();

            // Ralo circular
            ctx.beginPath();
            ctx.arc(0, dPx * 0.25, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = '#94A3B8';
            ctx.fill();
          } else {
            // Traço diagonal de box + símbolo de chuveiro
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(-wPx / 2, -dPx / 2);
            ctx.lineTo(wPx / 2, dPx / 2);
            ctx.stroke();
            ctx.setLineDash([]);

            // Chuveiro circular no centro
            ctx.beginPath();
            ctx.arc(0, 0, 7, 0, Math.PI * 2);
            ctx.strokeStyle = '#38BDF8';
            ctx.stroke();
          }

        } else if (isSinkOrCounter) {
          // ================= 2D BANCADA COM CUBA / PIA / TANQUE =================
          ctx.fillStyle = baseFill;
          ctx.beginPath();
          ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 3);
          ctx.fill();
          ctx.stroke();

          // Cuba de inox/louça esculpida
          const basinW = Math.min(wPx * 0.65, 45);
          const basinD = Math.min(dPx * 0.65, 32);
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#64748B';
          ctx.beginPath();
          ctx.roundRect(-basinW / 2, -basinD / 2, basinW, basinD, 4);
          ctx.fill();
          ctx.stroke();

          // Ralo e torneira
          ctx.beginPath();
          ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#94A3B8';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(0, -basinD / 2 - 3, 2, 0, Math.PI * 2);
          ctx.fillStyle = '#38BDF8';
          ctx.fill();

        } else if (isCooktop) {
          // ================= 2D COOKTOP / FOGÃO =================
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 3);
          ctx.fill();
          ctx.stroke();

          // 4 Queimadores circulares
          const qx = wPx * 0.25;
          const qy = dPx * 0.25;
          [[-qx, -qy], [qx, -qy], [-qx, qy], [qx, qy]].forEach(([cx, cy]) => {
            ctx.strokeStyle = '#F59E0B';
            ctx.beginPath();
            ctx.arc(cx, cy, Math.min(wPx, dPx) * 0.14, 0, Math.PI * 2);
            ctx.stroke();
          });

        } else if (isFridge) {
          // ================= 2D GELADEIRA =================
          ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.5)' : '#334155';
          ctx.beginPath();
          ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 4);
          ctx.fill();
          ctx.stroke();

          // Linha divisória da porta frontal
          ctx.strokeStyle = '#E2E8F0';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, dPx / 2);
          ctx.lineTo(0, dPx / 2 - 8);
          ctx.stroke();

          // Puxadores laterais
          ctx.fillStyle = '#38BDF8';
          ctx.fillRect(-6, dPx / 2 - 3, 4, 3);
          ctx.fillRect(2, dPx / 2 - 3, 4, 3);

        } else if (isWasher) {
          // ================= 2D LAVA E SECA =================
          ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.4)' : '#334155';
          ctx.beginPath();
          ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 4);
          ctx.fill();
          ctx.stroke();

          // Tambor circular com aro de vidro
          const drumR = Math.min(wPx, dPx) * 0.36;
          ctx.beginPath();
          ctx.arc(0, 0, drumR, 0, Math.PI * 2);
          ctx.fillStyle = '#0F172A';
          ctx.fill();
          ctx.strokeStyle = '#38BDF8';
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(0, 0, drumR * 0.65, 0, Math.PI * 2);
          ctx.strokeStyle = '#94A3B8';
          ctx.stroke();

        } else if (isBbq) {
          // ================= 2D CHURRASQUEIRA GOURMET =================
          ctx.fillStyle = '#78350F';
          ctx.beginPath();
          ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 4);
          ctx.fill();
          ctx.stroke();

          // Grelhas metálicas
          const grillW = wPx * 0.75;
          const grillD = dPx * 0.70;
          ctx.fillStyle = '#1C1917';
          ctx.fillRect(-grillW / 2, -grillD / 2, grillW, grillD);

          ctx.strokeStyle = '#E2E8F0';
          ctx.lineWidth = 1;
          for (let y = -grillD / 2 + 4; y < grillD / 2; y += 5) {
            ctx.beginPath();
            ctx.moveTo(-grillW / 2 + 2, y);
            ctx.lineTo(grillW / 2 - 2, y);
            ctx.stroke();
          }

        } else if (isPlant) {
          // ================= 2D PLANTA / PAISAGISMO (ÁRVORES / FOLHAGEM) =================
          const plantRadius = Math.min(wPx, dPx) * 0.48;

          ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.6)' : 'rgba(34, 197, 94, 0.55)';
          ctx.strokeStyle = isSelected ? '#38BDF8' : '#166534';
          ctx.lineWidth = 1.2;

          const numPetals = 8;
          ctx.beginPath();
          for (let p = 0; p < numPetals; p++) {
            const ang = (p * Math.PI * 2) / numPetals;
            const px = Math.cos(ang) * (plantRadius * 0.65);
            const py = Math.sin(ang) * (plantRadius * 0.65);
            ctx.moveTo(px + plantRadius * 0.35, py);
            ctx.arc(px, py, plantRadius * 0.35, 0, Math.PI * 2);
          }
          ctx.fill();
          ctx.stroke();

          // Vaso central
          ctx.beginPath();
          ctx.arc(0, 0, plantRadius * 0.32, 0, Math.PI * 2);
          ctx.fillStyle = '#334155';
          ctx.fill();
          ctx.strokeStyle = '#CBD5E1';
          ctx.stroke();

        } else if (isRug) {
          // ================= 2D TAPETE =================
          ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.25)' : 'rgba(203, 213, 225, 0.35)';
          ctx.strokeStyle = isSelected ? '#38BDF8' : '#94A3B8';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 4);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          // Franjas decorativas nos cantos
          ctx.strokeStyle = '#64748B';
          [-wPx / 2, wPx / 2].forEach(fx => {
            ctx.beginPath();
            ctx.moveTo(fx, -dPx / 2 + 4);
            ctx.lineTo(fx, dPx / 2 - 4);
            ctx.stroke();
          });

        } else if (isSofa) {
          // ================= 2D SOFÁ / POLTRONA =================
          ctx.fillStyle = baseFill;
          ctx.beginPath();
          ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 4);
          ctx.fill();
          ctx.stroke();

          // Encosto no topo
          const backH = Math.max(6, dPx * 0.26);
          ctx.fillStyle = isSelected ? '#38BDF8' : '#1E293B';
          ctx.fillRect(-wPx / 2, -dPx / 2, wPx, backH);

          // Braços laterais
          const armW = Math.min(14, wPx * 0.15);
          ctx.fillRect(-wPx / 2, -dPx / 2, armW, dPx);
          ctx.fillRect(wPx / 2 - armW, -dPx / 2, armW, dPx);

          // Divisões de assento
          const seatW = wPx - armW * 2;
          const seatCount = seatW > 100 ? 3 : 2;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
          for (let s = 1; s < seatCount; s++) {
            const sx = -wPx / 2 + armW + (seatW / seatCount) * s;
            ctx.beginPath();
            ctx.moveTo(sx, -dPx / 2 + backH);
            ctx.lineTo(sx, dPx / 2);
            ctx.stroke();
          }

        } else if (isTable) {
          // ================= 2D MESA DE JANTAR / CENTRO =================
          const isRound = normName.includes('redond') || item.catalogId === 'dining_table_round_4';

          if (isRound) {
            const radius = wPx / 2;
            ctx.beginPath();
            ctx.arc(0, 0, radius, 0, Math.PI * 2);
            ctx.fillStyle = baseFill;
            ctx.fill();
            ctx.stroke();

            // Ponto central / arranjo
            ctx.beginPath();
            ctx.arc(0, 0, 3, 0, Math.PI * 2);
            ctx.fillStyle = '#38BDF8';
            ctx.fill();
          } else {
            ctx.fillStyle = baseFill;
            ctx.beginPath();
            ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 4);
            ctx.fill();
            ctx.stroke();

            // Detalhe central bisotado
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
            ctx.strokeRect(-wPx / 2 + 5, -dPx / 2 + 5, wPx - 10, dPx - 10);
          }

        } else {
          // ================= MOBILIÁRIO ARQUITETÔNICO GERAL =================
          ctx.fillStyle = isSelected ? 'rgba(56, 189, 248, 0.4)' : (item.color || '#475569');
          ctx.strokeStyle = isSelected ? '#38BDF8' : '#94A3B8';
          ctx.lineWidth = isSelected ? 2 : 1;

          ctx.beginPath();
          ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 4);
          ctx.fill();
          ctx.stroke();

          // Orientation marker (top edge highlight)
          ctx.fillStyle = '#F8FAFC';
          ctx.beginPath();
          ctx.arc(0, -dPx / 2 + 6, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Label do item
        ctx.fillStyle = '#F8FAFC';
        ctx.font = 'bold 9px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(item.name.slice(0, 16), 0, isRug ? -dPx / 2 + 10 : 3);
      }

      // Selection rotation handle
      if (isSelected) {
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, -dPx / 2);
        ctx.lineTo(0, -dPx / 2 - 18);
        ctx.stroke();

        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(0, -dPx / 2 - 18, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    });

    // 6. Draw Active Wall / Mureta Preview
    if ((toolMode === 'wall' || toolMode === 'mureta') && wallStartPoint) {
      const p1 = metersToScreen(wallStartPoint.x, wallStartPoint.y);
      const p2 = metersToScreen(cursorMeters.x, cursorMeters.y);
      const dx = cursorMeters.x - wallStartPoint.x;
      const dy = cursorMeters.y - wallStartPoint.y;
      const lengthM = Math.sqrt(dx * dx + dy * dy);
      const isMureta = toolMode === 'mureta';

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineWidth = (project.settings?.wallDefaultThickness || 0.15) * zoom;
      ctx.strokeStyle = isMureta ? '#F59E0B' : '#22C55E';
      ctx.stroke();

      // Length tooltip
      ctx.fillStyle = isMureta ? '#F59E0B' : '#22C55E';
      ctx.font = 'bold 12px system-ui, sans-serif';
      const label = isMureta ? `Mureta ${lengthM.toFixed(2)} m (h: 1.00m)` : `${lengthM.toFixed(2)} m`;
      ctx.fillText(label, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2 - 12);
    }

    // 7. Draw Rect Room Preview
    if (toolMode === 'room_rect' && rectStartPoint) {
      const p1 = metersToScreen(rectStartPoint.x, rectStartPoint.y);
      const p2 = metersToScreen(cursorMeters.x, cursorMeters.y);
      const rx = Math.min(p1.x, p2.x);
      const ry = Math.min(p1.y, p2.y);
      const rw = Math.abs(p2.x - p1.x);
      const rh = Math.abs(p2.y - p1.y);

      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.setLineDash([]);

      const area = Math.abs(cursorMeters.x - rectStartPoint.x) * Math.abs(cursorMeters.y - rectStartPoint.y);
      ctx.fillStyle = '#22C55E';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText(`${area.toFixed(1)} m²`, rx + rw / 2, ry + rh / 2);
    }

    // 8. Draw Active Furniture Placement Preview
    if (activeItemToPlace) {
      const screenPos = metersToScreen(cursorMeters.x, cursorMeters.y);
      const wPx = activeItemToPlace.dimensions.width * zoom;
      const dPx = activeItemToPlace.dimensions.depth * zoom;

      ctx.save();
      ctx.translate(screenPos.x, screenPos.y);

      // Caixa semi-translúcida com borda tracejada vibrante
      ctx.fillStyle = 'rgba(56, 189, 248, 0.30)';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.roundRect(-wPx / 2, -dPx / 2, wPx, dPx, 4);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);

      // Mira central em cruz
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-10, 0); ctx.lineTo(10, 0);
      ctx.moveTo(0, -10); ctx.lineTo(0, 10);
      ctx.stroke();

      // Tooltip informativo flutuante com nome do móvel
      const tipText = `Soltar: ${activeItemToPlace.name} (${activeItemToPlace.dimensions.width.toFixed(2)}x${activeItemToPlace.dimensions.depth.toFixed(2)}m)`;
      ctx.font = 'bold 11px system-ui, sans-serif';
      const textW = ctx.measureText(tipText).width + 16;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
      ctx.fillRect(-textW / 2, -dPx / 2 - 28, textW, 20);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1;
      ctx.strokeRect(-textW / 2, -dPx / 2 - 28, textW, 20);

      ctx.fillStyle = '#38BDF8';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tipText, 0, -dPx / 2 - 18);

      ctx.restore();
    }

    // 9. Draw Door / Window / Pass-Through / Passage Snapping Cursor Preview
    const isOpeningTool = 
      toolMode === 'door' || 
      toolMode === 'door_glass' || 
      toolMode === 'passage' || 
      toolMode === 'pass_through' || 
      toolMode === 'window';

    if (isOpeningTool && currentWalls.length > 0) {
      let closestWall: Wall | null = null;
      let minDistance = 1.2;
      let bestX = 0;
      let bestY = 0;
      let wallAngle = 0;

      for (const wall of currentWalls) {
        const dx = wall.end.x - wall.start.x;
        const dy = wall.end.y - wall.start.y;
        const len = Math.sqrt(dx * dx + dy * dy);
        if (len < 0.1) continue;

        const u = ((cursorMeters.x - wall.start.x) * dx + (cursorMeters.y - wall.start.y) * dy) / (len * len);
        if (u >= 0 && u <= 1) {
          const px = wall.start.x + u * dx;
          const py = wall.start.y + u * dy;
          const dist = Math.sqrt((cursorMeters.x - px) ** 2 + (cursorMeters.y - py) ** 2);
          if (dist < minDistance) {
            minDistance = dist;
            closestWall = wall;
            bestX = px;
            bestY = py;
            wallAngle = Math.atan2(dy, dx);
          }
        }
      }

      if (closestWall) {
        const screenP = metersToScreen(bestX, bestY);
        let opWidth = 0.80;
        let opLabel = 'Porta';
        let opColor = '#F59E0B';

        if (toolMode === 'door_glass') {
          opWidth = 1.80;
          opLabel = 'Porta Vidro Correr';
          opColor = '#38BDF8';
        } else if (toolMode === 'passage') {
          opWidth = 0.90;
          opLabel = 'Vão Livre / Passagem';
          opColor = '#A855F7';
        } else if (toolMode === 'pass_through') {
          opWidth = 1.20;
          opLabel = 'Passa-Pratos c/ Bancada';
          opColor = '#EC4899';
        } else if (toolMode === 'window') {
          opWidth = 1.40;
          opLabel = 'Janela';
          opColor = '#10B981';
        }

        const opWidthPx = opWidth * zoom;

        ctx.save();
        ctx.translate(screenP.x, screenP.y);
        ctx.rotate(wallAngle);

        ctx.fillStyle = `${opColor}33`;
        ctx.strokeStyle = opColor;
        ctx.lineWidth = 2;
        ctx.fillRect(-opWidthPx / 2, -7, opWidthPx, 14);
        ctx.strokeRect(-opWidthPx / 2, -7, opWidthPx, 14);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px system-ui, sans-serif';
        ctx.fillText(`${opLabel} (${opWidth.toFixed(2)}m)`, -opWidthPx / 2, -14);

        ctx.restore();
      }
    }

    // 10. Sweet Home 3D: Avatar do Visitante Virtual (1ª Pessoa Walkthrough com Cone de Visão)
    const visitor = project.settings?.visitor || { x: 3.5, y: 3.0, elevation: 1.65, angle: 0 };
    const visitorScreen = metersToScreen(visitor.x, visitor.y);
    const coneRadiusPx = 2.5 * zoom; // 2.5 metros de alcance de visão
    const fovHalfAngle = Math.PI / 5; // ~36 graus para cada lado
    const visitorAngle = visitor.angle || 0;

    ctx.save();
    // 10.1 Cone de visão dourado/translúcido
    const coneGrad = ctx.createRadialGradient(
      visitorScreen.x, visitorScreen.y, 6,
      visitorScreen.x, visitorScreen.y, coneRadiusPx
    );
    coneGrad.addColorStop(0, 'rgba(250, 204, 21, 0.35)');
    coneGrad.addColorStop(0.7, 'rgba(250, 204, 21, 0.12)');
    coneGrad.addColorStop(1, 'rgba(250, 204, 21, 0.0)');

    ctx.beginPath();
    ctx.moveTo(visitorScreen.x, visitorScreen.y);
    ctx.arc(
      visitorScreen.x,
      visitorScreen.y,
      coneRadiusPx,
      visitorAngle - fovHalfAngle,
      visitorAngle + fovHalfAngle
    );
    ctx.closePath();
    ctx.fillStyle = coneGrad;
    ctx.fill();

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 10.2 Halo do corpo do visitante
    ctx.beginPath();
    ctx.arc(visitorScreen.x, visitorScreen.y, 14, 0, Math.PI * 2);
    ctx.fillStyle = isDraggingVisitor ? 'rgba(56, 189, 248, 0.45)' : 'rgba(56, 189, 248, 0.20)';
    ctx.fill();

    // Círculo principal
    ctx.beginPath();
    ctx.arc(visitorScreen.x, visitorScreen.y, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#0284C7';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    // Indicador dos olhos / direção do olhar
    const eyeX = visitorScreen.x + Math.cos(visitorAngle) * 9;
    const eyeY = visitorScreen.y + Math.sin(visitorAngle) * 9;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FBBF24';
    ctx.fill();

    // Badge do visitante
    const visitorBadge = 'Visitante 3D (1.65m)';
    ctx.font = 'bold 10px system-ui, sans-serif';
    const vbW = ctx.measureText(visitorBadge).width;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(visitorScreen.x - vbW / 2 - 4, visitorScreen.y + 13, vbW + 8, 16);
    ctx.strokeStyle = '#0284C7';
    ctx.lineWidth = 1;
    ctx.strokeRect(visitorScreen.x - vbW / 2 - 4, visitorScreen.y + 13, vbW + 8, 16);
    ctx.fillStyle = '#38BDF8';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(visitorBadge, visitorScreen.x, visitorScreen.y + 21);

    ctx.restore();

    // 11. Sweet Home 3D: Rosa dos Ventos (Orientação Solar Norte/Sul/Leste/Oeste)
    if (project.settings?.showCompass !== false) {
      const compX = width - 48;
      const compY = 48;
      const compR = 24;

      ctx.save();
      // Fundo circular glassmorphism
      ctx.beginPath();
      ctx.arc(compX, compY, compR + 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Círculo interno
      ctx.beginPath();
      ctx.arc(compX, compY, compR, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Agulha Norte (vermelha)
      ctx.beginPath();
      ctx.moveTo(compX, compY - compR + 4);
      ctx.lineTo(compX - 5, compY);
      ctx.lineTo(compX, compY - 2);
      ctx.closePath();
      ctx.fillStyle = '#EF4444';
      ctx.fill();

      // Agulha Sul (branca/cinza)
      ctx.beginPath();
      ctx.moveTo(compX, compY + compR - 4);
      ctx.lineTo(compX + 5, compY);
      ctx.lineTo(compX, compY + 2);
      ctx.closePath();
      ctx.fillStyle = '#94A3B8';
      ctx.fill();

      // Letras N, S, L, O
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#EF4444';
      ctx.fillText('N', compX, compY - compR + 10);
      ctx.fillStyle = '#64748B';
      ctx.fillText('S', compX, compY + compR - 10);
      ctx.fillStyle = '#64748B';
      ctx.fillText('L', compX + compR - 10, compY);
      ctx.fillText('O', compX - compR + 10, compY);

      ctx.restore();
    }
  }, [project, toolMode, selectedId, zoom, offset, wallStartPoint, rectStartPoint, cursorMeters, activeItemToPlace, metersToScreen, isDraggingVisitor]);

  // Handle Mouse Events
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;
    const mPos = screenToMeters(clientX, clientY);
    const snappedPos = { x: snap(mPos.x), y: snap(mPos.y) };
    const activeFloor = project.activeFloorIndex || 0;

    // Middle click, Right click, Alt/Shift ou modo 'pan' -> Pan da tela
    if (toolMode === 'pan' || e.button === 1 || e.button === 2 || e.altKey || e.shiftKey) {
      setIsPanning(true);
      setPanStart({ x: clientX - offset.x, y: clientY - offset.y });
      return;
    }

    if (activeItemToPlace) {
      // Place furniture item ou escada no pavimento ativo
      const newItem: PlacedFurnitureItem = {
        ...activeItemToPlace,
        id: uuidv4(),
        floorIndex: activeFloor,
        position: { x: snappedPos.x, y: snappedPos.y, z: activeItemToPlace.position?.z || 0 },
      };
      onUpdateProject({
        ...project,
        items: [...project.items, newItem],
      });
      onSelect('furniture', newItem.id);
      if (onItemPlaced) onItemPlaced();
      return;
    }

    if (toolMode === 'wall' || toolMode === 'mureta') {
      if (!wallStartPoint) {
        setWallStartPoint(snappedPos);
      } else {
        // Finish wall / mureta no pavimento ativo
        const isMureta = toolMode === 'mureta';
        const newWall: Wall = {
          id: uuidv4(),
          start: wallStartPoint,
          end: snappedPos,
          floorIndex: activeFloor,
          thickness: project.settings?.wallDefaultThickness || 0.15,
          height: isMureta ? 1.00 : (project.settings?.wallDefaultHeight || 2.80),
          color: '#F1F5F9',
          finishId: 'paint_white',
          isHalfWall: isMureta,
          capFinishId: isMureta ? 'granite_black' : undefined,
          capColor: isMureta ? '#1E293B' : undefined,
          capThickness: isMureta ? 0.035 : undefined,
        };
        onUpdateProject({
          ...project,
          walls: [...project.walls, newWall],
        });
        setWallStartPoint(snappedPos); // Continue chaining walls
      }
      return;
    }

    if (toolMode === 'room_rect') {
      if (!rectStartPoint) {
        setRectStartPoint(snappedPos);
      } else {
        // Create 4 walls and 1 room no pavimento ativo
        const x1 = Math.min(rectStartPoint.x, snappedPos.x);
        const y1 = Math.min(rectStartPoint.y, snappedPos.y);
        const x2 = Math.max(rectStartPoint.x, snappedPos.x);
        const y2 = Math.max(rectStartPoint.y, snappedPos.y);
        const thick = project.settings?.wallDefaultThickness || 0.15;
        const h = project.settings?.wallDefaultHeight || 2.80;

        const w1: Wall = { id: uuidv4(), start: { x: x1, y: y1 }, end: { x: x2, y: y1 }, thickness: thick, height: h, color: '#F1F5F9', finishId: 'paint_white', floorIndex: activeFloor };
        const w2: Wall = { id: uuidv4(), start: { x: x2, y: y1 }, end: { x: x2, y: y2 }, thickness: thick, height: h, color: '#F1F5F9', finishId: 'paint_white', floorIndex: activeFloor };
        const w3: Wall = { id: uuidv4(), start: { x: x2, y: y2 }, end: { x: x1, y: y2 }, thickness: thick, height: h, color: '#F1F5F9', finishId: 'paint_white', floorIndex: activeFloor };
        const w4: Wall = { id: uuidv4(), start: { x: x1, y: y2 }, end: { x: x1, y: y1 }, thickness: thick, height: h, color: '#F1F5F9', finishId: 'paint_white', floorIndex: activeFloor };

        const area = (x2 - x1) * (y2 - y1);
        const perimeter = 2 * ((x2 - x1) + (y2 - y1));
        const newRoom: RoomZone = {
          id: uuidv4(),
          name: 'Novo Cômodo',
          polygon: [{ x: x1, y: y1 }, { x: x2, y: y1 }, { x: x2, y: y2 }, { x: x1, y: y2 }],
          floorFinishId: 'floor_porcelain_white',
          wallFinishId: 'paint_white',
          wallColor: '#F8FAFC',
          areaM2: area,
          perimeterM: perimeter,
          floorIndex: activeFloor,
        };

        onUpdateProject({
          ...project,
          walls: [...project.walls, w1, w2, w3, w4],
          rooms: [...project.rooms, newRoom],
        });
        setRectStartPoint(null);
      }
      return;
    }

    if (
      toolMode === 'door' || 
      toolMode === 'door_glass' || 
      toolMode === 'passage' || 
      toolMode === 'pass_through' || 
      toolMode === 'window'
    ) {
      // Find nearest wall no pavimento ativo
      let closestWall: Wall | null = null;
      let minDistance = 1.2; // 1.2 meters snap radius
      let bestPosition = 0;

      const floorWalls = project.walls.filter(w => (w.floorIndex ?? 0) === activeFloor);
      floorWalls.forEach(wall => {
        const dx = wall.end.x - wall.start.x;
        const dy = wall.end.y - wall.start.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        if (length < 0.1) return;

        // Project point onto line
        const u = ((mPos.x - wall.start.x) * dx + (mPos.y - wall.start.y) * dy) / (length * length);
        if (u >= 0 && u <= 1) {
          const projX = wall.start.x + u * dx;
          const projY = wall.start.y + u * dy;
          const dist = Math.sqrt((mPos.x - projX) ** 2 + (mPos.y - projY) ** 2);
          if (dist < minDistance) {
            minDistance = dist;
            closestWall = wall;
            bestPosition = u * length;
          }
        }
      });

      if (closestWall) {
        const wallObj: Wall = closestWall;
        let newOpening: Opening;

        if (toolMode === 'door_glass') {
          newOpening = {
            id: uuidv4(),
            wallId: wallObj.id,
            floorIndex: activeFloor,
            type: 'door_glass_sliding',
            position: snap(bestPosition, 0.10),
            width: 1.80,
            height: 2.10,
            elevation: 0,
            frameColor: '#1E293B',
            glassColor: '#BAE6FD',
            glassOpacity: 0.35,
          };
        } else if (toolMode === 'passage') {
          newOpening = {
            id: uuidv4(),
            wallId: wallObj.id,
            floorIndex: activeFloor,
            type: 'opening_passage',
            position: snap(bestPosition, 0.10),
            width: 0.90,
            height: 2.10,
            elevation: 0,
            frameColor: '#F8FAFC',
          };
        } else if (toolMode === 'pass_through') {
          newOpening = {
            id: uuidv4(),
            wallId: wallObj.id,
            floorIndex: activeFloor,
            type: 'pass_through',
            position: snap(bestPosition, 0.10),
            width: 1.20,
            height: 1.00,
            elevation: 0.95,
            countertopMaterial: 'granite',
            countertopColor: '#1E293B',
            countertopFinishName: 'Granito Preto São Gabriel',
            countertopDepth: 0.38,
          };
        } else if (toolMode === 'window') {
          newOpening = {
            id: uuidv4(),
            wallId: wallObj.id,
            floorIndex: activeFloor,
            type: 'window_standard',
            position: snap(bestPosition, 0.10),
            width: 1.40,
            height: 1.20,
            elevation: 1.00,
          };
        } else {
          newOpening = {
            id: uuidv4(),
            wallId: wallObj.id,
            floorIndex: activeFloor,
            type: 'door_single',
            position: snap(bestPosition, 0.10),
            width: 0.80,
            height: 2.10,
            elevation: 0,
          };
        }

        onUpdateProject({
          ...project,
          openings: [...project.openings, newOpening],
        });
        onSelect('opening', newOpening.id);
      }
      return;
    }

    // Default: Selection mode
    // -1. Intercepta clique no Avatar do Visitante Virtual (Sweet Home 3D)
    if (toolMode === 'select') {
      const visitor = project.settings?.visitor || { x: 3.5, y: 3.0, elevation: 1.65, angle: 0 };
      const visitorScreen = metersToScreen(visitor.x, visitor.y);
      const distVisitor = Math.hypot(clientX - visitorScreen.x, clientY - visitorScreen.y);
      if (distVisitor <= 20) {
        setIsDraggingVisitor(true);
        return;
      }
    }

    // 0. Intercepta clique nos manípulos A ou B da parede selecionada
    if (selectedId && toolMode === 'select') {
      const activeWall = project.walls.find(w => w.id === selectedId);
      if (activeWall) {
        const p1 = metersToScreen(activeWall.start.x, activeWall.start.y);
        const p2 = metersToScreen(activeWall.end.x, activeWall.end.y);
        const distA = Math.hypot(clientX - p1.x, clientY - p1.y);
        const distB = Math.hypot(clientX - p2.x, clientY - p2.y);
        if (distA <= 15) {
          setDraggingWallVertex({ wallId: activeWall.id, vertex: 'start' });
          return;
        }
        if (distB <= 15) {
          setDraggingWallVertex({ wallId: activeWall.id, vertex: 'end' });
          return;
        }
      }
    }

    // 1. Check furniture items no pavimento ativo
    const floorItems = project.items.filter(it => (it.floorIndex ?? 0) === activeFloor);
    for (const item of [...floorItems].reverse()) {
      const halfW = item.dimensions.width / 2;
      const halfD = item.dimensions.depth / 2;
      if (
        mPos.x >= item.position.x - halfW &&
        mPos.x <= item.position.x + halfW &&
        mPos.y >= item.position.y - halfD &&
        mPos.y <= item.position.y + halfD
      ) {
        onSelect('furniture', item.id);
        setIsDraggingItem(true);
        setDragItemOffset({
          x: mPos.x - item.position.x,
          y: mPos.y - item.position.y,
        });
        return;
      }
    }

    // 2. Check walls no pavimento ativo
    const floorWalls = project.walls.filter(w => (w.floorIndex ?? 0) === activeFloor);
    for (const wall of floorWalls) {
      const dx = wall.end.x - wall.start.x;
      const dy = wall.end.y - wall.start.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      if (length < 0.05) continue;
      const u = ((mPos.x - wall.start.x) * dx + (mPos.y - wall.start.y) * dy) / (length * length);
      if (u >= 0 && u <= 1) {
        const projX = wall.start.x + u * dx;
        const projY = wall.start.y + u * dy;
        const dist = Math.sqrt((mPos.x - projX) ** 2 + (mPos.y - projY) ** 2);
        if (dist <= Math.max(0.20, (wall.thickness || 0.15) * 1.5)) {
          onSelect('wall', wall.id);
          setDraggingWall({
            wallId: wall.id,
            startPos: { x: snappedPos.x, y: snappedPos.y },
            initialStart: { ...wall.start },
            initialEnd: { ...wall.end },
          });
          return;
        }
      }
    }

    // 3. Check rooms no pavimento ativo (Arrastar cômodo inteiro)
    const floorRooms = project.rooms.filter(r => (r.floorIndex ?? 0) === activeFloor);
    for (const room of floorRooms) {
      if (isPointInsidePolygon(mPos, room.polygon)) {
        onSelect('room', room.id);

        // Identificar paredes que formam o perímetro deste cômodo
        const roomWalls = floorWalls.filter(w => {
          const isStartOnPoly = room.polygon.some(p => Math.hypot(p.x - w.start.x, p.y - w.start.y) < 0.20);
          const isEndOnPoly = room.polygon.some(p => Math.hypot(p.x - w.end.x, p.y - w.end.y) < 0.20);
          return isStartOnPoly && isEndOnPoly;
        });

        // Identificar móveis / escadas dentro deste cômodo
        const containedItems = floorItems.filter(it => 
          isPointInsidePolygon({ x: it.position.x, y: it.position.y }, room.polygon)
        );

        setDraggingRoom({
          roomId: room.id,
          startPos: { x: snappedPos.x, y: snappedPos.y },
          initialPolygon: room.polygon.map(p => ({ ...p })),
          initialWalls: roomWalls.map(w => ({ id: w.id, start: { ...w.start }, end: { ...w.end } })),
          initialItems: containedItems.map(it => ({ id: it.id, pos: { ...it.position } })),
        });
        return;
      }
    }

    // Clicou no espaço vazio: desseleciona e inicia pan se o usuário arrastar
    onSelect(null, null);
    setIsPanning(true);
    setPanStart({ x: clientX - offset.x, y: clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    if (isPanning) {
      setOffset({
        x: clientX - panStart.x,
        y: clientY - panStart.y,
      });
      return;
    }

    const mPos = screenToMeters(clientX, clientY);
    const snapped = { x: snap(mPos.x), y: snap(mPos.y) };
    setCursorMeters(snapped);

    // Sweet Home 3D: Arrastar Visitante Virtual pela planta 2D
    if (isDraggingVisitor) {
      onUpdateProject({
        ...project,
        settings: {
          ...project.settings,
          visitor: {
            ...(project.settings?.visitor || { elevation: 1.65, angle: 0 }),
            x: snapped.x,
            y: snapped.y,
          },
        },
      });
      return;
    }

    // Arrastar cômodo completo (polígono, paredes do contorno e móveis internos)
    if (draggingRoom) {
      const dx = snapped.x - draggingRoom.startPos.x;
      const dy = snapped.y - draggingRoom.startPos.y;

      const updatedRooms = project.rooms.map(room => {
        if (room.id !== draggingRoom.roomId) return room;
        return {
          ...room,
          polygon: draggingRoom.initialPolygon.map(p => ({
            x: Number((p.x + dx).toFixed(2)),
            y: Number((p.y + dy).toFixed(2)),
          })),
        };
      });

      const wallMap = new Map(draggingRoom.initialWalls.map(w => [w.id, w]));
      const updatedWalls = project.walls.map(w => {
        const init = wallMap.get(w.id);
        if (!init) return w;
        return {
          ...w,
          start: {
            x: Number((init.start.x + dx).toFixed(2)),
            y: Number((init.start.y + dy).toFixed(2)),
          },
          end: {
            x: Number((init.end.x + dx).toFixed(2)),
            y: Number((init.end.y + dy).toFixed(2)),
          },
        };
      });

      const itemMap = new Map(draggingRoom.initialItems.map(it => [it.id, it]));
      const updatedItems = project.items.map(it => {
        const init = itemMap.get(it.id);
        if (!init) return it;
        return {
          ...it,
          position: {
            ...it.position,
            x: Number((init.pos.x + dx).toFixed(2)),
            y: Number((init.pos.y + dy).toFixed(2)),
          },
        };
      });

      onUpdateProject({
        ...project,
        rooms: updatedRooms,
        walls: updatedWalls,
        items: updatedItems,
      });
      return;
    }

    // Arrastar parede completa
    if (draggingWall) {
      const dx = snapped.x - draggingWall.startPos.x;
      const dy = snapped.y - draggingWall.startPos.y;

      const newStart = {
        x: Number((draggingWall.initialStart.x + dx).toFixed(2)),
        y: Number((draggingWall.initialStart.y + dy).toFixed(2)),
      };
      const newEnd = {
        x: Number((draggingWall.initialEnd.x + dx).toFixed(2)),
        y: Number((draggingWall.initialEnd.y + dy).toFixed(2)),
      };

      const updatedWalls = project.walls.map(w => {
        if (w.id === draggingWall.wallId) {
          return { ...w, start: newStart, end: newEnd };
        }
        return w;
      });

      onUpdateProject({
        ...project,
        walls: updatedWalls,
      });
      return;
    }

    // Dragging wall vertex (redimensionamento interativo de parede via Ponta A ou B)
    if (draggingWallVertex) {
      const activeWall = project.walls.find(w => w.id === draggingWallVertex.wallId);
      if (activeWall) {
        let snappedX = snap(mPos.x, 0.05);
        let snappedY = snap(mPos.y, 0.05);

        const otherVertex = draggingWallVertex.vertex === 'start' ? activeWall.end : activeWall.start;
        // Guia ortogonal automática (alinhamento preciso em 0° ou 90°)
        if (Math.abs(snappedX - otherVertex.x) < 0.12) {
          snappedX = otherVertex.x;
        }
        if (Math.abs(snappedY - otherVertex.y) < 0.12) {
          snappedY = otherVertex.y;
        }

        // Impede parede com comprimento zero
        if (Math.hypot(snappedX - otherVertex.x, snappedY - otherVertex.y) >= 0.20) {
          const newPos = { x: Number(snappedX.toFixed(3)), y: Number(snappedY.toFixed(3)) };
          const oldPos = draggingWallVertex.vertex === 'start' ? activeWall.start : activeWall.end;

          const updatedWalls = project.walls.map(w => {
            if (w.id === activeWall.id) {
              return draggingWallVertex.vertex === 'start'
                ? { ...w, start: newPos }
                : { ...w, end: newPos };
            }
            // Manter junções com outras paredes conectadas
            let wStart = { ...w.start };
            let wEnd = { ...w.end };
            if (Math.hypot(w.start.x - oldPos.x, w.start.y - oldPos.y) < 0.08) {
              wStart = { ...newPos };
            }
            if (Math.hypot(w.end.x - oldPos.x, w.end.y - oldPos.y) < 0.08) {
              wEnd = { ...newPos };
            }
            return { ...w, start: wStart, end: wEnd };
          });

          // Atualizar polígonos de cômodos conectados
          const updatedRooms = project.rooms.map(room => ({
            ...room,
            polygon: room.polygon.map(pt => 
              Math.hypot(pt.x - oldPos.x, pt.y - oldPos.y) < 0.08 ? { ...newPos } : pt
            ),
          }));

          onUpdateProject({
            ...project,
            walls: updatedWalls,
            rooms: updatedRooms,
          });
        }
      }
      return;
    }

    // Dragging selected furniture item
    if (isDraggingItem && selectedId) {
      const newX = snap(mPos.x - dragItemOffset.x);
      const newY = snap(mPos.y - dragItemOffset.y);
      onUpdateProject({
        ...project,
        items: project.items.map(it => 
          it.id === selectedId 
            ? { ...it, position: { ...it.position, x: newX, y: newY } } 
            : it
        ),
      });
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setIsDraggingItem(false);
    setIsDraggingVisitor(false);
    setDraggingWallVertex(null);
    setDraggingRoom(null);
    setDraggingWall(null);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();

    // Zoom via Ctrl/Meta (gesto de pinch no trackpad do Mac ou Ctrl+Scroll)
    if (e.ctrlKey || e.metaKey) {
      const zoomFactor = e.deltaY < 0 ? 1.10 : 0.90;
      const newZoom = Math.min(Math.max(zoom * zoomFactor, 20), 250);

      // Zoom em direção ao cursor do mouse
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      setOffset({
        x: mouseX - (mouseX - offset.x) * (newZoom / zoom),
        y: mouseY - (mouseY - offset.y) * (newZoom / zoom),
      });
      setZoom(newZoom);
    } else {
      // Rolagem suave e intuitiva (Pan da tela / Rolar o cômodo na tela)
      setOffset(prev => ({
        x: prev.x - e.deltaX,
        y: prev.y - e.deltaY,
      }));
    }
  };

  // Touch Handlers para Celulares e Tablets (1 toque = desenhar/arrastar/pan, 2 toques = pinch zoom & pan)
  const touchStateRef = useRef<{
    initialDist?: number;
    initialZoom?: number;
    initialCenter?: { x: number; y: number };
    initialOffset?: { x: number; y: number };
  }>({});

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 2) {
      // 2 dedos: gesto de pinça para Zoom e Pan simultâneo
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const center = {
        x: (t1.clientX + t2.clientX) / 2,
        y: (t1.clientY + t2.clientY) / 2,
      };
      touchStateRef.current = {
        initialDist: dist,
        initialZoom: zoom,
        initialCenter: center,
        initialOffset: { ...offset },
      };
      setIsPanning(true);
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      handleMouseDown({
        clientX: touch.clientX,
        clientY: touch.clientY,
        button: 0,
        altKey: false,
        shiftKey: false,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as any);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 2 && touchStateRef.current.initialDist) {
      // Pinch to zoom no tablet/celular
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
      const ratio = dist / touchStateRef.current.initialDist;
      const newZoom = Math.min(Math.max((touchStateRef.current.initialZoom || 65) * ratio, 20), 250);
      setZoom(newZoom);

      const center = {
        x: (t1.clientX + t2.clientX) / 2,
        y: (t1.clientY + t2.clientY) / 2,
      };
      if (touchStateRef.current.initialCenter && touchStateRef.current.initialOffset) {
        const dx = center.x - touchStateRef.current.initialCenter.x;
        const dy = center.y - touchStateRef.current.initialCenter.y;
        setOffset({
          x: touchStateRef.current.initialOffset.x + dx,
          y: touchStateRef.current.initialOffset.y + dy,
        });
      }
      return;
    }

    if (e.touches.length === 1) {
      const touch = e.touches[0];
      handleMouseMove({
        clientX: touch.clientX,
        clientY: touch.clientY,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as any);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length < 2) {
      touchStateRef.current = {};
    }
    handleMouseUp();
  };

  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-slate-950">
      <canvas
        ref={canvasRef}
        className={`w-full h-full ${getCursorClass()}`}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        style={{ touchAction: 'none' }}
        onWheel={handleWheel}
        onContextMenu={e => e.preventDefault()}
        onDragOver={e => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }}
        onDrop={e => {
          e.preventDefault();
          const rect = canvasRef.current?.getBoundingClientRect();
          if (!rect) return;
          const clientX = e.clientX - rect.left;
          const clientY = e.clientY - rect.top;
          const mPos = screenToMeters(clientX, clientY);
          const rawItem = e.dataTransfer.getData('application/json');
          if (!rawItem) return;
          try {
            const catItem = JSON.parse(rawItem);
            const activeFloor = project.activeFloorIndex || 0;
            const newItem: PlacedFurnitureItem = {
              id: uuidv4(),
              catalogId: catItem.id,
              name: catItem.name,
              category: catItem.category,
              floorIndex: activeFloor,
              position: { x: snap(mPos.x), y: snap(mPos.y), z: catItem.defaultElevation || 0 },
              rotation: 0,
              dimensions: { ...catItem.defaultDimensions },
              color: catItem.defaultColor,
              material: catItem.material,
              estimatedPrice: catItem.estimatedPrice,
              notes: catItem.description,
            };
            onUpdateProject({
              ...project,
              items: [...project.items, newItem],
            });
            onSelect('furniture', newItem.id);
          } catch (err) {}
        }}
      />

      {/* Floating HUD info & Navigation Controls */}
      <div className="absolute bottom-3 left-3 right-3 sm:right-auto flex flex-wrap items-center justify-between sm:justify-start gap-2 pointer-events-auto">
        <div className="bg-slate-900/90 backdrop-blur border border-slate-800 rounded-lg px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs text-slate-300 flex items-center gap-2 sm:gap-3 shadow-lg">
          <span className="font-semibold text-sky-400 bg-sky-950/60 px-1.5 sm:px-2 py-0.5 rounded border border-sky-800/60 text-[10px] sm:text-xs">
            {(project.activeFloorIndex || 0) === 0 ? 'Térreo' : `${project.activeFloorIndex}º Pavimento`}
          </span>
          <span className="hidden sm:inline">X: {cursorMeters.x.toFixed(2)} m</span>
          <span className="hidden sm:inline">Y: {cursorMeters.y.toFixed(2)} m</span>
          <span>Zoom: {Math.round((zoom / 65) * 100)}%</span>
        </div>

        {/* Quick Zoom & Reset Controls */}
        <div className="bg-slate-900/90 backdrop-blur border border-slate-800 rounded-lg p-1 flex items-center gap-1 shadow-lg">
          <button
            onClick={handleZoomIn}
            className="p-1 sm:p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded transition touch-manipulation"
            title="Aumentar Zoom (+)"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1 sm:p-1.5 hover:bg-slate-800 text-slate-300 hover:text-white rounded transition touch-manipulation"
            title="Diminuir Zoom (-)"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <div className="h-3.5 w-px bg-slate-800 mx-0.5" />
          <button
            onClick={handleCenterView}
            className="px-2 py-1 hover:bg-slate-800 text-sky-400 hover:text-sky-300 font-medium text-xs rounded transition flex items-center gap-1 touch-manipulation"
            title="Centralizar planta na tela"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span className="text-[11px] sm:text-xs">Centralizar</span>
          </button>
          <div className="h-3.5 w-px bg-slate-800 mx-0.5" />
          <button
            onClick={handleToggleDimensions}
            className={`px-2 py-1 rounded text-xs font-semibold transition flex items-center gap-1 touch-manipulation ${
              project.settings?.showDimensions !== false
                ? 'bg-sky-600/90 text-white shadow'
                : 'hover:bg-slate-800 text-slate-400 hover:text-white'
            }`}
            title="Ligar/Desligar cotas de medidas automáticas (Sweet Home 3D)"
          >
            <Ruler className="h-3.5 w-3.5" />
            <span className="text-[11px] sm:text-xs">Cotas: {project.settings?.showDimensions !== false ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// Point-in-polygon algorithm
function isPointInsidePolygon(point: Point2D, polygon: Point2D[]): boolean {
  if (!polygon || polygon.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y;
    const xj = polygon[j].x, yj = polygon[j].y;
    const intersect = ((yi > point.y) !== (yj > point.y))
      && (point.x < (xj - xi) * (point.y - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';
import type { Renovation3DProject, PanoramaPoint } from '@/lib/types-renovation-3d';
import { buildSceneFromProject } from './planner-three-builder';
import {
  applyRoomEnvironment,
  configureRealisticRenderer,
  configureSunShadow,
  createRealisticComposer,
  disposeRoomEnvironment,
} from './planner-realism';
import { Button } from '@/components/ui/button';
import { 
  Camera, 
  Compass, 
  MapPin, 
  Maximize2, 
  Minimize2, 
  ChevronRight, 
  Plus 
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface Planner360ViewerProps {
  project: Renovation3DProject;
  onUpdateProject: (updated: Renovation3DProject) => void;
}

export function Planner360Viewer({ project, onUpdateProject }: Planner360ViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  // Active viewpoint
  const points = project.panoramaPoints && project.panoramaPoints.length > 0 
    ? project.panoramaPoints 
    : [{ id: 'default', name: 'Centro do Ambiente', position: { x: 3.5, y: 2.5 }, height: 1.60 }];

  const [activePointId, setActivePointId] = useState<string>(points[0]?.id || 'default');
  const [compassHeading, setCompassHeading] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Mouse drag rotation state
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lonRef = useRef<number>(0);
  const latRef = useRef<number>(0);

  // Initialize 360 Camera & Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0A0E17');
    sceneRef.current = scene;

    // 2. Camera (Wide-angle field of view for 360 panorama immersion)
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 80);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    configureRealisticRenderer(renderer, 1.0);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Iluminação do tour 360: luz indireta do mapa de ambiente + sol com sombras
    applyRoomEnvironment(scene, renderer, 0.7);

    const ambient = new THREE.AmbientLight(0xFFFFFF, 0.3);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xFFF4E0, 2.6);
    sun.position.set(9, 12, 7);
    configureSunShadow(sun, 14);
    scene.add(sun);

    const softFill = new THREE.DirectionalLight(0x93C5FD, 0.3);
    softFill.position.set(-8, 6, -8);
    scene.add(softFill);

    // Warm ceiling spot
    const pointLight = new THREE.PointLight(0xFDE68A, 1.2, 12);
    pointLight.position.set(3.5, 2.6, 2.5);
    scene.add(pointLight);

    // Position camera at active viewpoint
    const currentPt = points.find(p => p.id === activePointId) || points[0];
    if (currentPt) {
      camera.position.set(currentPt.position.x, currentPt.height || 1.60, currentPt.position.y);
    }

    // Build scene (with full walls for realism inside 360)
    const fullWallProject: Renovation3DProject = {
      ...project,
      settings: {
        ...project.settings,
        ceilingCutout: false, // Inside 360 mode we want full immersion
      },
      // No tour 360° o teto sempre aparece: olhar para cima e ver o "vazio" quebra a imersão
      rooms: project.rooms.map(r => ({ ...r, showCeiling: true })),
    };
    buildSceneFromProject(scene, fullWallProject, null);

    const composer = createRealisticComposer(renderer, scene, camera, width, height);

    // Render loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Clamp vertical pitch (-85 to +85 degrees)
      latRef.current = Math.max(-85, Math.min(85, latRef.current));
      const phi = THREE.MathUtils.degToRad(90 - latRef.current);
      const theta = THREE.MathUtils.degToRad(lonRef.current);

      const targetX = camera.position.x + Math.sin(phi) * Math.cos(theta);
      const targetY = camera.position.y + Math.cos(phi);
      const targetZ = camera.position.z + Math.sin(phi) * Math.sin(theta);

      camera.lookAt(targetX, targetY, targetZ);
      composer.render();

      // Heading for compass
      const normalizedLon = ((lonRef.current % 360) + 360) % 360;
      setCompassHeading(Math.round(normalizedLon));
    };
    animate();

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
      composer.setSize(newW, newH);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      composer.dispose();
      disposeRoomEnvironment(renderer);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [project, activePointId]);

  // Pointer drag to look around 360°
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;

    const deltaX = e.clientX - previousMousePositionRef.current.x;
    const deltaY = e.clientY - previousMousePositionRef.current.y;

    lonRef.current -= deltaX * 0.22;
    latRef.current += deltaY * 0.22;

    previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  // Switch viewpoint
  const handleSwitchPoint = (point: PanoramaPoint) => {
    setActivePointId(point.id);
    if (cameraRef.current) {
      cameraRef.current.position.set(point.position.x, point.height || 1.60, point.position.y);
    }
  };

  // Add new viewpoint at center of room
  const handleAddViewpoint = () => {
    const newPt: PanoramaPoint = {
      id: uuidv4(),
      name: `Ponto ${project.panoramaPoints.length + 1}`,
      position: { x: 3.0, y: 2.0 },
      height: 1.60,
    };
    onUpdateProject({
      ...project,
      panoramaPoints: [...(project.panoramaPoints || []), newPt],
    });
    setActivePointId(newPt.id);
  };

  // Snapshot 360 photo
  const handleCaptureSnapshot = () => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const dataUrl = renderer.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `${project.name.toLowerCase().replace(/\s+/g, '-')}-360-tour.png`;
    link.href = dataUrl;
    link.click();
  };

  // Fullscreen
  const handleToggleFullscreen = () => {
    const el = containerRef.current?.parentElement;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div className="relative w-full h-full select-none overflow-hidden bg-slate-950">
      <div
        ref={containerRef}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      />

      {/* Top Right HUD: Compass & Actions */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 sm:gap-3">
        {/* Compass Widget */}
        <div className="flex items-center gap-1.5 bg-slate-900/85 backdrop-blur border border-slate-800 rounded-full px-2.5 py-1 text-xs text-slate-200 shadow-xl">
          <Compass 
            className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-sky-400 transition-transform duration-75" 
            style={{ transform: `rotate(${-compassHeading}deg)` }}
          />
          <span className="font-mono text-xs">{compassHeading}°</span>
          <span className="text-slate-400 font-semibold text-xs">
            {compassHeading >= 315 || compassHeading < 45 ? 'N' :
             compassHeading >= 45 && compassHeading < 135 ? 'L' :
             compassHeading >= 135 && compassHeading < 225 ? 'S' : 'O'}
          </span>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="h-7 sm:h-8 px-2 sm:px-3 text-xs border-slate-700 bg-slate-900/80 text-white hover:bg-slate-800"
          onClick={handleCaptureSnapshot}
          title="Tirar Foto 360"
        >
          <Camera className="h-3.5 w-3.5 sm:mr-1" />
          <span className="hidden sm:inline">Foto 360</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="h-7 w-7 sm:h-8 sm:w-8 p-0 border-slate-700 bg-slate-900/80 text-white hover:bg-slate-800"
          onClick={handleToggleFullscreen}
          title="Tela Cheia"
        >
          {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
        </Button>
      </div>

      {/* Bottom Center: Viewpoints Bar */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:gap-2 bg-slate-900/90 backdrop-blur border border-slate-800 rounded-xl p-1 sm:p-1.5 shadow-2xl max-w-[calc(100vw-24px)] overflow-x-auto hide-scrollbar">
        <div className="text-xs font-medium text-slate-400 px-2 flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-sky-400" />
          Pontos 360:
        </div>

        {points.map((pt) => {
          const isActive = pt.id === activePointId;
          return (
            <button
              key={pt.id}
              onClick={() => handleSwitchPoint(pt)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                isActive 
                  ? 'bg-sky-500 text-white shadow-md' 
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {pt.name}
            </button>
          );
        })}

        <button
          onClick={handleAddViewpoint}
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          title="Adicionar Novo Ponto 360"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Instructions Overlay */}
      <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 flex items-center gap-3">
        <span>🔄 Arraste para olhar em 360°</span>
        <span>👁️ Altura da visão: 1.60 m (Escala Humana)</span>
      </div>
    </div>
  );
}

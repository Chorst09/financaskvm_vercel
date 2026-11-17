"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Renovation3DProject } from '@/lib/types-renovation-3d';
import { buildSceneFromProject } from './planner-three-builder';
import { Button } from '@/components/ui/button';
import { 
  Camera, 
  RotateCcw, 
  Layers, 
  Maximize2, 
  Sun, 
  Moon, 
  Eye,
  Sparkles
} from 'lucide-react';

interface Planner3DCanvasProps {
  project: Renovation3DProject;
  selectedId: string | null;
  onSelect: (type: 'wall' | 'furniture' | 'room' | 'opening' | null, id: string | null) => void;
  onUpdateProject: (updated: Renovation3DProject) => void;
}

export function Planner3DCanvas({
  project,
  selectedId,
  onSelect,
  onUpdateProject,
}: Planner3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const interactiveObjectsRef = useRef<THREE.Object3D[]>([]);

  const [isReady, setIsReady] = useState(false);
  const [isNightMode, setIsNightMode] = useState(project.settings?.lightingMode === 'night');
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const nightLightsGroupRef = useRef<THREE.Group | null>(null);

  // Initialize Three.js scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isNightMode ? '#050811' : '#0B0F19');
    scene.fog = new THREE.FogExp2(isNightMode ? '#050811' : '#0B0F19', 0.025);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(10, 8, 12);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Orbit Controls (Configurado para Mouse e Touch em Celulares / Tablets)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.02; // Don't go below floor
    controls.minDistance = 1;
    controls.maxDistance = 40;
    controls.target.set(3.5, 0.5, 2.5);
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controlsRef.current = controls;

    // 5. Lighting System (Day / Night)
    const ambientLight = new THREE.AmbientLight(isNightMode ? 0x1E293B : 0xFFFFFF, isNightMode ? 0.35 : 0.75);
    scene.add(ambientLight);
    ambientLightRef.current = ambientLight;

    const sunLight = new THREE.DirectionalLight(0xFFFBEB, isNightMode ? 0.15 : 1.4);
    sunLight.position.set(12, 16, 8);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 40;
    sunLight.shadow.camera.left = -12;
    sunLight.shadow.camera.right = 12;
    sunLight.shadow.camera.top = 12;
    sunLight.shadow.camera.bottom = -12;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    sunLightRef.current = sunLight;

    const fillLight = new THREE.DirectionalLight(0x93C5FD, isNightMode ? 0.1 : 0.5);
    fillLight.position.set(-10, 8, -10);
    scene.add(fillLight);

    // Warm Interior Spots for Cozy Ambiance
    const nightGroup = new THREE.Group();
    const warmSpot1 = new THREE.PointLight(0xFDE68A, isNightMode ? 1.8 : 0.5, 10);
    warmSpot1.position.set(3.5, 2.7, 2.5);
    nightGroup.add(warmSpot1);

    const warmSpot2 = new THREE.PointLight(0xFDE68A, isNightMode ? 1.4 : 0.4, 8);
    warmSpot2.position.set(1.5, 2.7, 1.2);
    nightGroup.add(warmSpot2);

    scene.add(nightGroup);
    nightLightsGroupRef.current = nightGroup;

    // 6. Architectural Ground Grid
    const gridHelper = new THREE.GridHelper(30, 30, 0x334155, 0x1E293B);
    gridHelper.position.y = -0.01;
    scene.add(gridHelper);

    // Render loop
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();
    setIsReady(true);

    // Resize handler
    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild scene when project data changes
  useEffect(() => {
    if (!sceneRef.current || !isReady) return;
    const { interactiveObjects } = buildSceneFromProject(sceneRef.current, project, selectedId);
    interactiveObjectsRef.current = interactiveObjects;
  }, [project, selectedId, isReady]);

  // Handle Raycasting click for selection
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    const camera = cameraRef.current;
    if (!container || !camera) return;

    const rect = container.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(interactiveObjectsRef.current, true);
    if (intersects.length > 0) {
      // Find top object with userData
      let target: THREE.Object3D | null = intersects[0].object;
      while (target && (!target.userData || !target.userData.id)) {
        target = target.parent;
      }
      if (target && target.userData && target.userData.id) {
        onSelect(target.userData.type, target.userData.id);
        return;
      }
    }
    // Clicked background
    onSelect(null, null);
  };

  // Reset view to isometric
  const handleResetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(10, 8, 12);
    controlsRef.current.target.set(3.5, 0.5, 2.5);
    controlsRef.current.update();
  };

  // Top view
  const handleTopView = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(3.5, 15, 2.5);
    controlsRef.current.target.set(3.5, 0, 2.5);
    controlsRef.current.update();
  };

  // Toggle dollhouse cutaway
  const handleToggleCutaway = () => {
    onUpdateProject({
      ...project,
      settings: {
        ...project.settings,
        ceilingCutout: !project.settings?.ceilingCutout,
      },
    });
  };

  // Toggle Day / Night Lighting Mode
  const handleToggleLighting = () => {
    const nextMode = !isNightMode;
    setIsNightMode(nextMode);

    if (sceneRef.current) {
      sceneRef.current.background = new THREE.Color(nextMode ? '#050811' : '#0B0F19');
      if (sceneRef.current.fog) {
        sceneRef.current.fog.color = new THREE.Color(nextMode ? '#050811' : '#0B0F19');
      }
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.color = new THREE.Color(nextMode ? 0x1E293B : 0xFFFFFF);
      ambientLightRef.current.intensity = nextMode ? 0.35 : 0.75;
    }
    if (sunLightRef.current) {
      sunLightRef.current.intensity = nextMode ? 0.15 : 1.4;
    }
    if (nightLightsGroupRef.current) {
      nightLightsGroupRef.current.traverse(child => {
        if ((child as any).isPointLight) {
          (child as any).intensity = nextMode ? 1.8 : 0.4;
        }
      });
    }

    onUpdateProject({
      ...project,
      settings: {
        ...project.settings,
        lightingMode: nextMode ? 'night' : 'day',
      },
    });
  };

  // Take HD Snapshot
  const handleTakeSnapshot = () => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const dataUrl = renderer.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `${project.name.toLowerCase().replace(/\s+/g, '-')}-3d-render.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="relative w-full h-full select-none overflow-hidden bg-slate-950">
      <div 
        ref={containerRef} 
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={handlePointerDown}
      />

      {/* Floating 3D Toolbar (Responsiva para Celulares e Tablets) */}
      <div className="absolute top-3 right-3 flex flex-wrap items-center justify-end gap-1 sm:gap-1.5 bg-slate-900/85 backdrop-blur border border-slate-800 rounded-xl p-1 shadow-xl max-w-[calc(100vw-24px)] overflow-x-auto hide-scrollbar">
        <Button
          variant="ghost"
          size="sm"
          className="h-7 sm:h-8 px-2 text-xs text-slate-300 hover:text-white"
          onClick={handleResetCamera}
          title="Visão Isométrica 3D"
        >
          <RotateCcw className="h-3.5 w-3.5 sm:mr-1" />
          <span className="hidden sm:inline">Isométrica</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="h-7 sm:h-8 px-2 text-xs text-slate-300 hover:text-white"
          onClick={handleTopView}
          title="Vista Superior 3D"
        >
          <Eye className="h-3.5 w-3.5 sm:mr-1" />
          <span className="hidden sm:inline">Topo</span>
        </Button>

        <Button
          variant={project.settings?.ceilingCutout ? 'secondary' : 'ghost'}
          size="sm"
          className="h-7 sm:h-8 px-2 text-xs"
          onClick={handleToggleCutaway}
          title="Alternar Modo Corte / Dollhouse"
        >
          <Layers className="h-3.5 w-3.5 sm:mr-1" />
          <span className="hidden sm:inline">{project.settings?.ceilingCutout ? 'Corte: Ativo' : 'Paredes Altas'}</span>
          <span className="sm:hidden">{project.settings?.ceilingCutout ? 'Corte' : 'Paredes'}</span>
        </Button>

        <Button
          variant={isNightMode ? 'secondary' : 'ghost'}
          size="sm"
          className="h-7 sm:h-8 px-2 text-xs text-amber-300 hover:text-amber-200"
          onClick={handleToggleLighting}
          title="Alternar Iluminação Dia / Noite Acolhedora"
        >
          {isNightMode ? <Moon className="h-3.5 w-3.5 sm:mr-1 text-sky-400" /> : <Sun className="h-3.5 w-3.5 sm:mr-1 text-amber-400" />}
          <span className="hidden sm:inline">{isNightMode ? 'Noite' : 'Dia'}</span>
        </Button>

        <Button
          variant="outline"
          size="sm"
          className="h-7 sm:h-8 px-2 sm:px-2.5 text-xs border-slate-700 bg-slate-800/80 text-white hover:bg-slate-700"
          onClick={handleTakeSnapshot}
          title="Capturar Render em Alta Resolução"
        >
          <Camera className="h-3.5 w-3.5 sm:mr-1" />
          <span>Foto 3D</span>
        </Button>
      </div>

      {/* Instructions HUD */}
      <div className="absolute bottom-3 left-3 right-3 sm:right-auto bg-slate-900/85 backdrop-blur border border-slate-800 rounded-lg px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs text-slate-300 flex items-center justify-between sm:justify-start gap-2 sm:gap-4 shadow-lg pointer-events-none">
        <span className="sm:hidden">📱 1 dedo: Girar 360° • 2 dedos: Zoom e Mover</span>
        <span className="hidden sm:inline">🖱️ Botão Esquerdo: Girar 360°</span>
        <span className="hidden sm:inline">🖱️ Botão Direito: Transladar</span>
        <span className="hidden sm:inline">🔍 Scroll: Zoom</span>
        <span className="hidden md:inline">👆 Toque para selecionar</span>
      </div>
    </div>
  );
}

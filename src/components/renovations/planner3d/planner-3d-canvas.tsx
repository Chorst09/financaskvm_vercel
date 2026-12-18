"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { 
  Renovation3DProject, 
  Camera3DMode, 
  SunTimeOfDay, 
  VirtualVisitor 
} from '@/lib/types-renovation-3d';
import { buildSceneFromProject } from './planner-three-builder';
import {
  applyRoomEnvironment,
  configureRealisticRenderer,
  configureSunShadow,
  createRealisticComposer,
  createShadowGround,
  disposeRoomEnvironment,
  LIGHTING_BALANCE,
  type RealisticComposer,
} from './planner-realism';
import { Button } from '@/components/ui/button';
import { 
  Camera, 
  RotateCcw, 
  Layers, 
  Sun, 
  Moon, 
  Eye, 
  Footprints, 
  Compass, 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight,
  Sunrise,
  SunMedium,
  Sunset,
  Sparkles
} from 'lucide-react';

interface Planner3DCanvasProps {
  project: Renovation3DProject;
  selectedId: string | null;
  onSelect: (type: 'wall' | 'furniture' | 'room' | 'opening' | null, id: string | null) => void;
  onUpdateProject: (updated: Renovation3DProject) => void;
  isSplitView?: boolean;
}

export function Planner3DCanvas({
  project,
  selectedId,
  onSelect,
  onUpdateProject,
  isSplitView = false,
}: Planner3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const interactiveObjectsRef = useRef<THREE.Object3D[]>([]);
  const composerRef = useRef<RealisticComposer | null>(null);

  const [isReady, setIsReady] = useState(false);

  // Sweet Home 3D: Câmera Aérea (Dollhouse Orbit) vs. Visitante Virtual (1ª Pessoa Walkthrough)
  const cameraMode = project.settings?.camera3DMode || 'aerial';
  const sunTime = project.settings?.sunTime || (project.settings?.lightingMode === 'night' ? 'night' : 'noon');

  // Visitante Virtual State (Posição no plano horizontal X e Z do Three.js, e ângulo de visão)
  const defaultVisitor: VirtualVisitor = project.settings?.visitor || {
    x: 3.5,
    y: 2.5,
    elevation: 1.65, // Altura dos olhos humanos em metros
    angle: 0,        // Graus (0 = olhando para o norte/frente)
  };
  const visitorRef = useRef<VirtualVisitor>(defaultVisitor);
  const pitchRef = useRef<number>(0); // Inclinação da cabeça para cima/baixo (-45° a +45°)

  // Luzes
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const nightLightsGroupRef = useRef<THREE.Group | null>(null);

  // Configurar iluminação solar com base no horário do dia (Sweet Home 3D)
  const applySunLighting = useCallback((time: SunTimeOfDay) => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;

    let skyColor = 0x0B0F19;
    let ambientColor = 0xFFFFFF;
    let ambientIntensity = 0.75;
    let sunColor = 0xFFFBEB;
    let sunIntensity = 1.4;
    let sunPos = new THREE.Vector3(12, 16, 8);
    let interiorSpotIntensity = 0.4;

    if (time === 'morning') {
      // 🌅 Sol da Manhã (09:00 - Leste, luz suave, tons amarelados/dourados)
      skyColor = 0x0C192C;
      ambientColor = 0xFDE68A;
      ambientIntensity = 0.70;
      sunColor = 0xFFEDD5;
      sunIntensity = 1.30;
      sunPos.set(16, 10, 6);
      interiorSpotIntensity = 0.3;
    } else if (time === 'noon') {
      // ☀️ Sol a Pino / Meio-dia (12:00 - Luz branca brilhante, sombras nítidas)
      skyColor = 0x0B0F19;
      ambientColor = 0xFFFFFF;
      ambientIntensity = 0.85;
      sunColor = 0xFFFFFF;
      sunIntensity = 1.55;
      sunPos.set(4, 22, 4);
      interiorSpotIntensity = 0.2;
    } else if (time === 'sunset') {
      // 🌇 Entardecer (17:30 - Oeste, luz dourada/alaranjada cênica)
      skyColor = 0x1E1B4B;
      ambientColor = 0xFED7AA;
      ambientIntensity = 0.65;
      sunColor = 0xFB923C;
      sunIntensity = 1.35;
      sunPos.set(-16, 8, 4);
      interiorSpotIntensity = 0.8;
    } else {
      // 🌙 Noite (21:00 - Céu azul escuro, luar suave e spots internos brilhantes)
      skyColor = 0x050811;
      ambientColor = 0x1E293B;
      ambientIntensity = 0.35;
      sunColor = 0x64748B;
      sunIntensity = 0.20;
      sunPos.set(8, 14, 8);
      interiorSpotIntensity = 1.8;
    }

    scene.background = new THREE.Color(skyColor);
    if (scene.fog) scene.fog.color = new THREE.Color(skyColor);

    // Luz indireta realista vem do mapa de ambiente; a luz ambiente "chapada" fica só de apoio
    scene.environmentIntensity = LIGHTING_BALANCE.environment[time] ?? 0.6;

    if (ambientLightRef.current) {
      ambientLightRef.current.color = new THREE.Color(ambientColor);
      ambientLightRef.current.intensity = ambientIntensity * LIGHTING_BALANCE.ambientScale;
    }
    if (sunLightRef.current) {
      sunLightRef.current.color = new THREE.Color(sunColor);
      sunLightRef.current.intensity = sunIntensity * LIGHTING_BALANCE.sunScale;
      sunLightRef.current.position.copy(sunPos);
    }
    if (nightLightsGroupRef.current) {
      nightLightsGroupRef.current.traverse(child => {
        if ((child as any).isPointLight) {
          (child as any).intensity = interiorSpotIntensity;
        }
      });
    }
  }, []);

  // Atualizar câmera em modo Visitante Virtual
  const updateFirstPersonCamera = useCallback(() => {
    const camera = cameraRef.current;
    if (!camera) return;

    const v = visitorRef.current;
    // No Three.js: X = largura, Y = altura do chão (elevação), Z = profundidade (planta Y)
    camera.position.set(v.x, v.elevation || 1.65, v.y);

    const radYaw = (v.angle * Math.PI) / 180;
    const radPitch = (pitchRef.current * Math.PI) / 180;

    // Vetor de direção da visão
    const dirX = Math.sin(radYaw) * Math.cos(radPitch);
    const dirY = Math.sin(radPitch);
    const dirZ = -Math.cos(radYaw) * Math.cos(radPitch);

    const target = new THREE.Vector3(
      v.x + dirX * 5,
      (v.elevation || 1.65) + dirY * 5,
      v.y + dirZ * 5
    );
    camera.lookAt(target);
  }, []);

  // Movimentar o visitante virtual (WASD, Setas ou Botões na tela)
  const moveVisitor = useCallback((forwardStep: number, strafeStep: number, turnAngle: number = 0) => {
    const v = visitorRef.current;
    let newAngle = (v.angle + turnAngle) % 360;
    if (newAngle < 0) newAngle += 360;

    const rad = (newAngle * Math.PI) / 180;
    // Avançar na direção do olhar
    const dx = (Math.sin(rad) * forwardStep) + (Math.cos(rad) * strafeStep);
    const dy = (-Math.cos(rad) * forwardStep) + (Math.sin(rad) * strafeStep);

    const updatedVisitor: VirtualVisitor = {
      x: Number((v.x + dx).toFixed(2)),
      y: Number((v.y + dy).toFixed(2)),
      elevation: v.elevation || 1.65,
      angle: Math.round(newAngle),
    };

    visitorRef.current = updatedVisitor;
    updateFirstPersonCamera();

    // Sincronizar com o projeto para que a Planta 2D atualize a posição do avatar em tempo real
    onUpdateProject({
      ...project,
      settings: {
        ...project.settings,
        visitor: updatedVisitor,
      },
    });
  }, [project, onUpdateProject, updateFirstPersonCamera]);

  // Sincronizar visitante quando vier de fora (ex: arrastado na planta 2D)
  useEffect(() => {
    if (project.settings?.visitor) {
      visitorRef.current = project.settings.visitor;
      if (cameraMode === 'first_person') {
        updateFirstPersonCamera();
      }
    }
  }, [project.settings?.visitor, cameraMode, updateFirstPersonCamera]);

  // Alternar entre Visão Aérea e Visitante Virtual
  const handleToggleCameraMode = (mode: Camera3DMode) => {
    const controls = controlsRef.current;
    const camera = cameraRef.current;
    if (!controls || !camera) return;

    if (mode === 'first_person') {
      controls.enabled = false;
      updateFirstPersonCamera();
    } else {
      controls.enabled = true;
      camera.position.set(10, 8, 12);
      controls.target.set(3.5, 0.5, 2.5);
      controls.update();
    }

    onUpdateProject({
      ...project,
      settings: {
        ...project.settings,
        camera3DMode: mode,
        visitor: visitorRef.current,
      },
    });
  };

  // Alternar ciclo solar Sweet Home 3D (Manhã -> Meio-dia -> Tarde -> Noite)
  const handleCycleSunTime = () => {
    const cycle: SunTimeOfDay[] = ['morning', 'noon', 'sunset', 'night'];
    const nextIdx = (cycle.indexOf(sunTime) + 1) % cycle.length;
    const nextTime = cycle[nextIdx];

    applySunLighting(nextTime);
    onUpdateProject({
      ...project,
      settings: {
        ...project.settings,
        sunTime: nextTime,
        lightingMode: nextTime === 'night' ? 'night' : 'day',
      },
    });
  };

  // Alternar altura de corte de paredes Sweet Home 3D (Paredes Altas 2.8m vs Corte Maquete 1.1m)
  const handleToggleWallCut = () => {
    const isCut = project.settings?.ceilingCutout;
    const nextCut = !isCut;
    onUpdateProject({
      ...project,
      settings: {
        ...project.settings,
        ceilingCutout: nextCut,
        wallCutHeight: 1.10, // Sweet Home 3D padrão 1,10m para visualização de maquete
      },
    });
  };

  // Teclado para navegação do Visitante Virtual (WASD / Setas)
  useEffect(() => {
    if (cameraMode !== 'first_person') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignorar se estiver digitando em input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      const step = 0.35; // metros por passo
      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
        moveVisitor(step, 0, 0);
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        moveVisitor(-step, 0, 0);
      } else if (e.key === 'a' || e.key === 'A') {
        moveVisitor(0, -step, 0);
      } else if (e.key === 'd' || e.key === 'D') {
        moveVisitor(0, step, 0);
      } else if (e.key === 'ArrowLeft') {
        moveVisitor(0, 0, -10); // girar 10 graus à esquerda
      } else if (e.key === 'ArrowRight') {
        moveVisitor(0, 0, 10);  // girar 10 graus à direita
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cameraMode, moveVisitor]);

  // Inicializar cena Three.js
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0B0F19');
    scene.fog = new THREE.FogExp2('#0B0F19', 0.025);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(10, 8, 12);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    configureRealisticRenderer(renderer, LIGHTING_BALANCE.exposure);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    applyRoomEnvironment(scene, renderer);

    // 4. Orbit Controls (para Modo Visão Aérea)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.02; // Não atravessar o chão
    controls.minDistance = 1;
    controls.maxDistance = 45;
    controls.target.set(3.5, 0.5, 2.5);
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controlsRef.current = controls;

    if (cameraMode === 'first_person') {
      controls.enabled = false;
    }

    // 5. Sistema de Iluminação Solar
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.75);
    scene.add(ambientLight);
    ambientLightRef.current = ambientLight;

    const sunLight = new THREE.DirectionalLight(0xFFFBEB, 1.4);
    sunLight.position.set(12, 16, 8);
    configureSunShadow(sunLight, 14);
    scene.add(sunLight);
    sunLightRef.current = sunLight;

    const fillLight = new THREE.DirectionalLight(0x93C5FD, 0.4);
    fillLight.position.set(-10, 8, -10);
    scene.add(fillLight);

    // Spots internos aconchegantes
    const nightGroup = new THREE.Group();
    const warmSpot1 = new THREE.PointLight(0xFDE68A, 0.4, 10);
    warmSpot1.position.set(3.5, 2.7, 2.5);
    nightGroup.add(warmSpot1);

    const warmSpot2 = new THREE.PointLight(0xFDE68A, 0.4, 8);
    warmSpot2.position.set(1.5, 2.7, 1.2);
    nightGroup.add(warmSpot2);

    scene.add(nightGroup);
    nightLightsGroupRef.current = nightGroup;

    // Grade de chão arquitetônica
    const gridHelper = new THREE.GridHelper(30, 30, 0x334155, 0x1E293B);
    gridHelper.position.y = -0.01;
    scene.add(gridHelper);
    // Chão que recebe a sombra da casa
    scene.add(createShadowGround(60));

    // Pós-processamento com oclusão de ambiente (cantos e contato dos móveis)
    const composer = createRealisticComposer(renderer, scene, camera, width, height);
    composerRef.current = composer;

    // Loop de renderização
    let animationFrameId: number;
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (controls.enabled) {
        controls.update();
      }
      composer.render();
    };
    animate();
    setIsReady(true);

    applySunLighting(sunTime);

    // Resize handler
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
      composerRef.current = null;
      disposeRoomEnvironment(renderer);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Reconstruir geometria quando projeto ou seleção mudar
  useEffect(() => {
    if (!sceneRef.current || !isReady) return;
    const { interactiveObjects } = buildSceneFromProject(sceneRef.current, project, selectedId);
    interactiveObjectsRef.current = interactiveObjects;
  }, [project, selectedId, isReady]);

  // Redimensionamento quando alternar split view
  useEffect(() => {
    const container = containerRef.current;
    const renderer = rendererRef.current;
    const camera = cameraRef.current;
    if (!container || !renderer || !camera) return;

    setTimeout(() => {
      const newW = container.clientWidth;
      const newH = container.clientHeight;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
      composerRef.current?.setSize(newW, newH);
    }, 100);
  }, [isSplitView]);

  // Arrastar mouse para olhar em 1ª pessoa
  const isDraggingFirstPerson = useRef(false);
  const lastPointerPos = useRef({ x: 0, y: 0 });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (cameraMode === 'first_person') {
      isDraggingFirstPerson.current = true;
      lastPointerPos.current = { x: e.clientX, y: e.clientY };
      return;
    }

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
      let target: THREE.Object3D | null = intersects[0].object;
      while (target && (!target.userData || !target.userData.id)) {
        target = target.parent;
      }
      if (target && target.userData && target.userData.id) {
        onSelect(target.userData.type, target.userData.id);
        return;
      }
    }
    onSelect(null, null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (cameraMode !== 'first_person' || !isDraggingFirstPerson.current) return;

    const dx = e.clientX - lastPointerPos.current.x;
    const dy = e.clientY - lastPointerPos.current.y;
    lastPointerPos.current = { x: e.clientX, y: e.clientY };

    // Girar ângulo horizontal
    const v = visitorRef.current;
    let newAngle = (v.angle + dx * 0.45) % 360;
    if (newAngle < 0) newAngle += 360;
    v.angle = Math.round(newAngle);

    // Inclinar cabeça para cima/baixo (pitch)
    pitchRef.current = Math.max(-45, Math.min(45, pitchRef.current - dy * 0.35));

    updateFirstPersonCamera();

    onUpdateProject({
      ...project,
      settings: {
        ...project.settings,
        visitor: { ...v },
      },
    });
  };

  const handlePointerUp = () => {
    isDraggingFirstPerson.current = false;
  };

  // Câmera Isométrica
  const handleResetCamera = () => {
    if (cameraMode === 'first_person') {
      handleToggleCameraMode('aerial');
    }
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(10, 8, 12);
    controlsRef.current.target.set(3.5, 0.5, 2.5);
    controlsRef.current.update();
  };

  // Vista Superior Top-Down 3D
  const handleTopView = () => {
    if (cameraMode === 'first_person') {
      handleToggleCameraMode('aerial');
    }
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(3.5, 15, 2.5);
    controlsRef.current.target.set(3.5, 0, 2.5);
    controlsRef.current.update();
  };

  // Capturar Foto 3D HD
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
        className={`w-full h-full touch-none ${
          cameraMode === 'first_person' ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      />

      {/* Floating 3D Toolbar Sweet Home 3D (Responsiva para Celulares e Tablets) */}
      <div className="absolute top-3 right-3 flex flex-wrap items-center justify-end gap-1 sm:gap-1.5 bg-slate-900/90 backdrop-blur border border-slate-800 rounded-xl p-1 shadow-2xl max-w-[calc(100vw-24px)] overflow-x-auto hide-scrollbar z-20">
        {/* Sweet Home 3D Câmera: Visão Aérea vs. Visitante Virtual */}
        <div className="flex items-center bg-slate-950/80 rounded-lg p-0.5 border border-slate-800">
          <Button
            variant={cameraMode === 'aerial' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-7 sm:h-8 px-2 text-xs"
            onClick={() => handleToggleCameraMode('aerial')}
            title="Visão Aérea Orbital (Sweet Home 3D Aerial View)"
          >
            <Eye className="h-3.5 w-3.5 sm:mr-1 text-sky-400" />
            <span className="hidden sm:inline">Visão Aérea</span>
          </Button>

          <Button
            variant={cameraMode === 'first_person' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-7 sm:h-8 px-2 text-xs text-emerald-300 hover:text-emerald-200"
            onClick={() => handleToggleCameraMode('first_person')}
            title="Visitante Virtual em 1ª Pessoa (Sweet Home 3D Virtual Visitor)"
          >
            <Footprints className="h-3.5 w-3.5 sm:mr-1 text-emerald-400" />
            <span className="hidden sm:inline">Visitante Virtual</span>
            <span className="sm:hidden">Passeio</span>
          </Button>
        </div>

        {cameraMode === 'aerial' && (
          <>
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
          </>
        )}

        {/* Sweet Home 3D: Altura de Corte de Paredes (Paredes Altas vs Maquete 1.10m) */}
        <Button
          variant={project.settings?.ceilingCutout ? 'secondary' : 'ghost'}
          size="sm"
          className="h-7 sm:h-8 px-2 text-xs"
          onClick={handleToggleWallCut}
          title="Alternar Corte de Paredes (Sweet Home 3D Maquete 1,10m vs Pé-direito 2,80m)"
        >
          <Layers className="h-3.5 w-3.5 sm:mr-1 text-indigo-400" />
          <span className="hidden sm:inline">{project.settings?.ceilingCutout ? 'Maquete (1,10m)' : 'Paredes Altas'}</span>
          <span className="sm:hidden">{project.settings?.ceilingCutout ? '1,1m' : 'Altas'}</span>
        </Button>

        {/* Sweet Home 3D: Simulação Solar & Horários do Dia */}
        <Button
          variant="ghost"
          size="sm"
          className="h-7 sm:h-8 px-2 text-xs text-amber-300 hover:text-amber-200"
          onClick={handleCycleSunTime}
          title="Alternar Horário do Sol (Manhã 09h, Meio-dia 12h, Tarde 17h, Noite 21h)"
        >
          {sunTime === 'morning' && <Sunrise className="h-3.5 w-3.5 sm:mr-1 text-amber-300" />}
          {sunTime === 'noon' && <SunMedium className="h-3.5 w-3.5 sm:mr-1 text-amber-400" />}
          {sunTime === 'sunset' && <Sunset className="h-3.5 w-3.5 sm:mr-1 text-orange-400" />}
          {sunTime === 'night' && <Moon className="h-3.5 w-3.5 sm:mr-1 text-sky-400" />}
          <span className="hidden sm:inline capitalize">{sunTime === 'morning' ? 'Manhã' : sunTime === 'noon' ? 'Meio-dia' : sunTime === 'sunset' ? 'Tarde' : 'Noite'}</span>
        </Button>

        {/* Snapshot HD */}
        <Button
          variant="outline"
          size="sm"
          className="h-7 sm:h-8 px-2 sm:px-2.5 text-xs border-slate-700 bg-slate-800/80 text-white hover:bg-slate-700"
          onClick={handleTakeSnapshot}
          title="Capturar Foto 3D em Alta Definição"
        >
          <Camera className="h-3.5 w-3.5 sm:mr-1" />
          <span>Foto 3D</span>
        </Button>
      </div>

      {/* Sweet Home 3D Virtual Visitor Controls (D-PAD / Joystick na tela para Mobile e Touch) */}
      {cameraMode === 'first_person' && (
        <div className="absolute bottom-4 left-4 z-20 flex flex-col items-center gap-1 bg-slate-900/90 backdrop-blur border border-slate-800 rounded-2xl p-2 shadow-2xl">
          <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1">
            <Footprints className="h-3 w-3" />
            Caminhar
          </div>
          <button
            onClick={() => moveVisitor(0.4, 0, 0)}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-emerald-600 text-white flex items-center justify-center transition active:scale-95 shadow"
            title="Avançar (W / Seta Cima)"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-1">
            <button
              onClick={() => moveVisitor(0, -0.4, 0)}
              className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-emerald-600 text-white flex items-center justify-center transition active:scale-95 shadow"
              title="Passo Esquerda (A)"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => moveVisitor(-0.4, 0, 0)}
              className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-emerald-600 text-white flex items-center justify-center transition active:scale-95 shadow"
              title="Recuar (S / Seta Baixo)"
            >
              <ChevronDown className="h-5 w-5" />
            </button>
            <button
              onClick={() => moveVisitor(0, 0.4, 0)}
              className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-emerald-600 text-white flex items-center justify-center transition active:scale-95 shadow"
              title="Passo Direita (D)"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <button
              onClick={() => moveVisitor(0, 0, -15)}
              className="px-2 py-1 text-[10px] font-bold rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300"
              title="Girar à esquerda (Seta Esquerda)"
            >
              ↶ 15°
            </button>
            <button
              onClick={() => moveVisitor(0, 0, 15)}
              className="px-2 py-1 text-[10px] font-bold rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300"
              title="Girar à direita (Seta Direita)"
            >
              ↷ 15°
            </button>
          </div>
        </div>
      )}

      {/* Instructions HUD */}
      <div className="absolute bottom-3 right-3 bg-slate-900/85 backdrop-blur border border-slate-800 rounded-lg px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs text-slate-300 shadow-lg pointer-events-none z-10 flex items-center gap-3">
        {cameraMode === 'first_person' ? (
          <span>🚶‍♂️ <strong>Visitante Virtual:</strong> Use <strong>W/A/S/D</strong> ou setas para andar • Arraste o mouse/tela para olhar ao redor</span>
        ) : (
          <>
            <span className="sm:hidden">📱 1 dedo: Girar 360° • 2 dedos: Zoom e Mover</span>
            <span className="hidden sm:inline">🖱️ Botão Esquerdo: Girar 360° • Botão Direito: Transladar • Scroll: Zoom</span>
          </>
        )}
      </div>
    </div>
  );
}
